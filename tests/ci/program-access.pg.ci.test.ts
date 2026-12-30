/**
 * Program seats and the program answer of the guardian gate, on real PostgreSQL.
 *
 * @spec [Doc-01_V8 §16, §19, §20, §35, §38; docs/plans/Program_View_Plan.md Step 1 (P1-1 to
 *        P1-7); Karl, 2026-12-24 and 2026-12-27] | @implemented [2026-12-27]
 *
 * plain English: the whole migration pipeline, real rows, and the real server code over it. Only
 * the database transport (`supabaseServer`) and the signed-in user are substituted. Every case
 * changes one thing (the seat, the staff membership, the program's end) so the answer is shown
 * able to come out the other way.
 */
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { Client } from "pg";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import express, {
  type NextFunction,
  type Request,
  type Response,
  type Router,
} from "express";
import request from "supertest";
import type { SupabaseUser } from "../../server/middleware/supabase-auth";
import {
  billingStatusResponseSchema,
  type BillingStatus,
} from "../../packages/shared/src/billing-schema";
import { makePgSupabase, PG_AVAILABLE } from "../helpers/pg-supabase";
import { setupLifecycleDb, type LifecycleDb } from "./lifecycle.pg-harness";

const DB_NAME = "program_access_ci";
const STUDENT = "9a111111-1111-4111-8111-111111111111";
const OTHER_STUDENT = "9a222222-2222-4222-8222-222222222222";
const STAFF = "9a333333-3333-4333-8333-333333333333";
const OTHER_STAFF = "9a444444-4444-4444-8444-444444444444";
const PROGRAM = "9b111111-1111-4111-8111-111111111111";
const OTHER_PROGRAM = "9b222222-2222-4222-8222-222222222222";

let h: LifecycleDb;
let pg: Client;
vi.mock("../../apps/api/src/lib/supabase-server", () => ({
  get supabaseServer() {
    return makePgSupabase(pg);
  },
}));
vi.mock("../../apps/api/src/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => makePgSupabase(pg),
}));
// The signed-in user is set by `appFor`; only the token check is replaced.
vi.mock("../../server/middleware/supabase-auth", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  requireSupabaseAuth: (_req: Request, _res: Response, next: NextFunction) =>
    next(),
}));

async function addProgram(id: string, code: string): Promise<void> {
  await pg.query(
    `INSERT INTO public.programs (id, name, code, seat_limit, starts_at, ends_at)
     VALUES ($1, 'Test program', $2, 30, now() - interval '1 day', now() + interval '30 days')`,
    [id, code],
  );
}

async function addMember(
  program: string,
  profile: string,
  type: "student" | "staff",
): Promise<void> {
  await pg.query(
    `INSERT INTO public.program_members (program_id, profile_id, member_type, notice_version)
     VALUES ($1, $2, $3, CASE WHEN $3 = 'student' THEN 'v1' END)`,
    [program, profile, type],
  );
}

/** An app with one real router on it, and `caller` signed in. */
function appFor(
  caller: string,
  role: SupabaseUser["role"],
  mount: string,
  router: Router,
): express.Express {
  const user: SupabaseUser = {
    id: caller,
    actor_id: caller,
    email: `${caller}@example.test`,
    display_name: null,
    role,
    isAdmin: false,
    isGuardian: role === "guardian",
    is_under_13: false,
  };
  const app = express();
  app.use((req, _res, next) => {
    Object.assign(req, { user, requestId: "req-prog" });
    next();
  });
  app.use(mount, router);
  return app;
}

/** One GET on the real shared student router, as `caller`. */
async function readAs(
  caller: string,
  path: string,
  role: SupabaseUser["role"] = "guardian",
): Promise<{ status: number; body: Record<string, unknown> }> {
  const { default: router } =
    await import("../../server/routes/student-resources");
  const res = await request(appFor(caller, role, "/api/students", router)).get(
    `/api/students/${path}`,
  );
  return { status: res.status, body: res.body };
}

/** What the real billing status route tells `caller`, read by the client's own schema. */
async function billingStatusAs(
  caller: string,
  role: SupabaseUser["role"] = "student",
): Promise<BillingStatus> {
  const { default: router } =
    await import("../../server/routes/billing-routes");
  const res = await request(appFor(caller, role, "/api/billing", router)).get(
    "/api/billing/status",
  );
  expect(res.status).toBe(200);
  return billingStatusResponseSchema.parse(res.body);
}

/** What the access record says about each decision, oldest first. */
async function accessContexts(): Promise<Record<string, unknown>[]> {
  const r = await pg.query(
    `SELECT context FROM public.audit_logs
      WHERE action = 'guardian_subject_access' ORDER BY created_at, id`,
  );
  return r.rows.map((row) => row.context);
}

async function linkParent(guardian: string, student: string): Promise<void> {
  await pg.query(
    `INSERT INTO public.guardian_links (guardian_profile_id, student_profile_id, status,
       initiated_by, initiated_at, accepted_at, accepted_by_profile_id)
     VALUES ($1, $2, 'active', 'student', now(), now(), $2)`,
    [guardian, student],
  );
}

/** The row Stripe's own mapping writes for this status (`unpaid` and `canceled` are free tier). */
async function setPlan(profile: string, stripeStatus: string): Promise<void> {
  const { mapStripeStatusToEntitlement } =
    await import("../../server/lib/account");
  const { tier, status } = mapStripeStatusToEntitlement(stripeStatus);
  await pg.query(
    `INSERT INTO public.entitlements (profile_id, tier, status) VALUES ($1, $2, $3)
     ON CONFLICT (profile_id) DO UPDATE SET tier = EXCLUDED.tier, status = EXCLUDED.status`,
    [profile, tier, status],
  );
}

const endProgram = (id: string): Promise<unknown> =>
  pg.query(
    `UPDATE public.programs SET ends_at = now() - interval '1 second' WHERE id = $1`,
    [id],
  );

const endMembership = (profile: string): Promise<unknown> =>
  pg.query(
    `UPDATE public.program_members SET status = 'ended', ended_at = now()
      WHERE profile_id = $1 AND status = 'active'`,
    [profile],
  );

/** The owner's file, run the way its header says to. */
function runProgramFile(vars: Record<string, string>): {
  ok: boolean;
  stderr: string;
} {
  const r = spawnSync(
    "psql",
    [
      ...["-X", "-q", "-d", DB_NAME],
      ...Object.entries(vars).flatMap(([k, v]) => ["-v", `${k}=${v}`]),
      ...["-f", "scripts/ops/program-create.sql"],
    ],
    { encoding: "utf8" },
  );
  return { ok: r.status === 0, stderr: r.stderr };
}

describe.skipIf(!PG_AVAILABLE)("program access → real PG", () => {
  beforeAll(async () => {
    h = await setupLifecycleDb(DB_NAME, "9a000000");
    pg = h.pg;
    for (const [id, role] of [
      [STUDENT, "student"],
      [OTHER_STUDENT, "student"],
      [STAFF, "guardian"],
      [OTHER_STAFF, "guardian"],
    ] as const) {
      await pg.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2)`, [
        id,
        `${id}@example.test`,
      ]);
      await pg.query(
        `INSERT INTO public.profiles (id, email, role, date_of_birth)
         VALUES ($1, $2, $3, current_date - ($4 || ' years')::interval)`,
        [id, `${id}@example.test`, role, role === "student" ? "16" : "40"],
      );
    }
  }, 240_000);

  afterAll(async () => {
    await pg?.end();
  });

  beforeEach(async () => {
    await pg.query(`DELETE FROM public.program_members`);
    await pg.query(`DELETE FROM public.programs`);
    await pg.query(`DELETE FROM public.entitlements`);
    await pg.query(`DELETE FROM public.guardian_links`);
    // audit_logs is append-only by trigger; each case counts only the rows it wrote.
    await pg.query(`ALTER TABLE public.audit_logs DISABLE TRIGGER USER`);
    await pg.query(`DELETE FROM public.audit_logs`);
    await pg.query(`ALTER TABLE public.audit_logs ENABLE TRIGGER USER`);
    await addProgram(PROGRAM, "ABC234");
    await addProgram(OTHER_PROGRAM, "XYZ789");
  });

  describe("P1-1: the two tables", () => {
    it("refuses a second active student seat, in any program, and allows one after the first ends", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      await expect(
        addMember(OTHER_PROGRAM, STUDENT, "student"),
      ).rejects.toMatchObject({
        code: "23505",
        constraint: "program_members_one_active_seat",
      });
      await pg.query(
        `UPDATE public.program_members SET status = 'ended', ended_at = now()
          WHERE profile_id = $1`,
        [STUDENT],
      );
      await addMember(OTHER_PROGRAM, STUDENT, "student");
    });

    it("refuses the same staff member twice in one program, and allows two programs", async () => {
      await addMember(PROGRAM, STAFF, "staff");
      await expect(addMember(PROGRAM, STAFF, "staff")).rejects.toMatchObject({
        code: "23505",
        constraint: "program_members_one_active_staff",
      });
      await addMember(OTHER_PROGRAM, STAFF, "staff");
    });

    it("refuses a student seat with no notice version", async () => {
      await expect(
        pg.query(
          `INSERT INTO public.program_members (program_id, profile_id, member_type)
           VALUES ($1, $2, 'student')`,
          [PROGRAM, STUDENT],
        ),
      ).rejects.toMatchObject({
        constraint: "program_members_student_saw_notice",
      });
    });

    it("takes only a code the existing generator can print", async () => {
      const { generateStudentLinkCode } =
        await import("../../server/lib/student-link-code");
      await pg.query(`UPDATE public.programs SET code = $2 WHERE id = $1`, [
        PROGRAM,
        generateStudentLinkCode(),
      ]);
      // 0, 1, I, L and O are not in the alphabet; lower case and other lengths are not codes.
      for (const bad of ["ABC230", "ABCI23", "abc234", "ABC23", "ABC2345"]) {
        await expect(
          pg.query(`UPDATE public.programs SET code = $2 WHERE id = $1`, [
            PROGRAM,
            bad,
          ]),
        ).rejects.toMatchObject({ constraint: "programs_code_format" });
      }
    });

    it("is closed to anon and authenticated, and open to the server's role", async () => {
      for (const table of ["programs", "program_members"]) {
        const r = await pg.query(
          `SELECT r.role, p.priv, has_table_privilege(r.role, $1, p.priv) AS ok
             FROM unnest(ARRAY['anon','authenticated','service_role']) AS r(role),
                  unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE']) AS p(priv)`,
          [`public.${table}`],
        );
        expect(r.rows).toHaveLength(12);
        for (const row of r.rows) {
          expect([table, row.role, row.priv, row.ok]).toEqual([
            table,
            row.role,
            row.priv,
            row.role === "service_role",
          ]);
        }
        const rls = await pg.query(
          `SELECT relrowsecurity FROM pg_class WHERE oid = $1::regclass`,
          [`public.${table}`],
        );
        expect(rls.rows[0].relrowsecurity).toBe(true);
      }
    });
  });

  describe("P1-2: a live seat is access", () => {
    /** The server's one evaluator, over the real SQL function. */
    const entitled = async (profile: string): Promise<boolean> => {
      const { EntitlementService } =
        await import("../../server/services/entitlement-service");
      return EntitlementService.isEntitlementActiveForProfile(profile);
    };

    it("entitles a student with a seat and no plan row, and only that student", async () => {
      expect(await entitled(STUDENT)).toBe(false);
      await addMember(PROGRAM, STUDENT, "student");
      expect(await entitled(STUDENT)).toBe(true);
      expect(await entitled(OTHER_STUDENT)).toBe(false);
      const rows = await pg.query(`SELECT 1 FROM public.entitlements`);
      expect(rows.rows).toHaveLength(0);
    });

    it("stops the moment the program ends, with no write to the seat", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      expect(await entitled(STUDENT)).toBe(true);
      await endProgram(PROGRAM);
      expect(await entitled(STUDENT)).toBe(false);
    });

    it("stops when the seat ends, and has not begun before the program starts", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      await endMembership(STUDENT);
      expect(await entitled(STUDENT)).toBe(false);

      await addMember(OTHER_PROGRAM, STUDENT, "student");
      expect(await entitled(STUDENT)).toBe(true);
      await pg.query(
        `UPDATE public.programs SET starts_at = now() + interval '1 day' WHERE id = $1`,
        [OTHER_PROGRAM],
      );
      expect(await entitled(STUDENT)).toBe(false);
    });

    it("gives staff no access of their own", async () => {
      await addMember(PROGRAM, STAFF, "staff");
      expect(await entitled(STAFF)).toBe(false);
    });

    it("leaves a student's own plan standing when the seat goes", async () => {
      await setPlan(STUDENT, "active");
      await addMember(PROGRAM, STUDENT, "student");
      await endProgram(PROGRAM);
      expect(await entitled(STUDENT)).toBe(true);
      await setPlan(STUDENT, "canceled");
      expect(await entitled(STUDENT)).toBe(false);
    });

    it("SP25-001: entitlement_active holds no status set of its own", async () => {
      const r = await pg.query(
        `SELECT prosrc FROM pg_proc WHERE proname = 'entitlement_active'`,
      );
      expect(r.rows).toHaveLength(1);
      expect(r.rows[0].prosrc.trim()).toBe(
        "SELECT public.own_plan_active(p_profile_id) OR public.program_seat_active(p_profile_id);",
      );
    });

    it("keeps the two new functions to the server's role", async () => {
      const r = await pg.query(
        `SELECT f.fn, r.role, has_function_privilege(r.role, f.fn, 'EXECUTE') AS ok
           FROM unnest(ARRAY['public.own_plan_active(uuid)',
                             'public.program_seat_active(uuid)']) AS f(fn),
                unnest(ARRAY['anon','authenticated','service_role']) AS r(role)`,
      );
      expect(r.rows).toHaveLength(6);
      for (const row of r.rows) {
        expect([row.fn, row.role, row.ok]).toEqual([
          row.fn,
          row.role,
          row.role === "service_role",
        ]);
      }
    });
  });

  describe("P1-3: the gate's program answer", () => {
    const streak = (id: string): string => `${id}/kpi/overall`;

    it("staff see their own program's student, and the access record says program", async () => {
      await addMember(PROGRAM, STAFF, "staff");
      await addMember(PROGRAM, STUDENT, "student");
      expect((await readAs(STAFF, streak(STUDENT))).status).toBe(200);
      expect(await accessContexts()).toEqual([
        {
          decision: "allow_program",
          resource: `/api/students/${STUDENT}/kpi/overall`,
          via: "program",
          request_id: "req-prog",
        },
      ]);
    });

    it("answers another program's student exactly as it answers no student at all", async () => {
      await addMember(PROGRAM, STAFF, "staff");
      await addMember(OTHER_PROGRAM, OTHER_STAFF, "staff");
      await addMember(OTHER_PROGRAM, STUDENT, "student");
      // Presence: the seat is live and its own program's staff do get in.
      expect((await readAs(OTHER_STAFF, streak(STUDENT))).status).toBe(200);

      const theirs = await readAs(STAFF, streak(STUDENT));
      const nobody = await readAs(
        STAFF,
        streak("9a555555-5555-4555-8555-555555555555"),
      );
      expect(theirs.status).toBe(404);
      expect(theirs).toEqual(nobody);
    });

    it.each([
      ["the seat ends", () => endMembership(STUDENT)],
      ["the staff membership ends", () => endMembership(STAFF)],
      ["the program ends", () => endProgram(PROGRAM)],
    ])("staff lose access on the next read when %s", async (_what, end) => {
      // An own plan, so the student stays entitled and only the program answer can change.
      await setPlan(STUDENT, "active");
      await addMember(PROGRAM, STAFF, "staff");
      await addMember(PROGRAM, STUDENT, "student");
      expect((await readAs(STAFF, streak(STUDENT))).status).toBe(200);
      await end();
      expect((await readAs(STAFF, streak(STUDENT))).status).toBe(404);
    });

    it("gives a student no way into another student of the same program", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      await addMember(PROGRAM, OTHER_STUDENT, "student");
      const out = await readAs(OTHER_STUDENT, streak(STUDENT), "student");
      expect(out.status).toBe(404);
    });

    it("a parent link wins over staff membership", async () => {
      await linkParent(STAFF, STUDENT);
      await addMember(PROGRAM, STAFF, "staff");
      await addMember(PROGRAM, STUDENT, "student");
      expect((await readAs(STAFF, streak(STUDENT))).status).toBe(200);
      expect(await accessContexts()).toMatchObject([
        { decision: "allow", via: "guardian" },
      ]);
    });
  });

  describe("P1-4: staff get the guardian shape on the KPI reads", () => {
    beforeEach(async () => {
      await addMember(PROGRAM, STAFF, "staff");
      await addMember(PROGRAM, STUDENT, "student");
      // The streak is counted from answered questions, not read from the KPI row.
      await h.answer(STUDENT, 1, new Date());
      await pg.query(`DELETE FROM public.student_overall_kpi`);
      await pg.query(`DELETE FROM public.student_section_kpi`);
      await pg.query(`DELETE FROM public.student_domain_kpi`);
      const numbers = `40, 12, 30, 0.7500, 0.8000, 0.7600`;
      const columns = `events_total, events_last_7d, events_last_30d,
        accuracy_overall, accuracy_last_7d, accuracy_last_30d`;
      await pg.query(
        `INSERT INTO public.student_overall_kpi
           (student_id, ${columns}, last_active_at, refreshed_at_t_now)
         VALUES ($1, ${numbers}, now(), now())`,
        [STUDENT],
      );
      await pg.query(
        `INSERT INTO public.student_section_kpi (student_id, section, ${columns}, refreshed_at_t_now)
         VALUES ($1, 'M', ${numbers}, now())`,
        [STUDENT],
      );
      await pg.query(
        `INSERT INTO public.student_domain_kpi (student_id, section, domain, ${columns}, refreshed_at_t_now)
         VALUES ($1, 'M', 'Algebra', ${numbers}, now())`,
        [STUDENT],
      );
    });

    it("sends staff the streak only, byte for byte what a linked parent gets", async () => {
      await linkParent(OTHER_STAFF, STUDENT);
      for (const [path, empty] of [
        ["kpi/overall", null],
        ["kpi/sections", { sections: [] }],
        ["kpi/domains", { domains: [] }],
      ] as const) {
        const staff = await readAs(STAFF, `${STUDENT}/${path}`);
        const parent = await readAs(OTHER_STAFF, `${STUDENT}/${path}`);
        const self = await readAs(STUDENT, `${STUDENT}/${path}`, "student");
        expect([staff.status, parent.status, self.status]).toEqual([
          200, 200, 200,
        ]);
        expect(staff.body).toEqual(parent.body);
        expect(staff.body).toEqual({
          ok: true,
          ...(empty ?? { currentStreakDays: 1 }),
          requestId: "req-prog",
        });
        // Presence: the student's own body does carry what staff must not see.
        expect(JSON.stringify(self.body)).toMatch(/accuracy/i);
        expect(JSON.stringify(staff.body)).not.toMatch(
          /accuracy|events|questions|count/i,
        );
      }
    });
  });

  describe("P1-4: staff read what a linked parent reads, and write nothing", () => {
    beforeEach(async () => {
      await addMember(PROGRAM, STAFF, "staff");
      await addMember(PROGRAM, STUDENT, "student");
      await linkParent(OTHER_STAFF, STUDENT);
    });

    it("the exam list and a scored report are the parent's, not the student's", async () => {
      const form = "9c111111-1111-4111-8111-111111111111";
      for (const f of [
        "exam-form-fixture.sql",
        "exam-walk-fixture.sql",
        "exam-seams-walk.sql",
      ]) {
        await pg.query(
          readFileSync(
            path.resolve(__dirname, "../../scripts/ci/lib", f),
            "utf8",
          ),
        );
      }
      await pg.query(
        `SELECT pg_temp.exam_fixture_make_form($1, 'G2', 20, 15)`,
        [form],
      );
      await pg.query(
        `UPDATE public.test_forms SET status = 'published', published_at = now() WHERE id = $1`,
        [form],
      );
      const walked = await pg.query(
        `SELECT pg_temp.walk($1, $2, 'strict', '{RW,M}'::text[]) AS sid`,
        [STUDENT, form],
      );
      await pg.query(`SELECT pg_temp.drain()`);
      const report = `${STUDENT}/tests/${walked.rows[0].sid}/report`;

      for (const url of [`${STUDENT}/tests`, report]) {
        const staff = await readAs(STAFF, url);
        expect(staff.status).toBe(200);
        expect(JSON.stringify(staff.body)).toContain(walked.rows[0].sid);
        expect(staff).toEqual(await readAs(OTHER_STAFF, url));
        expect(JSON.stringify(staff.body)).not.toMatch(
          /answer|explanation|question|module|routing/i,
        );
      }
      // Presence: the same path gives the student a different body, so the shapes can differ.
      const self = await readAs(STUDENT, report, "student");
      expect(self.status).toBe(200);
      expect(self.body).not.toEqual((await readAs(STAFF, report)).body);
    });

    it.each([
      "calendar",
      "mastery/domains",
      "projections/sections",
      "projections/snapshots",
      "mastery/skills",
    ])("%s answers staff exactly as it answers the parent", async (path) => {
      const staff = await readAs(STAFF, `${STUDENT}/${path}`);
      expect(staff).toEqual(await readAs(OTHER_STAFF, `${STUDENT}/${path}`));
      expect(staff.status).toBe(path === "mastery/skills" ? 403 : 200);
    });

    it("refuses staff every student-only link route, and changes nothing", async () => {
      const { default: router } =
        await import("../../server/routes/student-resources");
      const app = appFor(STAFF, "guardian", "/api/students", router);
      const links = async (): Promise<unknown[]> =>
        (await pg.query(`SELECT * FROM public.guardian_links`)).rows;
      const before = await links();
      expect(before).toHaveLength(1);
      const linkId = (before[0] as { id: string }).id;
      for (const [method, path] of [
        ["get", "link-code"],
        ["get", "links"],
        ["post", "link-code/regenerate"],
        ["post", "link-code/invite"],
        ["post", "link-code/shared"],
        ["delete", `links/${linkId}`],
      ] as const) {
        const res = await request(app)[method](
          `/api/students/${STUDENT}/${path}`,
        );
        expect([method, path, res.status]).toEqual([method, path, 404]);
      }
      expect(await links()).toEqual(before);
    });
  });

  describe("P1-5: a seat reads as the paid plan", () => {
    it.each([null, "canceled", "incomplete", "incomplete_expired"])(
      "shows access from the program, nothing lapsed, when the old plan is %s",
      async (oldPlan) => {
        if (oldPlan) await setPlan(STUDENT, oldPlan);
        await addMember(PROGRAM, STUDENT, "student");
        expect(await billingStatusAs(STUDENT)).toMatchObject({
          plan: "premium",
          effectiveAccess: true,
          isPaid: true,
          needsPaymentUpdate: false,
          lapsed: false,
          managedBy: "program",
        });
      },
    );

    it.each(["active", "trialing", "past_due", "unpaid"])(
      "keeps today's billing screen while the student's own plan is %s",
      async (ownPlan) => {
        await setPlan(STUDENT, ownPlan);
        await addMember(PROGRAM, STUDENT, "student");
        expect(await billingStatusAs(STUDENT)).toMatchObject({
          effectiveAccess: true,
          needsPaymentUpdate: ["past_due", "unpaid"].includes(ownPlan),
          managedBy: "self",
        });
      },
    );

    it("keeps today's billing screen while a parent pays for the plan", async () => {
      await setPlan(STUDENT, "active");
      await pg.query(
        `UPDATE public.entitlements SET stripe_subscription_id = 'sub_parent' WHERE profile_id = $1`,
        [STUDENT],
      );
      await addMember(PROGRAM, STUDENT, "student");
      expect(await billingStatusAs(STUDENT)).toMatchObject({
        effectiveAccess: true,
        managedBy: "guardian",
      });
    });

    it("keeps seat access while the student's own plan is paused over a dispute", async () => {
      // What the webhook writes for a paused collection: still `active`, on the free tier.
      await setPlan(STUDENT, "active");
      await pg.query(
        `UPDATE public.entitlements SET tier = 'free' WHERE profile_id = $1`,
        [STUDENT],
      );
      expect(await billingStatusAs(STUDENT)).toMatchObject({
        effectiveAccess: false,
      });
      await addMember(PROGRAM, STUDENT, "student");
      expect(await billingStatusAs(STUDENT)).toMatchObject({
        effectiveAccess: true,
        managedBy: "self",
      });
      const { resolvePaidKpiAccessForUser } =
        await import("../../server/services/kpi-access");
      expect(await resolvePaidKpiAccessForUser(STUDENT)).toMatchObject({
        hasPaidAccess: true,
      });
    });

    it("answers 503, never 'no plan', when the seat can't be read", async () => {
      // A plan paused over a dispute: the row alone gives no access, so the seat is asked for.
      await setPlan(STUDENT, "active");
      await pg.query(
        `UPDATE public.entitlements SET tier = 'free' WHERE profile_id = $1`,
        [STUDENT],
      );
      await addMember(PROGRAM, STUDENT, "student");
      const { default: router } =
        await import("../../server/routes/billing-routes");
      const app = appFor(STUDENT, "student", "/api/billing", router);
      expect((await request(app).get("/api/billing/status")).status).toBe(200);

      // Only the direct seat read fails: `entitlement_active` answers from the plan here.
      await pg.query("BEGIN");
      try {
        await pg.query(
          `CREATE OR REPLACE FUNCTION public.entitlement_active(p_profile_id uuid)
           RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT public.own_plan_active(p_profile_id) $$`,
        );
        await pg.query(
          `ALTER FUNCTION public.program_seat_active(uuid) RENAME TO program_seat_away`,
        );
        const res = await request(app).get("/api/billing/status");
        expect(res.status).toBe(503);
        expect(res.body.code).toBe("BILLING_STATUS_UNAVAILABLE");
      } finally {
        await pg.query("ROLLBACK");
      }
      expect((await request(app).get("/api/billing/status")).status).toBe(200);
    });

    it("goes back to the free or ended plan once the program ends", async () => {
      await setPlan(STUDENT, "canceled");
      await addMember(PROGRAM, STUDENT, "student");
      await endProgram(PROGRAM);
      expect(await billingStatusAs(STUDENT)).toMatchObject({
        effectiveAccess: false,
        lapsed: true,
        managedBy: "self",
      });
    });

    it("tells a linked parent the same, and never offers to sell them the plan", async () => {
      await setPlan(STUDENT, "canceled");
      await addMember(PROGRAM, STUDENT, "student");
      await linkParent(OTHER_STAFF, STUDENT);
      expect(await billingStatusAs(OTHER_STAFF, "guardian")).toMatchObject({
        plan: "premium",
        effectiveAccess: true,
        lapsed: false,
        managedBy: "self",
      });
      const { resolveLinkedPairPremiumAccessForGuardian } =
        await import("../../server/lib/account");
      expect(
        await resolveLinkedPairPremiumAccessForGuardian(OTHER_STAFF),
      ).toMatchObject({ hasPremiumAccess: true, premiumSource: "student" });
      const { default: router } =
        await import("../../server/routes/guardian-routes");
      const roster = await request(
        appFor(OTHER_STAFF, "guardian", "/api/guardian", router),
      ).get("/api/guardian/students");
      expect(roster.body.students).toMatchObject([
        {
          id: STUDENT,
          has_active_entitlement: true,
          entitlement_lapsed: false,
        },
      ]);
    });

    it("counts the seat as paid access on the student's own KPI reads", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      const { resolvePaidKpiAccessForUser } =
        await import("../../server/services/kpi-access");
      expect(await resolvePaidKpiAccessForUser(STUDENT)).toMatchObject({
        hasPaidAccess: true,
        plan: "paid",
      });
      expect(await resolvePaidKpiAccessForUser(OTHER_STUDENT)).toMatchObject({
        hasPaidAccess: false,
      });
    });
  });

  describe("G-10: a seat never makes an ended plan look renewable", () => {
    /** STUDENT's own plan ended; OTHER_STUDENT's runs. Both sat the exam 20 days ago. */
    beforeEach(async () => {
      await setPlan(STUDENT, "canceled");
      await setPlan(OTHER_STUDENT, "active");
      for (const id of [STUDENT, OTHER_STUDENT]) {
        await addMember(PROGRAM, id, "student");
        await pg.query(
          `INSERT INTO public.student_study_profile
             (student_id, timezone, target_exam_dates, study_days_mask, daily_minutes)
           VALUES ($1, 'UTC', ARRAY[(now() AT TIME ZONE 'UTC')::date - 20], 127, 60)`,
          [id],
        );
      }
    });

    afterEach(async () => {
      await pg.query(
        `DELETE FROM public.student_study_profile WHERE student_id = ANY ($1)`,
        [[STUDENT, OTHER_STUDENT]],
      );
      await pg.query(
        `DELETE FROM public.notification_events WHERE subject_profile_id = ANY ($1)`,
        [[STUDENT, OTHER_STUDENT]],
      );
    });

    const outcomes = async (sql: string): Promise<Record<string, unknown>> => {
      const r = await pg.query<{ student_id: string; outcome: string | null }>(
        sql,
      );
      return Object.fromEntries(r.rows.map((x) => [x.student_id, x.outcome]));
    };

    it("the post-exam prompt skips the ended plan and still asks about the running one", async () => {
      expect(
        await outcomes(
          `SELECT student_id, outcome FROM public.exam_score_renewal_candidates(18, 45, 21)`,
        ),
      ).toEqual({
        [STUDENT]: "skipped_no_entitlement",
        [OTHER_STUDENT]: null,
      });
    });

    it("the no-answer sweep skips the ended plan and still acts on the running one", async () => {
      for (const id of [STUDENT, OTHER_STUDENT]) {
        // The real emitter writes the prompt the sweep reads back.
        await pg.query(
          `SELECT public.exam_score_renewal_emit($1, 'exam_date',
             (now() AT TIME ZONE 'UTC')::date - 20, NULL, 'exam_score_report_requested')`,
          [id],
        );
      }
      expect(
        await outcomes(
          `SELECT student_id, outcome
             FROM public.exam_renewal_no_answer_candidates(14, 500, now() + interval '15 days')`,
        ),
      ).toEqual({
        [STUDENT]: "skipped_no_entitlement",
        [OTHER_STUDENT]: null,
      });
    });
  });

  describe("P1-6: the owner's program file", () => {
    const input = {
      name: "New program",
      code: "NEW234",
      seat_limit: "25",
      starts_at: "2026-01-01",
      ends_at: "2099-01-01",
      lisa_enabled: "false",
      staff_emails: `${STAFF}@example.test, ${OTHER_STAFF.toUpperCase()}@example.test`,
    };
    const programs = async (): Promise<unknown[]> =>
      (
        await pg.query(
          `SELECT p.name, p.seat_limit, p.lisa_enabled,
                  array_agg(m.profile_id::text ORDER BY m.profile_id)
                    FILTER (WHERE m.status = 'active') AS staff
             FROM public.programs p
             LEFT JOIN public.program_members m
               ON m.program_id = p.id AND m.member_type = 'staff'
            WHERE p.code = $1 GROUP BY p.id`,
          [input.code],
        )
      ).rows;

    afterEach(async () => {
      await pg.query(
        `UPDATE public.profiles SET role = 'guardian', date_of_birth = '1986-01-01', deleted_at = NULL WHERE id = $1`,
        [OTHER_STAFF],
      );
    });

    it("creates the program and its staff, and a second run changes nothing", async () => {
      const created = [
        {
          name: "New program",
          seat_limit: 25,
          lisa_enabled: false,
          staff: [STAFF, OTHER_STAFF],
        },
      ];
      expect(runProgramFile(input)).toEqual({ ok: true, stderr: "" });
      expect(await programs()).toEqual(created);
      expect(runProgramFile(input)).toEqual({ ok: true, stderr: "" });
      expect(await programs()).toEqual(created);
    });

    it.each([
      [
        "under 18",
        `date_of_birth = current_date - interval '18 years' + interval '1 day'`,
        /under 18/,
      ],
      ["of unknown age", `date_of_birth = NULL`, /no date of birth/],
      ["on a student account", `role = 'student'`, /not a parent-type account/],
      ["on a deleted account", `deleted_at = now()`, /has no account/],
    ])(
      "refuses staff who are %s, and leaves nothing behind",
      async (_who, change, why) => {
        await pg.query(
          `UPDATE public.profiles SET ${change} WHERE id = '${OTHER_STAFF}'`,
        );
        const run = runProgramFile(input);
        expect(run.ok).toBe(false);
        expect(run.stderr).toMatch(why);
        expect(await programs()).toEqual([]);
      },
    );

    it("refuses an email with no account, and a code another program has", async () => {
      const unknown = runProgramFile({
        ...input,
        staff_emails: "nobody@example.test",
      });
      expect(unknown.ok).toBe(false);
      expect(unknown.stderr).toMatch(/no account/);
      const taken = runProgramFile({ ...input, code: "ABC234" });
      expect(taken.ok).toBe(false);
      expect(taken.stderr).toMatch(/already belongs to another program/);
    });

    it("ends a program early: every seat and staff membership in it, and no other", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      await addMember(PROGRAM, STAFF, "staff");
      await addMember(OTHER_PROGRAM, OTHER_STUDENT, "student");
      expect(runProgramFile({ end_code: "ABC234" })).toEqual({
        ok: true,
        stderr: "",
      });
      const left = await pg.query(
        `SELECT profile_id FROM public.program_members WHERE status = 'active'`,
      );
      expect(left.rows).toEqual([{ profile_id: OTHER_STUDENT }]);
      const live = await pg.query(
        `SELECT code FROM public.programs WHERE ends_at > now()`,
      );
      expect(live.rows).toEqual([{ code: "XYZ789" }]);
      expect(runProgramFile({ end_code: "ABC999" }).ok).toBe(false);
    });

    it("ends a program that has not started", async () => {
      await pg.query(
        `UPDATE public.programs SET starts_at = now() + interval '1 day' WHERE id = $1`,
        [PROGRAM],
      );
      expect(runProgramFile({ end_code: "ABC234" }).ok).toBe(true);
    });
  });

  describe("P1-7: LISA history follows the seat", () => {
    const DAY_MS = 86_400_000;

    beforeEach(async () => {
      await pg.query(`DELETE FROM public.tutor_conversations`);
      for (const student of [STUDENT, OTHER_STUDENT]) {
        await pg.query(
          `INSERT INTO public.tutor_conversations (student_id, entry_mode, source_surface, status)
           VALUES ($1, 'general', 'dashboard', 'active')`,
          [student],
        );
      }
    });

    /** When this student's history went on the 7-day deletion clock, or null. */
    async function clock(student: string): Promise<Date | null> {
      const r = await pg.query(
        `SELECT deleted_at FROM public.tutor_conversations WHERE student_id = $1`,
        [student],
      );
      expect(r.rows).toHaveLength(1);
      return r.rows[0].deleted_at;
    }

    /** The real daily job. No subscription is due here, so any Stripe call or email is a fault. */
    async function runJob(siteUrl = "https://lyceon.test") {
      const { runBillingLapseJob } =
        await import("../../server/lib/stripe/billing-lapse");
      const unexpected = (): never => {
        throw new Error("no subscription is due in this test");
      };
      return runBillingLapseJob({
        stripe: {
          retrieveSubscription: unexpected,
          previewNextInvoice: unexpected,
          earliestUnpaidInvoiceFinalizedAt: unexpected,
          cancelSubscription: unexpected,
        },
        send: unexpected,
        now: () => new Date(),
        siteUrl,
      });
    }

    it("the program ends, the job runs, and the deletion clock starts; a second run moves nothing", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      await addMember(OTHER_PROGRAM, OTHER_STUDENT, "student");
      expect(await runJob()).toMatchObject({
        ok: true,
        errors: 0,
        programSeatsEnded: 0,
      });
      expect(await clock(STUDENT)).toBeNull();

      await endProgram(PROGRAM);
      expect(await runJob()).toMatchObject({ ok: true, programSeatsEnded: 1 });
      const started = await clock(STUDENT);
      expect(started).toBeInstanceOf(Date);
      expect(Date.now() - (started?.getTime() ?? 0)).toBeLessThan(DAY_MS);
      expect(await clock(OTHER_STUDENT)).toBeNull();

      expect(await runJob()).toMatchObject({ ok: true, programSeatsEnded: 0 });
      expect(await clock(STUDENT)).toEqual(started);
      const seats = await pg.query(
        `SELECT profile_id, status, ended_at IS NOT NULL AS dated
           FROM public.program_members ORDER BY profile_id`,
      );
      expect(seats.rows).toEqual([
        { profile_id: STUDENT, status: "ended", dated: true },
        { profile_id: OTHER_STUDENT, status: "active", dated: false },
      ]);
    });

    it("ends the seats even when the job can do nothing else", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      await endProgram(PROGRAM);
      expect(await runJob("")).toMatchObject({
        ok: false,
        errors: 1,
        programSeatsEnded: 1,
      });
      expect(await clock(STUDENT)).not.toBeNull();
    });

    it("counts a failure and still runs the rest of the job", async () => {
      await pg.query(`ALTER TABLE public.programs RENAME TO programs_away`);
      try {
        expect(await runJob()).toMatchObject({
          ok: false,
          errors: 1,
          programSeatsEnded: 0,
        });
        expect(await runJob("")).toMatchObject({ ok: false, errors: 2 });
      } finally {
        await pg.query(`ALTER TABLE public.programs_away RENAME TO programs`);
      }
    });

    it("joining takes a lapsed student's history off the clock, and leaving puts it back", async () => {
      await setPlan(STUDENT, "active");
      await setPlan(STUDENT, "canceled");
      expect(await clock(STUDENT)).not.toBeNull();
      await addMember(PROGRAM, STUDENT, "student");
      expect(await clock(STUDENT)).toBeNull();
      await endMembership(STUDENT);
      expect(await clock(STUDENT)).not.toBeNull();
    });

    it("never starts the clock for a student with their own plan", async () => {
      await setPlan(STUDENT, "active");
      await addMember(PROGRAM, STUDENT, "student");
      await endProgram(PROGRAM);
      expect(await runJob()).toMatchObject({ programSeatsEnded: 1 });
      expect(await clock(STUDENT)).toBeNull();
    });

    it("the owner ending a program early starts the clock too", async () => {
      await addMember(PROGRAM, STUDENT, "student");
      expect(runProgramFile({ end_code: "ABC234" }).ok).toBe(true);
      expect(await clock(STUDENT)).not.toBeNull();
    });
  });
});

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
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { Client } from "pg";
import {
  bootstrapPgDatabase,
  makePgSupabase,
  PG_AVAILABLE,
} from "../helpers/pg-supabase";

const DB_NAME = "program_access_ci";
const STUDENT = "9a111111-1111-4111-8111-111111111111";
const OTHER_STUDENT = "9a222222-2222-4222-8222-222222222222";
const STAFF = "9a333333-3333-4333-8333-333333333333";
const OTHER_STAFF = "9a444444-4444-4444-8444-444444444444";
const PROGRAM = "9b111111-1111-4111-8111-111111111111";
const OTHER_PROGRAM = "9b222222-2222-4222-8222-222222222222";

let pg: Client;
vi.mock("../../apps/api/src/lib/supabase-server", () => ({
  get supabaseServer() {
    return makePgSupabase(pg);
  },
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

async function setPlan(profile: string, status: string): Promise<void> {
  await pg.query(
    `INSERT INTO public.entitlements (profile_id, tier, status) VALUES ($1, 'premium', $2)
     ON CONFLICT (profile_id) DO UPDATE SET status = EXCLUDED.status`,
    [profile, status],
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

describe.skipIf(!PG_AVAILABLE)("program access → real PG", () => {
  beforeAll(async () => {
    pg = await bootstrapPgDatabase(DB_NAME);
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
        `INSERT INTO public.profiles (id, email, role) VALUES ($1, $2, $3)`,
        [id, `${id}@example.test`, role],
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
});

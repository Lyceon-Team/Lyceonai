/**
 * "Show my parent": a student's share link carries their code through /parent, sign-up, OAuth
 * and onboarding to the guardian's link step, against real Postgres.
 *
 * @spec [owner brief "Build: 'Show my parent' share link (student → parent)" (Karl, 2026-11-30)
 *       §1-§4 and "Proof"; SCL-080; Doc 07A §6.2] | @implemented [2026-11-30]
 *
 * plain English: the database is built from supabase/migrations; the routes are the production
 * routers; only the session, CSRF and the two analytics calls are substituted (the analytics
 * calls are recorded, so "an event was sent for this person" is an assertion).
 *   PS1  the code survives /parent → sign-up → onboarding → home, through the real return-path
 *        functions the login page, the OAuth callback and onboarding all use
 *   PS2  redeeming the shared code links the right roles (guardian ← student, initiated by the
 *        student via their code), audited, the code spent, and guardian_linked_from_share sent
 *   PS3  an expired, used or unknown shared code is refused with the one generic answer: no
 *        link, no event; the guardian's field stays open for a typed code
 *   PS4  the share message carries the fixed copy and the link, nothing about the student
 *   PS5  the share is recorded for the student only (invite_parent_shared); a guardian gets 404
 *   PS6  a parent who signs up from the link records signup_source = 'referral'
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
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Client } from "pg";
import express from "express";
import request from "supertest";
import {
  bootstrapPgDatabase,
  makePgSupabase,
  PG_AVAILABLE,
} from "../helpers/pg-supabase";
import {
  PARENT_SHARE_MESSAGE_PREFIX,
  cameFromParentShare,
  parentShareAuthHrefs,
  parentShareCodeFromSearch,
  parentShareMailto,
  parentShareMessage,
  parentShareUrl,
} from "../../packages/shared/src/parent-share";
import {
  postAuthDestination,
  returnPathFromSearch,
} from "../../packages/shared/src/return-path";
import { deriveSignupSource } from "../../packages/shared/src/analytics-consent-schema";
import { linkCodeFromSearch } from "../../client/src/lib/link-code-prefill";

const DB_NAME = "parent_share_ci";
const GUARDIAN = "f1111111-1111-4111-8111-111111111111";
const GUARDIAN_NEW = "f2222222-2222-4222-8222-222222222222";
const STUDENT = "f3333333-3333-4333-8333-333333333333";

let pg: Client;
const session = vi.hoisted(() => ({ id: "", role: "guardian" }));
const events = vi.hoisted(() => ({
  shared: [] as { studentId: string; method: string }[],
  linked: [] as string[],
}));

vi.mock("../../apps/api/src/lib/supabase-server", () => ({
  get supabaseServer() {
    return makePgSupabase(pg);
  },
  supabaseAdmin: {
    get from() {
      return makePgSupabase(pg).from;
    },
  },
}));
vi.mock("../../server/middleware/supabase-auth", async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    getSupabaseAdmin: () => makePgSupabase(pg),
    requireSupabaseAuth: (
      req: express.Request,
      _res: express.Response,
      next: express.NextFunction,
    ) => {
      (req as express.Request & { user?: unknown }).user = {
        id: session.id,
        email: "party@example.test",
        role: session.role,
        // The session carries the age flag (the under-13 link gate reads it); none here is.
        is_under_13: false,
      };
      next();
    },
  };
});
vi.mock("../../server/middleware/csrf", () => ({
  doubleCsrfProtection: (_q: unknown, _s: unknown, next: () => void) => next(),
  generateToken: () => "test-csrf-token",
}));
vi.mock("../../server/lib/notifications/dispatch", () => ({
  dispatchQueuedMessages: async () => ({ selected: 0, sent: 0, failed: 0 }),
}));
// The two analytics calls, recorded. emitEvent itself (consent, under-13) is proved elsewhere.
vi.mock("../../server/lib/analytics/parent-share-events", () => ({
  emitInviteParentShared: async (studentId: string, method: string) => {
    events.shared.push({ studentId, method });
  },
  emitGuardianLinkedFromShare: async (guardianId: string) => {
    events.linked.push(guardianId);
  },
}));

async function app(): Promise<express.Express> {
  const guardianRoutes = (await import("../../server/routes/guardian-routes"))
    .default;
  const studentRoutes = (await import("../../server/routes/student-resources"))
    .default;
  const { requireSupabaseAuth } =
    await import("../../server/middleware/supabase-auth");
  const a = express();
  a.use(express.json());
  a.use((req, _res, next) => {
    (req as express.Request & { requestId?: string }).requestId = "req-share";
    next();
  });
  a.use("/api/guardian", guardianRoutes);
  a.use("/api/students", requireSupabaseAuth, studentRoutes);
  return a;
}

async function currentCode(): Promise<string> {
  const { issueStudentLinkCode } =
    await import("../../server/lib/student-link-code");
  const issued = await issueStudentLinkCode(STUDENT);
  expect(issued).not.toBeNull();
  return issued!.code;
}

/** The guardian's journey from the shared link to the redeem body the dialog sends. */
function journey(code: string): { landing: string; redeemCode: string } {
  const shared = parentShareUrl("https://lyceon.ai", code);
  const onParent = parentShareCodeFromSearch(new URL(shared).search);
  expect(onParent).toBe(code);
  const signUp = new URL(parentShareAuthHrefs(onParent!).signUp, "https://x");
  const next = returnPathFromSearch(signUp.search);
  // New guardian: onboarding wins and carries the path (login page and OAuth callback alike).
  const onboarding = new URL(
    postAuthDestination({ role: "guardian", needsOnboarding: true, next }),
    "https://x",
  );
  expect(onboarding.pathname).toBe("/profile/complete");
  const landing = postAuthDestination({
    role: "guardian",
    needsOnboarding: false,
    next: returnPathFromSearch(onboarding.search),
  });
  return {
    landing,
    redeemCode: linkCodeFromSearch(new URL(landing, "https://x").search),
  };
}

describe.skipIf(!PG_AVAILABLE)("Show my parent (real Postgres)", () => {
  beforeAll(async () => {
    pg = await bootstrapPgDatabase(DB_NAME);
    for (const [id, role, dob] of [
      [GUARDIAN, "guardian", "1980-01-01"],
      [GUARDIAN_NEW, "guardian", "1981-01-01"],
      [STUDENT, "student", "2009-01-01"],
    ] as const) {
      await pg.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2)`, [
        id,
        `${id}@example.test`,
      ]);
      await pg.query(
        `INSERT INTO public.profiles (id, email, role, display_name, date_of_birth)
         VALUES ($1, $2, $3, 'Pat', $4::date)`,
        [id, `${id}@example.test`, role, dob],
      );
    }
  }, 240_000);

  afterAll(async () => {
    await pg?.end();
  });

  beforeEach(async () => {
    session.id = GUARDIAN;
    session.role = "guardian";
    events.shared.length = 0;
    events.linked.length = 0;
    await pg.query(`DELETE FROM public.guardian_links`);
    await pg.query(`DELETE FROM public.notification_events`);
    await pg.query(`DELETE FROM public.rate_limit_ledger`);
    await pg.query(
      `UPDATE public.profiles SET student_link_code = NULL, student_link_code_issued_at = NULL`,
    );
  });

  it("PS1 the code survives /parent, sign-up, OAuth and onboarding to the guardian's link step", () => {
    const { landing, redeemCode } = journey("ABC234");
    expect(landing).toBe("/guardian?code=ABC234&from=share");
    expect(redeemCode).toBe("ABC234");
    expect(cameFromParentShare(new URL(landing, "https://x").search)).toBe(
      true,
    );
    // The sign-in link from /parent carries it too (an existing guardian).
    const signIn = new URL(parentShareAuthHrefs("ABC234").signIn, "https://x");
    expect(returnPathFromSearch(signIn.search)).toBe(
      "/guardian?code=ABC234&from=share",
    );
    // A student who signs in from the link is never landed on /guardian.
    expect(
      postAuthDestination({
        role: "student",
        needsOnboarding: false,
        next: returnPathFromSearch(signIn.search),
      }),
    ).not.toContain("/guardian");
    // A malformed code in the shared URL is dropped: plain sign-up, empty field later.
    expect(parentShareCodeFromSearch("?code=<script>")).toBeNull();
  });

  it("PS2 redeeming the shared code links guardian to student, audited, and reports the share", async () => {
    const code = await currentCode();
    const { redeemCode } = journey(code);
    const testStart = (await pg.query(`SELECT clock_timestamp() AS t`)).rows[0]
      .t as Date;
    const res = await request(await app())
      .post("/api/guardian/link/redeem")
      .send({
        code: redeemCode,
        acceptParentGuardianTerms: true,
        from: "student_share",
      });
    expect(res.status).toBe(201);
    const links = await pg.query(
      `SELECT l.status, l.initiated_by, g.role AS guardian_role, s.role AS student_role
         FROM public.guardian_links l
         JOIN public.profiles g ON g.id = l.guardian_profile_id
         JOIN public.profiles s ON s.id = l.student_profile_id
        WHERE l.guardian_profile_id = $1 AND l.student_profile_id = $2`,
      [GUARDIAN, STUDENT],
    );
    expect(links.rows).toEqual([
      {
        status: "active",
        initiated_by: "student",
        guardian_role: "guardian",
        student_role: "student",
      },
    ]);
    const linkId = (res.body as { data: { link_id: string } }).data.link_id;
    const audit = await pg.query(
      `SELECT action, context->>'link_id' AS link_id, context->>'request_id' AS request_id
         FROM public.audit_logs
        WHERE action = 'guardian_link_initiated' AND created_at >= $1
          AND actor_profile_id = $2 AND target_profile_id = $3`,
      [testStart, STUDENT, GUARDIAN],
    );
    expect(audit.rows).toEqual([
      {
        action: "guardian_link_initiated",
        link_id: linkId,
        request_id: "req-share",
      },
    ]);
    expect(events.linked).toEqual([GUARDIAN]);
    // The code is spent: the same link cannot be used twice.
    session.id = GUARDIAN_NEW;
    const again = await request(await app())
      .post("/api/guardian/link/redeem")
      .send({ code, acceptParentGuardianTerms: true, from: "student_share" });
    expect(again.status).toBe(400);
    expect(events.linked).toEqual([GUARDIAN]);
  });

  it("PS3 an expired, used or unknown shared code gets the one generic refusal: no link, no event", async () => {
    const a = await app();
    const refused = async (code: string) => {
      const res = await request(a)
        .post("/api/guardian/link/redeem")
        .send({ code, acceptParentGuardianTerms: true, from: "student_share" });
      return { status: res.status, code: res.body.error?.code };
    };
    const unknown = await refused("ZZZZZZ");
    const code = await currentCode();
    await pg.query(
      `UPDATE public.profiles SET student_link_code_issued_at = now() - interval '400 days' WHERE id = $1`,
      [STUDENT],
    );
    const expired = await refused(code);
    expect(unknown).toEqual({
      status: 400,
      code: "GUARDIAN_LINK_CODE_REFUSED",
    });
    expect(expired).toEqual(unknown);
    const count = await pg.query(
      `SELECT count(*)::int AS n FROM public.guardian_links`,
    );
    expect(count.rows[0].n).toBe(0);
    expect(events.linked).toEqual([]);
  });

  it("PS4 the share message is the fixed copy and the link, with nothing about the student", () => {
    const link = parentShareUrl("https://lyceon.ai", "ABC234");
    expect(
      [...new URL(link).searchParams.keys()].sort((x, y) => x.localeCompare(y)),
    ).toEqual(["code", "utm_medium", "utm_source"]);
    expect(parentShareMessage(link)).toBe(
      `I'm using Lyceon for the SAT. You can see my progress here: ${link}`,
    );
    expect(parentShareMessage(link).replace(link, "")).toBe(
      `${PARENT_SHARE_MESSAGE_PREFIX} `,
    );
    const mail = new URL(parentShareMailto(link));
    expect(mail.protocol).toBe("mailto:");
    expect(mail.searchParams.get("body")).toBe(parentShareMessage(link));
    // The share control builds the message from the link only; no name, score or plan is read.
    const src = readFileSync(
      path.join(
        process.cwd(),
        "client/src/components/student/InviteParent.tsx",
      ),
      "utf8",
    );
    expect(src).toContain("parentShareMessage(link)");
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    expect(code).not.toMatch(
      /display_name|score|mastery|projection|calendar|useProfile/i,
    );
  });

  it("PS5 the share is recorded for the student only, with the method and nothing else", async () => {
    session.id = STUDENT;
    session.role = "student";
    const ok = await request(await app())
      .post(`/api/students/${STUDENT}/link-code/shared`)
      .send({ method: "copy" });
    expect(ok.status).toBe(204);
    expect(events.shared).toEqual([{ studentId: STUDENT, method: "copy" }]);

    const extra = await request(await app())
      .post(`/api/students/${STUDENT}/link-code/shared`)
      .send({ method: "copy", to: "parent@example.test" });
    expect(extra.status).toBe(400);

    session.id = GUARDIAN;
    session.role = "guardian";
    const guardian = await request(await app())
      .post(`/api/students/${STUDENT}/link-code/shared`)
      .send({ method: "copy" });
    expect(guardian.status).toBe(404);
    expect(events.shared).toHaveLength(1);
  });

  it("PS6 a parent who signs up from the link records signup_source = 'referral'", async () => {
    const link = new URL(parentShareUrl("https://lyceon.ai", "ABC234"));
    const firstTouch = deriveSignupSource(link.search, "", "lyceon.ai");
    expect(firstTouch).toBe("referral");
    const { recordSignupSource } =
      await import("../../server/lib/analytics/signup-source");
    await recordSignupSource(GUARDIAN_NEW, firstTouch, "req-share");
    const row = await pg.query(
      `SELECT signup_source FROM public.profiles WHERE id = $1`,
      [GUARDIAN_NEW],
    );
    expect(row.rows[0].signup_source).toBe("referral");
  });
});

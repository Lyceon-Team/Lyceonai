/**
 * Joining and leaving a program, on real PostgreSQL.
 *
 * @spec [SCL-292 IS 2, 3 and 7; Doc-01_V8 §35; docs/plans/Program_View_Plan.md P2-1 to P2-5 and
 *        P2-8; Karl, 2026-12-24, 2026-12-27 and 2026-12-30] | @implemented [2026-12-30]
 *
 * plain English: the whole migration pipeline and the real routes over it. Only the database
 * transport, the signed-in user, CSRF and the outgoing email are substituted.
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
import { Client } from "pg";
import type { NextFunction, Request, Response } from "express";
import request from "supertest";
import {
  joinClaimResponseSchema,
  joinLookupResponseSchema,
  PROGRAM_JOIN_NOTICE_VERSION,
} from "../../packages/shared/src/guardian-invite-schema";
import { makePgSupabase, PG_AVAILABLE, pgConnConfig } from "../helpers/pg-supabase";
import {
  appFor,
  CODE,
  emailOf,
  linkParent,
  messages,
  NO_BIRTH_DATE,
  OTHER_CODE,
  OTHER_PROGRAM,
  PARENT,
  PARENT_TWO,
  PROGRAM,
  PROGRAM_NAME,
  resetPrograms,
  sendQueued,
  setupProgramDb,
  STUDENT,
  STUDENT_THREE,
  STUDENT_TWO,
  TWELVE,
} from "./program.pg-harness";

const DB_NAME = "program_join_ci";
const NOTICE = "test-notice";
let pg: Client;
vi.mock("../../apps/api/src/lib/supabase-server", () => ({
  get supabaseServer() {
    return makePgSupabase(pg);
  },
}));
vi.mock("../../server/middleware/supabase-auth", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  requireSupabaseAuth: (req: Request, res: Response, next: NextFunction) =>
    req.user ? next() : res.status(401).json({ error: "unauthenticated" }),
}));

vi.mock(
  "../../server/middleware/csrf-double-submit",
  async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    doubleCsrfProtection: (_q: Request, _s: Response, next: NextFunction) =>
      next(),
  }),
);

// The routes ask for a send; the send itself is proved against the real dispatcher below, with a
// fixed clock, because the real one waits for morning when this suite runs at night.
const dispatched = vi.hoisted(() => ({ eventIds: [] as string[] }));
vi.mock("../../server/lib/notifications/dispatch", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  dispatchQueuedMessages: async (options: { eventId: string }) => {
    dispatched.eventIds.push(options.eventId);
  },
}));

/** One POST on the real join router, as `caller` (null: signed out). */
async function join(
  path: "lookup" | "claim",
  caller: string | null,
  body: Record<string, unknown>,
): Promise<request.Response> {
  const { default: router } = await import("../../server/routes/join-routes");
  return request(appFor(caller, "/api/join", router))
    .post(`/api/join/${path}`)
    .set("x-vercel-forwarded-for", "203.0.113.9")
    .send(body);
}

const joinBody = (code = CODE): Record<string, unknown> => ({
  token: code,
  noticeVersion: PROGRAM_JOIN_NOTICE_VERSION,
});

type Claim = { outcome: string; seat_id?: string; created?: boolean };

async function claimSeat(
  student: string,
  code = CODE,
  on: Client = pg,
): Promise<Claim> {
  const r = await on.query(
    `SELECT public.claim_program_seat($1, $2, $3, 'req-test') AS r`,
    [code, student, NOTICE],
  );
  return r.rows[0].r;
}

async function seats(): Promise<Record<string, unknown>[]> {
  const r = await pg.query(
    `SELECT program_id, profile_id, status, notice_version FROM public.program_members
      WHERE member_type = 'student' ORDER BY joined_at, profile_id`,
  );
  return r.rows;
}

async function audits(action: string): Promise<Record<string, unknown>[]> {
  const r = await pg.query(
    `SELECT actor_profile_id AS actor, target_profile_id AS target, changes, context
       FROM public.audit_logs WHERE action = $1 ORDER BY created_at`,
    [action],
  );
  return r.rows;
}

const setProgram = (set: string, program = PROGRAM): Promise<unknown> =>
  pg.query(`UPDATE public.programs SET ${set} WHERE id = $1`, [program]);

describe.skipIf(!PG_AVAILABLE)("joining a program → real PG", () => {
  beforeAll(async () => {
    process.env.PUBLIC_SITE_URL = "https://lyceon.test";
    process.env.PUBLIC_RATE_LIMIT_HMAC_SECRET = "test-hmac-secret-0123456789";
    pg = await setupProgramDb(DB_NAME);
  }, 240_000);
  afterAll(async () => {
    await pg?.end();
  });
  beforeEach(async () => {
    dispatched.eventIds = [];
    await resetPrograms(pg);
  });

  describe("P2-2: claim_program_seat", () => {
    it("writes the seat with its notice version, records it, and gives access", async () => {
      const claim = await claimSeat(STUDENT);
      expect(claim).toMatchObject({ outcome: "claimed", created: true });
      expect(await seats()).toEqual([
        {
          program_id: PROGRAM,
          profile_id: STUDENT,
          status: "active",
          notice_version: NOTICE,
        },
      ]);
      expect(await audits("program_seat_joined")).toEqual([
        {
          actor: STUDENT,
          target: STUDENT,
          changes: {
            program_id: PROGRAM,
            seat_id: claim.seat_id,
            notice_version: NOTICE,
          },
          context: { request_id: "req-test" },
        },
      ]);
      const r = await pg.query(`SELECT public.entitlement_active($1) AS a`, [
        STUDENT,
      ]);
      expect(r.rows[0].a).toBe(true);
    });

    it("answers a retry the same, with one row, even when the program is now full", async () => {
      await setProgram("seat_limit = 1");
      const first = await claimSeat(STUDENT);
      const again = await claimSeat(STUDENT);
      expect(again).toEqual({ ...first, created: false });
      expect(await seats()).toHaveLength(1);
      expect(await audits("program_seat_joined")).toHaveLength(1);
    });

    it("gives the last seat to one of two students racing for it", async () => {
      await setProgram("seat_limit = 2");
      await claimSeat(STUDENT_THREE);
      const other = new Client(pgConnConfig(DB_NAME));
      await other.connect();
      try {
        // The first claim holds its transaction open; the second must wait for it, then lose.
        await other.query("BEGIN");
        expect((await claimSeat(STUDENT, CODE, other)).outcome).toBe("claimed");
        let settled = false;
        const second = claimSeat(STUDENT_TWO).finally(() => {
          settled = true;
        });
        await new Promise((r) => setTimeout(r, 300));
        expect(settled).toBe(false);
        await other.query("COMMIT");
        expect(await second).toEqual({ outcome: "full" });
      } finally {
        await other.end();
      }
      expect(await seats()).toHaveLength(2);
    });

    it("counts only live student seats against the limit", async () => {
      await setProgram("seat_limit = 1");
      await pg.query(
        `INSERT INTO public.program_members (program_id, profile_id, member_type)
         VALUES ($1, $2, 'staff')`,
        [PROGRAM, STUDENT_THREE],
      );
      await claimSeat(STUDENT);
      expect(await claimSeat(STUDENT_TWO)).toEqual({ outcome: "full" });
      await pg.query(
        `UPDATE public.program_members SET status = 'ended', ended_at = now()
          WHERE profile_id = $1`,
        [STUDENT],
      );
      expect((await claimSeat(STUDENT_TWO)).outcome).toBe("claimed");
    });

    it.each([
      ["a code nobody has", async () => undefined, STUDENT, "QQQ222", "not_found"],
      [
        "a program that has not started (G-8)",
        () => setProgram("starts_at = now() + interval '1 hour'"),
        STUDENT,
        CODE,
        "not_started",
      ],
      [
        "a program that has ended",
        () => setProgram("ends_at = now()"),
        STUDENT,
        CODE,
        "ended",
      ],
      ["a 12-year-old", async () => undefined, TWELVE, CODE, "under_13"],
      [
        "no birth date on file",
        async () => undefined,
        NO_BIRTH_DATE,
        CODE,
        "birth_date_missing",
      ],
    ] as const)(
      "refuses %s and writes nothing",
      async (_name, arrange, student, code, outcome) => {
        await arrange();
        expect(await claimSeat(student, code)).toEqual({ outcome });
        expect(await seats()).toEqual([]);
        expect(await audits("program_seat_joined")).toEqual([]);
      },
    );

    it("refuses a second program while the first is running", async () => {
      await claimSeat(STUDENT);
      expect(await claimSeat(STUDENT, OTHER_CODE)).toEqual({
        outcome: "other_program",
      });
      expect(await seats()).toHaveLength(1);
    });

    it("a seat in a program that has ended does not block the next one, before the daily job runs", async () => {
      await claimSeat(STUDENT);
      await setProgram("ends_at = now()");
      expect((await claimSeat(STUDENT, OTHER_CODE)).outcome).toBe("claimed");
      expect(await seats()).toMatchObject([
        { program_id: PROGRAM, status: "ended" },
        { program_id: OTHER_PROGRAM, status: "active" },
      ]);
    });

    it("refuses a parent-type account", async () => {
      await pg.query(`UPDATE public.profiles SET role = 'guardian' WHERE id = $1`, [
        STUDENT_THREE,
      ]);
      try {
        await expect(claimSeat(STUDENT_THREE)).rejects.toMatchObject({
          code: "LY006",
        });
      } finally {
        await pg.query(`UPDATE public.profiles SET role = 'student' WHERE id = $1`, [
          STUDENT_THREE,
        ]);
      }
    });

    it("is closed to anon and authenticated", async () => {
      const r = await pg.query(
        `SELECT r AS role, has_function_privilege(r,
           'public.claim_program_seat(text, uuid, text, text)', 'EXECUTE') AS may
           FROM unnest(ARRAY['anon', 'authenticated', 'service_role']) r ORDER BY r`,
      );
      expect(r.rows).toEqual([
        { role: "anon", may: false },
        { role: "authenticated", may: false },
        { role: "service_role", may: true },
      ]);
    });
  });

  describe("P2-1 and P2-3: the two /api/join routes", () => {
    async function lookup(token: string): Promise<unknown> {
      const res = await join("lookup", null, { token });
      expect(res.status, JSON.stringify(res.body)).toBe(200);
      return joinLookupResponseSchema.parse(res.body).data;
    }
    async function buckets(): Promise<Record<string, number>> {
      const r = await pg.query(
        `SELECT bucket_key, sum(used_count)::int AS n FROM public.rate_limit_ledger_anon GROUP BY 1`,
      );
      return Object.fromEntries(r.rows.map((x) => [x.bucket_key, x.n]));
    }
    beforeEach(() => pg.query(`DELETE FROM public.rate_limit_ledger_anon`));

    it("says which program a code is for, and nothing else, before anyone signs in", async () => {
      expect(await lookup(CODE)).toEqual({
        state: "program",
        programName: PROGRAM_NAME,
      });
      // Read the way people type a code.
      expect(await lookup(" abc 234 ")).toMatchObject({ state: "program" });
      expect(await lookup("QQQ222")).toEqual({ state: "program_not_found" });
      await setProgram("starts_at = now() + interval '1 hour'");
      expect(await lookup(CODE)).toEqual({ state: "not_started" });
      await setProgram("starts_at = now() - interval '2 hours', ends_at = now()");
      expect(await lookup(CODE)).toEqual({ state: "ended" });
      expect(await seats()).toEqual([]);
    });

    it("counts a code against its own limit of 300 an hour, and a guardian token against the old 60", async () => {
      await lookup(CODE);
      await lookup("QQQ222");
      expect(await buckets()).toEqual({ program_code_lookup_ip: 2 });
      expect(await lookup("Z".repeat(43))).toEqual({ state: "not_found" });
      expect(await lookup("nonsense")).toEqual({ state: "not_found" });
      expect(await buckets()).toEqual({
        program_code_lookup_ip: 2,
        guardian_invite_lookup_ip: 2,
      });
      const r = await pg.query(
        `SELECT value -> 'program_code_lookup_ip' AS code, value -> 'guardian_invite_lookup_ip' AS token
           FROM public.rate_limit_runtime_config WHERE key = 'bucket_definitions'`,
      );
      expect(r.rows[0]).toEqual({
        code: { limit: 300, window_seconds: 3600 },
        token: { limit: 60, window_seconds: 3600 },
      });
      await pg.query(`UPDATE public.rate_limit_ledger_anon SET used_count = 300
                       WHERE bucket_key = 'program_code_lookup_ip'`);
      expect((await join("lookup", null, { token: CODE })).status).toBe(429);
    });

    it("a student joins, and a retry gets the same answer and one seat", async () => {
      for (let n = 0; n < 2; n++) {
        const res = await join("claim", STUDENT, joinBody());
        expect(res.status, JSON.stringify(res.body)).toBe(200);
        expect(joinClaimResponseSchema.parse(res.body).data).toEqual({
          outcome: "claimed",
        });
      }
      expect(await seats()).toEqual([
        {
          program_id: PROGRAM,
          profile_id: STUDENT,
          status: "active",
          notice_version: PROGRAM_JOIN_NOTICE_VERSION,
        },
      ]);
    });

    it.each([
      ["a 12-year-old", TWELVE, CODE, "under_13"],
      ["no birth date", NO_BIRTH_DATE, CODE, "birth_date_missing"],
      ["an unknown code", STUDENT, "QQQ222", "program_not_found"],
    ])("refuses %s, and no seat is written", async (_n, who, code, outcome) => {
      const res = await join("claim", who, joinBody(code));
      expect(res.status, JSON.stringify(res.body)).toBe(200);
      expect(joinClaimResponseSchema.parse(res.body).data).toEqual({ outcome });
      expect(await seats()).toEqual([]);
    });

    it("refuses a claim that does not name the current notice, and one from anyone but a student", async () => {
      for (const body of [
        { token: CODE },
        { token: CODE, noticeVersion: "an-older-notice" },
      ]) {
        const res = await join("claim", STUDENT, body);
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe("PROGRAM_NOTICE_OUTDATED");
      }
      expect((await join("claim", null, joinBody())).status).toBe(401);
      expect((await join("claim", PARENT, joinBody())).status).toBe(403);
      expect(await seats()).toEqual([]);
    });
  });

  describe("P2-4: linked parents are told", () => {
    const row = (recipient: string, channel: string) => ({
      event_type: "program_joined",
      recipient,
      channel,
      status: channel === "in_app" ? "delivered" : "queued",
      payload: { student_display_name: "Ana Lopez", program_name: PROGRAM_NAME },
    });

    it("tells every actively linked parent once, in the app and by email, and nobody else", async () => {
      await linkParent(pg, PARENT, STUDENT);
      await linkParent(pg, PARENT_TWO, STUDENT, "revoked");
      await linkParent(pg, PARENT_TWO, STUDENT_TWO);
      await join("claim", STUDENT, joinBody());
      await join("claim", STUDENT, joinBody());
      expect(await messages(pg)).toEqual([
        row(PARENT, "in_app"),
        row(PARENT, "email"),
      ]);
      const r = await pg.query(
        `SELECT event_id, event_id = public.notification_event_id('program_joined',
                  (SELECT id::text FROM public.program_members)) AS derived
           FROM public.notification_events`,
      );
      expect(r.rows).toEqual([{ event_id: expect.any(String), derived: true }]);
      // Asked for once, by the claim that made the seat.
      expect(dispatched.eventIds).toEqual([r.rows[0].event_id]);
    });

    it("the email names the student and the program, and a second send sends nothing", async () => {
      await linkParent(pg, PARENT, STUDENT);
      await claimSeat(STUDENT);
      const [mail, ...rest] = await sendQueued();
      expect(rest).toEqual([]);
      expect(mail).toMatchObject({
        to: emailOf(PARENT),
        subject: `Ana Lopez joined ${PROGRAM_NAME} on Lyceon`,
        fromCategory: "guardian",
      });
      expect(mail!.text).toContain("Staff in the program can see");
      expect(mail!.text).toContain("Ana Lopez can leave at any time in Settings.");
      expect(await sendQueued()).toEqual([]);
    });

    it("is written with the seat or not at all, and not for a refused claim", async () => {
      await linkParent(pg, PARENT, STUDENT);
      await pg.query("BEGIN");
      await claimSeat(STUDENT);
      expect(await messages(pg)).toHaveLength(2);
      await pg.query("ROLLBACK");
      expect(await messages(pg)).toEqual([]);
      expect(await claimSeat(STUDENT, "QQQ222")).toEqual({
        outcome: "not_found",
      });
      expect(await messages(pg)).toEqual([]);
    });
  });
});

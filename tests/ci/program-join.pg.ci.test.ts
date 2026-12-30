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
import { makePgSupabase, PG_AVAILABLE, pgConnConfig } from "../helpers/pg-supabase";
import {
  CODE,
  NO_BIRTH_DATE,
  OTHER_CODE,
  OTHER_PROGRAM,
  PROGRAM,
  resetPrograms,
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
  beforeEach(() => resetPrograms(pg));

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
});

/**
 * The calendar subscription feed's storage and access check against the real migrations.
 *
 * @spec [owner brief "Study Calendar Export" (2026-12-08): "Store only a hash. One active token
 *        per student.", "Revoked or rotated tokens return 404.", "Losing entitlement or
 *        deleting the account turns the feed off."; SCL-291 (13+ only);
 *        supabase/migrations/20261212000000_calendar_feed_tokens.sql] | @implemented [2026-12-08]
 *
 * plain English: the database is built from supabase/migrations, and the server's own token
 * module (`calendar-feed-tokens.ts`) and access check (`calendarFeedRefusal`) run against it
 * through the shared Postgres double. Making a link stores only the hash; a reset kills the old
 * token in the same call and leaves one live link; turning it off kills it; deleting the
 * profile removes the rows; no client role can read the table or call the functions. The access
 * check reads age (from the date of birth trigger), role and deletion from the real `profiles`
 * row; entitlement is the one dependency stubbed, since `canAccessFeature` has its own suites.
 */
import { createHash } from "node:crypto";
import type { Client } from "pg";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  bootstrapPgDatabase,
  makePgSupabase,
  PG_AVAILABLE,
} from "../helpers/pg-supabase";

const DB = "calendar_feed_ci";
const STUDENT = "c4c4c4c4-0000-4000-8000-000000000001";
const KID = "c4c4c4c4-0000-4000-8000-000000000002";
const NO_DOB = "c4c4c4c4-0000-4000-8000-000000000003";
const GUARDIAN = "c4c4c4c4-0000-4000-8000-000000000004";
const LEAVING = "c4c4c4c4-0000-4000-8000-000000000005";
const OTHER = "c4c4c4c4-0000-4000-8000-000000000006";

let pg: Client;
const entitled = new Set<string>();

vi.mock("../../apps/api/src/lib/supabase-server", () => ({
  get supabaseServer() {
    return makePgSupabase(pg);
  },
}));
vi.mock("../../server/services/entitlement-service", () => ({
  EntitlementService: {
    canAccessFeature: vi.fn(async (id: string, key: string) =>
      key === "calendar_access" ? entitled.has(id) : false,
    ),
  },
}));

const tokens = await import("../../server/lib/calendar-feed-tokens");
const { calendarFeedRefusal } =
  await import("../../server/services/calendar/feed-service");

const sha256 = (s: string) =>
  createHash("sha256").update(s, "utf8").digest("hex");

async function liveRows(studentId: string): Promise<number> {
  const r = await pg.query(
    `SELECT count(*)::int AS n FROM public.calendar_feed_tokens WHERE student_id = $1 AND revoked_at IS NULL`,
    [studentId],
  );
  return r.rows[0].n;
}

describe.skipIf(!PG_AVAILABLE)("calendar feed tokens (real Postgres)", () => {
  beforeAll(async () => {
    pg = await bootstrapPgDatabase(DB);
    const people: [string, string, string | null][] = [
      [STUDENT, "student", "2009-01-01"],
      [KID, "student", "2016-01-01"],
      [NO_DOB, "student", null],
      [GUARDIAN, "guardian", "1980-01-01"],
      [LEAVING, "student", "2009-03-01"],
      [OTHER, "student", "2009-04-01"],
    ];
    for (const [id, role, dob] of people) {
      await pg.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2)`, [
        id,
        `${id}@example.test`,
      ]);
      await pg.query(
        `INSERT INTO public.profiles (id, email, role, display_name, date_of_birth, profile_completed_at)
         VALUES ($1::uuid, $2, $3, 'Test', $4::date, now())`,
        [id, `${id}@example.test`, role, dob],
      );
    }
    await pg.query(
      `UPDATE public.profiles SET deleted_at = now() WHERE id = $1`,
      [LEAVING],
    );
  }, 240_000);

  afterAll(async () => {
    await pg?.end();
  });

  beforeEach(async () => {
    await pg.query(`DELETE FROM public.calendar_feed_tokens`);
    entitled.clear();
  });

  it("making a link stores only the token's SHA-256, opens the feed, and reports since when", async () => {
    const issued = await tokens.issueCalendarFeed(STUDENT, "req-1");
    const rows = await pg.query(
      `SELECT id, token_hash, revoked_at FROM public.calendar_feed_tokens WHERE student_id = $1`,
      [STUDENT],
    );
    expect(rows.rows).toHaveLength(1);
    expect(rows.rows[0].token_hash).toBe(sha256(issued.token));
    expect(JSON.stringify(rows.rows)).not.toContain(issued.token);
    expect(rows.rows[0].id).toBe(issued.feedId);
    expect(await tokens.lookupCalendarFeed(issued.token)).toEqual({
      feedId: issued.feedId,
      studentId: STUDENT,
    });
    expect(await tokens.calendarFeedCreatedAt(STUDENT)).toBe(issued.createdAt);
    const audit = await pg.query(
      `SELECT action, context->>'feed_id' AS feed FROM public.audit_logs WHERE target_profile_id = $1 ORDER BY created_at`,
      [STUDENT],
    );
    expect(audit.rows.at(-1)).toEqual({
      action: "calendar_feed_issued",
      feed: issued.feedId,
    });
  });

  it("a reset kills the old token at once and leaves exactly one live link", async () => {
    const first = await tokens.issueCalendarFeed(STUDENT, "req-1");
    const second = await tokens.issueCalendarFeed(STUDENT, "req-2");
    expect(second.token).not.toBe(first.token);
    expect(second.feedId).not.toBe(first.feedId);
    expect(await tokens.lookupCalendarFeed(first.token)).toBeNull();
    expect(await tokens.lookupCalendarFeed(second.token)).toEqual({
      feedId: second.feedId,
      studentId: STUDENT,
    });
    expect(await liveRows(STUDENT)).toBe(1);
    const audit = await pg.query(
      `SELECT action FROM public.audit_logs WHERE target_profile_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [STUDENT],
    );
    expect(audit.rows[0].action).toBe("calendar_feed_reissued");
  });

  it("turning a link off kills it; turning it off again is false; status is null", async () => {
    const issued = await tokens.issueCalendarFeed(STUDENT, "req-1");
    expect(await tokens.revokeCalendarFeed(STUDENT, "req-2")).toBe(true);
    expect(await tokens.lookupCalendarFeed(issued.token)).toBeNull();
    expect(await tokens.calendarFeedCreatedAt(STUDENT)).toBeNull();
    expect(await tokens.revokeCalendarFeed(STUDENT, "req-3")).toBe(false);
    expect(await liveRows(STUDENT)).toBe(0);
  });

  it("one student's link never opens another's feed, and an unknown token is null", async () => {
    const mine = await tokens.issueCalendarFeed(STUDENT, "req-1");
    const theirs = await tokens.issueCalendarFeed(OTHER, "req-2");
    expect((await tokens.lookupCalendarFeed(mine.token))?.studentId).toBe(
      STUDENT,
    );
    expect((await tokens.lookupCalendarFeed(theirs.token))?.studentId).toBe(
      OTHER,
    );
    expect(
      await tokens.lookupCalendarFeed(tokens.newCalendarFeedToken().token),
    ).toBeNull();
  });

  it("the table refuses a second live link and a hash that is not SHA-256 hex", async () => {
    await tokens.issueCalendarFeed(STUDENT, "req-1");
    await expect(
      pg.query(
        `INSERT INTO public.calendar_feed_tokens (student_id, token_hash) VALUES ($1, $2)`,
        [STUDENT, sha256("another")],
      ),
    ).rejects.toThrow(/calendar_feed_tokens_one_live_per_student/);
    await expect(
      pg.query(
        `INSERT INTO public.calendar_feed_tokens (student_id, token_hash) VALUES ($1, 'nope')`,
        [OTHER],
      ),
    ).rejects.toThrow(/calendar_feed_tokens_token_is_sha256_hex/);
  });

  it("no client role can read the table or call a function", async () => {
    await tokens.issueCalendarFeed(STUDENT, "req-1");
    for (const role of ["anon", "authenticated"]) {
      await pg.query("BEGIN");
      try {
        await pg.query(`SET LOCAL ROLE ${role}`);
        await expect(
          pg.query(`SELECT 1 FROM public.calendar_feed_tokens`),
        ).rejects.toThrow(/permission denied/);
      } finally {
        await pg.query("ROLLBACK");
      }
      for (const call of [
        `SELECT public.calendar_feed_lookup('${sha256("x")}')`,
        `SELECT public.calendar_feed_status('${STUDENT}')`,
        `SELECT public.calendar_feed_revoke('${STUDENT}')`,
        `SELECT * FROM public.calendar_feed_issue('${STUDENT}', '${sha256("x")}')`,
      ]) {
        await pg.query("BEGIN");
        try {
          await pg.query(`SET LOCAL ROLE ${role}`);
          await expect(pg.query(call), `${role}: ${call}`).rejects.toThrow(
            /permission denied/,
          );
        } finally {
          await pg.query("ROLLBACK");
        }
      }
    }
  });

  it("deleting the profile removes its links (ON DELETE CASCADE)", async () => {
    // The catalog: the one foreign key from the table to profiles cascades on delete.
    const fk = await pg.query(
      `SELECT confdeltype, confrelid::regclass::text AS parent
         FROM pg_constraint
        WHERE conrelid = 'public.calendar_feed_tokens'::regclass AND contype = 'f'`,
    );
    expect(fk.rows).toEqual([{ confdeltype: "c", parent: "profiles" }]);
    // And the behaviour, on a profile with no audit rows (audit_logs is append-only).
    const gone = "c4c4c4c4-0000-4000-8000-000000000007";
    await pg.query("BEGIN");
    try {
      await pg.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2)`, [
        gone,
        `${gone}@example.test`,
      ]);
      await pg.query(
        `INSERT INTO public.profiles (id, email, role, display_name, date_of_birth, profile_completed_at)
         VALUES ($1, $2, 'student', 'Gone', '2009-05-01', now())`,
        [gone, `${gone}@example.test`],
      );
      await pg.query(
        `INSERT INTO public.calendar_feed_tokens (student_id, token_hash) VALUES ($1, $2)`,
        [gone, sha256("gone")],
      );
      await pg.query(`DELETE FROM public.profiles WHERE id = $1`, [gone]);
      const r = await pg.query(
        `SELECT count(*)::int AS n FROM public.calendar_feed_tokens WHERE student_id = $1`,
        [gone],
      );
      expect(r.rows[0].n).toBe(0);
    } finally {
      await pg.query("ROLLBACK");
    }
  });

  it("both rate-limit buckets are seeded", async () => {
    const r = await pg.query(
      `SELECT value->'calendar_feed_fetch' AS fetch, value->'calendar_feed_issue' AS issue
         FROM public.rate_limit_runtime_config WHERE key = 'bucket_definitions'`,
    );
    expect(r.rows[0]).toEqual({
      fetch: { limit: 60, window_seconds: 3600 },
      issue: { limit: 10, window_seconds: 86400 },
    });
  });

  it("the access check: only a student known to be 13+, with no deletion requested and calendar_access, may have a feed", async () => {
    entitled.add(STUDENT);
    entitled.add(KID);
    entitled.add(NO_DOB);
    entitled.add(GUARDIAN);
    entitled.add(LEAVING);
    expect(await calendarFeedRefusal(STUDENT)).toBeNull();
    expect(await calendarFeedRefusal(KID)).toBe("under_13");
    expect(await calendarFeedRefusal(NO_DOB)).toBe("age_unknown");
    expect(await calendarFeedRefusal(GUARDIAN)).toBe("not_student");
    expect(await calendarFeedRefusal(LEAVING)).toBe("deletion_requested");
    expect(
      await calendarFeedRefusal("c4c4c4c4-0000-4000-8000-0000000000ff"),
    ).toBe("no_profile");
    entitled.delete(STUDENT);
    expect(await calendarFeedRefusal(STUDENT)).toBe("not_entitled");
  });
});

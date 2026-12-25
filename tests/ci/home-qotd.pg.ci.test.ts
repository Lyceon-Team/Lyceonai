/**
 * The Question of the Day on Home, the daily streak, the daily email and the SAT test dates —
 * against real Postgres (genesis + every migration).
 *
 * @spec [owner brief "Question of the Day on Home, daily streak, email, SAT dates in onboarding"
 *       (Karl, decisions 2026-10-08/09) "Acceptance" 1-9; SCL-223 (test dates), SCL-224 (the QOTD
 *       as a practice answer, outside the free daily 40), SCL-225 (consent purpose), SCL-226 (the
 *       streak); Coding Standards §5.2, §4.2, §14] | @implemented [2026-10-09]
 *
 * plain English: the REAL routes (/api/qotd behind the real student gates, the public
 * unsubscribe router), the REAL services and the REAL SQL, over the shared `makePgSupabase`
 * transport. Only the session is injected and CSRF is left out. Clock-dependent rules are proved
 * through the SQL functions' own `p_now`, at instants either side of America/Chicago midnight in
 * summer (CDT) and winter (CST), and the email job at 17:00 Chicago in both.
 *
 * Acceptance map:
 *   A1 one QOTD per Chicago day: replay-safe, 409 on a second answer, midnight summer + winter
 *   A2 no answer or explanation before submit
 *   A3 the answer is a practice item + mastery event; a miss enters review; not in the free 40
 *   A4 streak: each source extends it; a missed day resets it
 *   A5 prompt: after every answer until granted; "Don't ask again" from the 3rd ask; never for
 *      under-13s; a grant writes consent with a version
 *   A6 the reminder is the `qotd_daily` notification (owner ruling on #1166, 2026-10-09): in-app
 *      for every student who has not answered (no consent; under-13s too); email only with the
 *      preference on and never under-13; one per student per day across both crons and reruns
 *      (the ledger); skipped if answered; the email send gate's pause (which replaced the 7-send
 *      sunset, owner ruling 2026-11-02 (3), SCL-263); 17:00 Chicago across
 *      DST; sent by the notification dispatcher
 *   A7 unsubscribe: no sign-in; a tampered link is refused. The Settings toggle, the pop-up and
 *      the unsubscribe link change ONE preference, with one SQL writer
 *   A8 test dates: several stored; the effective date is the closest future one; saving dates
 *      does not complete calendar setup; past dates refused
 *   A9 account deletion removes attempts, notifications, the preference, prompt state and dates
 *   D0-D3 (Karl, 2026-10-27) the QOTD day runs 04:00 UTC to 04:00 UTC from the cutover (the
 *      Chicago midnight after the migration): seeded and seamless; the flip at 04:00 UTC in the
 *      database and the server; answers at 03:59 and 04:01 UTC; the streak across the switch
 */
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import request from "supertest";
import type { Client } from "pg";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  bootstrapPgDatabase,
  makePgSupabase,
  PG_AVAILABLE,
} from "../helpers/pg-supabase";
import {
  homeQotdAnswerResponseSchema,
  homeQotdTodayResponseSchema,
  QOTD_EMAIL_CONSENT_VERSION,
} from "../../packages/shared/src/home-qotd-schema";
import { chicagoToday } from "../../shared/sat-test-dates";

process.env.PUBLIC_RATE_LIMIT_HMAC_SECRET = "home-qotd-ci-secret";

const DB_NAME = "home_qotd_ci";
const ANSWERER = "a7000000-0000-4000-8000-000000000001";
const REPLAYER = "a7000000-0000-4000-8000-000000000002";
const PROMPTED = "a7000000-0000-4000-8000-000000000003";
const UNDER13 = "a7000000-0000-4000-8000-000000000004";
const GUARDIAN = "a7000000-0000-4000-8000-000000000005";
const STREAKER = "a7000000-0000-4000-8000-000000000006";
const MAILED = "a7000000-0000-4000-8000-000000000007";
const MAILED_ANSWERED = "a7000000-0000-4000-8000-000000000008";
const MAILED_SUNSET = "a7000000-0000-4000-8000-000000000009";
const MAILED_UNSUB = "a7000000-0000-4000-8000-00000000000a";
const DATES = "a7000000-0000-4000-8000-00000000000b";
const DELETED = "a7000000-0000-4000-8000-00000000000c";
const NEVERER = "a7000000-0000-4000-8000-00000000000d";
const TOGGLER = "a7000000-0000-4000-8000-00000000000e";
const CAL_SETUP = "a7000000-0000-4000-8000-00000000000f";

const TODAY_Q = "SATM1Q90001";
const SUMMER_Q = "SATM1Q90002";
const WINTER_Q = "SATM1Q90003";
const STEM = "If 3x + 2 = 11, what is the value of x?";
const EXPLANATION = "Subtract 2 then divide by 3: x = 3.";
/** Summer (CDT, UTC-5) and winter (CST, UTC-6) days with their own scheduled question. */
const SUMMER_DAY = "2026-07-14";
const WINTER_DAY = "2026-01-14";
/** Karl, 2026-10-27: two consecutive days after the 04:00 UTC switch, each with its question. */
const FLIP_A_Q = "SATM1Q90041";
const FLIP_B_Q = "SATM1Q90042";
const FLIP_A_DAY = "2026-08-04";
const FLIP_B_DAY = "2026-08-05";

let pg: Client;
const session: {
  id: string | null;
  role: "student" | "guardian";
  under13: boolean;
} = { id: null, role: "student", under13: false };
const emitted: { name: string; payload: Record<string, unknown> }[] = [];
const logs: string[] = [];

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
vi.mock("../../apps/api/src/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => makePgSupabase(pg),
}));
vi.mock("../../server/lib/analytics/emit-event", () => ({
  emitEvent: async (
    _id: string,
    name: string,
    payload: Record<string, unknown>,
  ) => {
    emitted.push({ name, payload });
    return { ok: true };
  },
}));
// Server-side funnel (Karl, 2026-10-21): the route's hook is recorded, not sent. The once-ever
// rule is proved in tests/ci/funnel-events.pg.ci.test.ts.
const funnelAnswers = vi.hoisted(() => [] as Array<[string, string]>);
vi.mock("../../server/lib/analytics/funnel-events", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../../server/lib/analytics/funnel-events")
  >()),
  fireAnswerMilestones: (profileId: string, mode: string) => {
    funnelAnswers.push([profileId, mode]);
  },
}));
vi.mock("../../server/logger", () => {
  const record = (...args: unknown[]): void => {
    logs.push(
      args
        .map((a) => (typeof a === "string" ? a : JSON.stringify(a)))
        .join(" "),
    );
  };
  return {
    logger: { info: record, warn: record, error: record, debug: record },
  };
});

function injectSession(req: Request, _res: Response, next: NextFunction) {
  if (session.id) {
    req.user = {
      id: session.id,
      email: `${session.id}@example.test`,
      display_name: null,
      role: session.role,
      isAdmin: false,
      isGuardian: session.role === "guardian",
      is_under_13: session.under13,
      profile_completed_at: "2026-09-01T00:00:00Z",
      actor_id: session.id,
    };
  }
  next();
}

let cachedApp: express.Express | null = null;
async function app(): Promise<express.Express> {
  if (cachedApp) return cachedApp;
  const { createHomeQotdRouter } =
    await import("../../server/routes/home-qotd-routes");
  const { createPublicQotdEmailRouter } =
    await import("../../server/routes/public-qotd-email-routes");
  const { requireSupabaseAuth, requireStudentAccount } =
    await import("../../server/middleware/supabase-auth");
  const a = express();
  a.use(express.json());
  a.use(injectSession);
  // As server/index.ts mounts them (CSRF left out).
  a.use(
    "/api/qotd",
    requireSupabaseAuth,
    requireStudentAccount,
    createHomeQotdRouter(),
  );
  a.use(
    "/api/public/qotd-email",
    createPublicQotdEmailRouter(() => makePgSupabase(pg)),
  );
  cachedApp = a;
  return a;
}

function as(
  id: string | null,
  role: "student" | "guardian" = "student",
  under13 = false,
): void {
  session.id = id;
  session.role = role;
  session.under13 = under13;
}

async function getToday(id: string) {
  as(id);
  const res = await request(await app()).get("/api/qotd/today");
  expect(res.status).toBe(200);
  return { res, body: homeQotdTodayResponseSchema.parse(res.body.data) };
}

async function postAnswer(
  id: string,
  body: Record<string, unknown>,
): Promise<request.Response> {
  as(id);
  return request(await app())
    .post("/api/qotd/answer")
    .send(body);
}

/** POST /api/qotd/email-prompt/shown, as the client sends it when the prompt opens. */
async function shown(id: string, at?: () => Date) {
  as(id);
  const target = at === undefined ? await app() : await appAt(at);
  return request(target).post("/api/qotd/email-prompt/shown").send({});
}

/** The same mount as `app()`, with the router's clock fixed (a Chicago-day boundary case). */
async function appAt(now: () => Date): Promise<express.Express> {
  const { createHomeQotdRouter } =
    await import("../../server/routes/home-qotd-routes");
  const { requireSupabaseAuth, requireStudentAccount } =
    await import("../../server/middleware/supabase-auth");
  const a = express();
  a.use(express.json());
  a.use(injectSession);
  a.use(
    "/api/qotd",
    requireSupabaseAuth,
    requireStudentAccount,
    createHomeQotdRouter({ now }),
  );
  return a;
}

async function consent(id: string, decision: string) {
  as(id);
  return request(await app())
    .post("/api/qotd/email-consent")
    .send({ decision, consent_version: QOTD_EMAIL_CONSENT_VERSION });
}

/** The option token whose canonical key is `key`, read from the served question's order. */
/**
 * The seeded question's choices as authored: B is correct. One list, so the seed and the lookup
 * below cannot disagree.
 */
const SEED_OPTIONS = [
  { key: "A", text: "2" },
  { key: "B", text: "3" },
  { key: "C", text: "4" },
  { key: "D", text: "5" },
] as const;
type SeedKey = (typeof SEED_OPTIONS)[number]["key"];

/**
 * The served token of the choice authored as `key`. SCL-258 shuffles a day's choices once at
 * scheduling (seeded by the date and question), so the served position of a choice depends on
 * the real date: it is found by its text, never by its position.
 */
async function tokenFor(id: string, key: SeedKey) {
  const { body } = await getToday(id);
  if (body.state !== "unanswered") throw new Error(`state ${body.state}`);
  const text = SEED_OPTIONS.find((o) => o.key === key)?.text;
  const served = body.question.options.filter((o) => o.text === text);
  if (served.length !== 1) {
    throw new Error(`choice ${key} served ${served.length} times`);
  }
  return { token: served[0]!.id, qotdDate: body.qotd_date };
}

async function seedPerson(
  id: string,
  role: "student" | "guardian",
  dob: string,
): Promise<void> {
  await pg.query(`INSERT INTO auth.users (id, email) VALUES ($1, $2)`, [
    id,
    `${id}@example.test`,
  ]);
  await pg.query(
    `INSERT INTO public.profiles (id, email, role, display_name, date_of_birth)
     VALUES ($1, $2, $3, 'Someone', $4::date)`,
    [id, `${id}@example.test`, role, dob],
  );
}

async function seedQuestion(id: string): Promise<void> {
  await pg.query(
    `INSERT INTO public.questions
       (id, section, source_type, domain, skill_codes, difficulty, stem, options,
        correct_answer, explanation, option_metadata, status, item_type, published_at)
     VALUES ($1,'M',1,'Algebra',ARRAY['ALG.D01'],2,$2,
       $4::jsonb,
       'B',$3,
       '{"A":{"role":"distractor"},"B":{"role":"correct"},"C":{"role":"distractor"},"D":{"role":"distractor"}}'::jsonb,
       'published','mcq', now())`,
    [id, STEM, EXPLANATION, JSON.stringify(SEED_OPTIONS)],
  );
}

/** One answered question from `source` at instant `at`, as that source stores it. */
async function seedAnswer(
  source: "practice" | "review" | "full_length",
  studentId: string,
  at: string,
): Promise<void> {
  // Replica role: the seed is the row the source writes, without the side effects (queues,
  // mastery) that are not what a streak test is about. CHECK constraints still apply.
  await pg.query(`SET session_replication_role = replica`);
  try {
    if (source === "practice") {
      const s = randomUUID();
      await pg.query(
        `INSERT INTO public.practice_sessions (id, user_id, actor_id, mode, target_count, platform, status)
         VALUES ($1, $2, $2, 'balanced', 1, 'web', 'completed')`,
        [s, studentId],
      );
      await pg.query(
        `INSERT INTO public.practice_session_items
           (session_id, user_id, actor_id, ordinal, question_id, question_stem, question_options,
            question_correct_answer, question_explanation, question_domain, question_skill,
            question_difficulty, question_section, question_item_type, status, is_correct,
            selected_answer, occurred_at, answered_at)
         VALUES ($1, $2, $2, 1, $3, 's', '[]'::jsonb, 'B', 'e', 'Algebra', 'ALG.D01', 2, 'M',
                 'mcq', 'answered', true, 'B', $4, $4)`,
        [s, studentId, TODAY_Q, at],
      );
    } else if (source === "review") {
      const s = randomUUID();
      await pg.query(
        `INSERT INTO public.review_sessions (id, student_id, actor_id, mode, target_count, platform, status)
         VALUES ($1, $2, $2, 'queue', 1, 'web', 'completed')`,
        [s, studentId],
      );
      await pg.query(
        `INSERT INTO public.review_session_items
           (session_id, student_id, actor_id, ordinal, question_id, question_stem, question_options,
            question_correct_answer, question_explanation, question_domain, question_skill,
            question_difficulty, question_section, question_item_type, status, is_correct,
            selected_answer, occurred_at, answered_at)
         VALUES ($1, $2, $2, 1, $3, 's', '[]'::jsonb, 'B', 'e', 'Algebra', 'ALG.D01', 2, 'M',
                 'mcq', 'answered', true, 'B', $4, $4)`,
        [s, studentId, TODAY_Q, at],
      );
    } else {
      const t = randomUUID();
      await pg.query(
        `INSERT INTO public.test_sessions
           (id, student_id, actor_id, test_form_id, state, mode, grace_expires_at,
            attempt_number_for_form, is_first_seen_form_attempt)
         VALUES ($1, $2, $2, gen_random_uuid(), 'created', 'strict', now(), 1, true)`,
        [t, studentId],
      );
      await pg.query(
        `INSERT INTO public.test_answer_submissions
           (test_session_id, idempotency_key, section, module, ordinal, question_id,
            response_json, response_schema_version, was_canonical_update, answer, created_at)
         VALUES ($1, $2, 'M', '1', 1, $3, '{}'::jsonb, '1', false, 'B', $4)`,
        [t, randomUUID(), TODAY_Q, at],
      );
    }
  } finally {
    await pg.query(`SET session_replication_role = origin`);
  }
}

type StreakRow = {
  current_streak: number;
  today_done: boolean;
  broken: boolean;
};
async function streakAt(id: string, nowIso: string): Promise<StreakRow> {
  const r = await pg.query<StreakRow>(
    `SELECT * FROM public.student_streak($1, $2::timestamptz)`,
    [id, nowIso],
  );
  const row = r.rows[0];
  if (!row) throw new Error("no streak row");
  return row;
}

async function count(sql: string, params: unknown[]): Promise<number> {
  const r = await pg.query<{ n: number }>(sql, params);
  return Number(r.rows[0]?.n ?? 0);
}

describe.skipIf(!PG_AVAILABLE)(
  "Home QOTD, streak, daily email, SAT dates — real Postgres",
  () => {
    const today = chicagoToday();

    beforeAll(async () => {
      pg = await bootstrapPgDatabase(DB_NAME);
      for (const id of [
        ANSWERER,
        REPLAYER,
        PROMPTED,
        STREAKER,
        MAILED,
        MAILED_ANSWERED,
        MAILED_SUNSET,
        MAILED_UNSUB,
        DATES,
        DELETED,
        NEVERER,
        TOGGLER,
        CAL_SETUP,
      ]) {
        await seedPerson(id, "student", "2008-01-01");
      }
      await seedPerson(UNDER13, "student", "2016-01-01");
      await seedPerson(GUARDIAN, "guardian", "1980-01-01");
      for (const q of [TODAY_Q, SUMMER_Q, WINTER_Q]) await seedQuestion(q);
      await pg.query(
        `INSERT INTO public.qotd_schedule (qotd_date, question_id) VALUES ($1, $2), ($3, $4), ($5, $6)`,
        [today, TODAY_Q, SUMMER_DAY, SUMMER_Q, WINTER_DAY, WINTER_Q],
      );
    }, 180_000);

    afterAll(async () => {
      await pg?.end();
    });

    // ── A2 ─────────────────────────────────────────────────────────────────
    it("A2: before submit the question carries no answer and no explanation", async () => {
      const { res, body } = await getToday(ANSWERER);
      // Presence before absence: a real question with four opaque options.
      expect(body.state).toBe("unanswered");
      if (body.state !== "unanswered") return;
      expect(body.question.stem).toBe(STEM);
      expect(body.question.options).toHaveLength(4);
      expect(body.question.correct_answer).toBeNull();
      expect(body.question.explanation).toBeNull();
      const raw = JSON.stringify(res.body);
      expect(raw).not.toContain(EXPLANATION);
      expect(raw).not.toContain(TODAY_Q);
      for (const o of body.question.options) {
        expect(o.id).toMatch(/^[A-Za-z0-9_-]{22}$/);
      }
      expect(body.streak).toEqual({
        current: 0,
        today_done: false,
        broken: false,
      });
    });

    // ── A1 + A3 ────────────────────────────────────────────────────────────
    it("A3: a miss is a practice answer: a qotd session, an answered item, a mastery event, a review entry", async () => {
      const { token, qotdDate } = await tokenFor(ANSWERER, "A");
      const key = randomUUID();
      const res = await postAnswer(ANSWERER, {
        qotd_date: qotdDate,
        option_token: token,
        idempotency_key: key,
      });
      expect(res.status).toBe(201);
      const body = homeQotdAnswerResponseSchema.parse(res.body.data);
      expect(body.result.is_correct).toBe(false);
      // SCL-258: the letter is the day's STORED one (today's shuffle depends on the real date),
      // and the practice item records the stored order, so review history letters it the same.
      const stored = await pg.query(
        `SELECT option_order, correct_display_letter FROM public.qotd_schedule WHERE qotd_date = $1`,
        [qotdDate],
      );
      expect(stored.rows).toHaveLength(1);
      const storedOrder = stored.rows[0].option_order as string[];
      expect(storedOrder).toHaveLength(4);
      expect(body.result.correct_display_letter).toBe(
        stored.rows[0].correct_display_letter,
      );
      expect(body.result.correct_display_letter).toBe(
        ["A", "B", "C", "D"][storedOrder.indexOf("B")],
      );
      expect(body.result.explanation).toBe(EXPLANATION);
      expect(body.streak).toEqual({
        current: 1,
        today_done: true,
        broken: false,
      });
      expect(body.streak_extended).toBe(true);

      const item = await pg.query(
        `SELECT i.id, i.status, i.is_correct, i.selected_answer, i.option_order, s.mode,
                s.status AS session_status
           FROM public.practice_session_items i
           JOIN public.practice_sessions s ON s.id = i.session_id
          WHERE i.user_id = $1`,
        [ANSWERER],
      );
      expect(item.rows).toHaveLength(1);
      expect(item.rows[0]).toMatchObject({
        status: "answered",
        is_correct: false,
        selected_answer: "A",
        mode: "qotd",
        session_status: "completed",
      });
      expect(item.rows[0].option_order).toEqual(storedOrder);
      const itemId = String(item.rows[0].id);
      expect(
        await count(
          `SELECT count(*)::int AS n FROM public.student_qotd_attempts
            WHERE student_id = $1 AND practice_session_item_id = $2 AND is_correct = false`,
          [ANSWERER, itemId],
        ),
      ).toBe(1);
      expect(
        await count(
          `SELECT count(*)::int AS n FROM public.mastery_event_audit_log
            WHERE student_id = $1 AND event_id = $2 AND event_source_kind = 'practice_attempt'`,
          [ANSWERER, itemId],
        ),
      ).toBe(1);
      expect(
        await count(
          `SELECT count(*)::int AS n FROM public.review_schedule
            WHERE student_id = $1 AND question_id = $2`,
          [ANSWERER, TODAY_Q],
        ),
      ).toBe(1);
      expect(emitted.map((e) => e.name)).toEqual(
        expect.arrayContaining([
          "qotd_viewed",
          "qotd_answered",
          "streak_extended",
        ]),
      );
    });

    it("A3: the QOTD answer does not use the free daily 40", async () => {
      const r = await pg.query<{ d: { current: number; remaining: number } }>(
        `SELECT public.check_and_reserve_practice_quota(
           $1::uuid, NULL::uuid, NULL::uuid, NULL::uuid, true, NULL::text, now()) AS d`,
        [ANSWERER],
      );
      // Presence: the answered qotd item exists (previous test), and the quota counts none of it.
      expect(
        await count(
          `SELECT count(*)::int AS n FROM public.practice_session_items WHERE user_id = $1 AND status = 'answered'`,
          [ANSWERER],
        ),
      ).toBe(1);
      expect(r.rows[0]?.d.current).toBe(0);
    });

    it("A1: a replay returns the original; a second, different answer the same day is 409", async () => {
      const { token, qotdDate } = await tokenFor(REPLAYER, "B");
      const key = randomUUID();
      const first = await postAnswer(REPLAYER, {
        qotd_date: qotdDate,
        option_token: token,
        idempotency_key: key,
      });
      expect(first.status).toBe(201);
      const replay = await postAnswer(REPLAYER, {
        qotd_date: qotdDate,
        option_token: token,
        idempotency_key: key,
      });
      expect(replay.status).toBe(200);
      expect(replay.body.data.result).toEqual(first.body.data.result);
      expect(replay.body.data.result.is_correct).toBe(true);
      const second = await postAnswer(REPLAYER, {
        qotd_date: qotdDate,
        option_token: token,
        idempotency_key: randomUUID(),
      });
      expect(second.status).toBe(409);
      expect(second.body.error.code).toBe("qotd_already_answered");
      // Funnel: the first answer calls the hook once with source qotd; the replay and the
      // refused second answer call it never.
      expect(funnelAnswers.filter(([id]) => id === REPLAYER)).toEqual([
        [REPLAYER, "qotd"],
      ]);
      expect(
        await count(
          `SELECT count(*)::int AS n FROM public.practice_session_items WHERE user_id = $1`,
          [REPLAYER],
        ),
      ).toBe(1);
      const after = await getToday(REPLAYER);
      expect(after.body.state).toBe("answered");
    });

    it("A1: a raw canonical letter or another day's token is refused before grading", async () => {
      const { qotdDate } = await tokenFor(PROMPTED, "B");
      const res = await postAnswer(PROMPTED, {
        qotd_date: qotdDate,
        option_token: "B",
        idempotency_key: randomUUID(),
      });
      expect(res.status).toBe(400);
      expect(
        await count(
          `SELECT count(*)::int AS n FROM public.student_qotd_attempts WHERE student_id = $1`,
          [PROMPTED],
        ),
      ).toBe(0);
    });

    it("A1: before the 04:00 UTC cutover, the day is America/Chicago's, at midnight in summer (CDT) and winter (CST)", async () => {
      const day = async (iso: string) =>
        (
          await pg.query<{ d: string }>(
            `SELECT public.chicago_day($1::timestamptz)::text AS d`,
            [iso],
          )
        ).rows[0]?.d;
      expect(await day("2026-07-15T04:59:59Z")).toBe(SUMMER_DAY);
      expect(await day("2026-07-15T05:00:00Z")).toBe("2026-07-15");
      expect(await day("2026-01-15T05:59:59Z")).toBe(WINTER_DAY);
      expect(await day("2026-01-15T06:00:00Z")).toBe("2026-01-15");

      const answerAt = async (date: string, q: string, iso: string) =>
        (
          await pg.query<{ r: { status: string } }>(
            `SELECT public.qotd_student_answer($1, $1, $2::date, $3, $4::jsonb, 'B', true, $5, $6::timestamptz) AS r`,
            [
              STREAKER,
              date,
              q,
              JSON.stringify({
                question_stem: "s",
                question_options: [],
                question_correct_answer: "B",
                question_explanation: "e",
                question_domain: "Algebra",
                question_skill: "ALG.D01",
                question_difficulty: 2,
                question_section: "M",
                question_item_type: "mcq",
              }),
              randomUUID(),
              iso,
            ],
          )
        ).rows[0]?.r.status;
      // One second after Chicago midnight the day's question is no longer today's.
      expect(await answerAt(SUMMER_DAY, SUMMER_Q, "2026-07-15T05:00:01Z")).toBe(
        "not_today",
      );
      expect(await answerAt(SUMMER_DAY, SUMMER_Q, "2026-07-15T04:59:00Z")).toBe(
        "created",
      );
      expect(await answerAt(WINTER_DAY, WINTER_Q, "2026-01-15T06:00:01Z")).toBe(
        "not_today",
      );
      expect(await answerAt(WINTER_DAY, WINTER_Q, "2026-01-15T05:59:00Z")).toBe(
        "created",
      );
      // A question that is not the day's scheduled one is refused even on the right day.
      expect(await answerAt(SUMMER_DAY, WINTER_Q, "2026-07-14T18:00:00Z")).toBe(
        "not_today",
      );
    });

    // ── A4 ─────────────────────────────────────────────────────────────────
    it("A4: every source extends the streak; a missed day resets it; it ends today or yesterday", async () => {
      const S = "a7000000-0000-4000-8000-0000000000ff";
      await seedPerson(S, "student", "2008-01-01");
      // Presence: nothing yet.
      expect(await streakAt(S, "2026-02-10T18:00:00Z")).toEqual({
        current_streak: 0,
        today_done: false,
        broken: false,
      });
      await seedAnswer("practice", S, "2026-02-05T18:00:00Z");
      await seedAnswer("review", S, "2026-02-06T18:00:00Z");
      await seedAnswer("full_length", S, "2026-02-07T18:00:00Z");
      // 02-08 at 23:30 Chicago (CST, so 05:30Z on the 9th) is still the 8th. (February: March 8
      // 2026 is the DST switch.)
      await seedAnswer("practice", S, "2026-02-09T05:30:00Z");
      expect(await streakAt(S, "2026-02-08T20:00:00Z")).toEqual({
        current_streak: 4,
        today_done: true,
        broken: false,
      });
      // The next day, unanswered: the run still counts (ends yesterday), today not done.
      expect(await streakAt(S, "2026-02-09T20:00:00Z")).toEqual({
        current_streak: 4,
        today_done: false,
        broken: false,
      });
      // Two days later with nothing: broken.
      expect(await streakAt(S, "2026-02-10T20:00:00Z")).toEqual({
        current_streak: 0,
        today_done: false,
        broken: true,
      });
      // A new answer after the gap starts again at 1.
      await seedAnswer("review", S, "2026-02-10T21:00:00Z");
      expect(await streakAt(S, "2026-02-10T22:00:00Z")).toEqual({
        current_streak: 1,
        today_done: true,
        broken: false,
      });
    });

    // ── First-run activation (2026-10-13) P1: "This week" ticks the streak's own days ──────
    it("P1: active_days are the streak's day set, from every source, Chicago days, last seven only", async () => {
      const S = "a7000000-0000-4000-8000-0000000000fe";
      await seedPerson(S, "student", "2008-01-01");
      const { readActiveDays } =
        await import("../../server/services/activity-streak");
      // Presence of the empty case first.
      expect(await readActiveDays(S, new Date("2026-02-11T20:00:00Z"))).toEqual(
        [],
      );
      await seedAnswer("practice", S, "2026-02-05T18:00:00Z");
      await seedAnswer("review", S, "2026-02-06T18:00:00Z");
      await seedAnswer("full_length", S, "2026-02-07T18:00:00Z");
      // 23:30 Chicago on the 8th (05:30Z on the 9th) is the 8th, as the streak counts it.
      await seedAnswer("practice", S, "2026-02-09T05:30:00Z");
      expect(await readActiveDays(S, new Date("2026-02-11T20:00:00Z"))).toEqual(
        ["2026-02-05", "2026-02-06", "2026-02-07", "2026-02-08"],
      );
      // A day later the window (today and the six days before) no longer holds the 5th.
      expect(await readActiveDays(S, new Date("2026-02-12T20:00:00Z"))).toEqual(
        ["2026-02-06", "2026-02-07", "2026-02-08"],
      );
      // The same days the streak counts: a 4-day run ending the 8th.
      expect(await streakAt(S, "2026-02-08T20:00:00Z")).toEqual({
        current_streak: 4,
        today_done: true,
        broken: false,
      });
    });

    // ── QOTD day 04:00 UTC (Karl, 2026-10-27) ──────────────────────────────
    // The migration sets the cutover to the Chicago midnight after it is applied, so in this
    // database it is still ahead. Each case below moves it to a past Chicago midnight
    // (CUTOVER_SUMMER: 2026-08-01 00:00 CDT) and puts it back afterwards; the server's cached copy
    // is reset both times.
    const CUTOVER_SUMMER = "2026-08-01T05:00:00.000Z";
    async function withCutover(
      iso: string,
      body: () => Promise<void>,
    ): Promise<void> {
      const { resetQotdCutoverCacheForTests } =
        await import("../../server/services/qotd/qotd-service");
      const before = await pg.query<{ c: Date }>(
        `SELECT cutover_at AS c FROM public.qotd_day_boundary WHERE id`,
      );
      const original = before.rows[0]?.c;
      if (!original) throw new Error("no cutover row");
      await pg.query(
        `UPDATE public.qotd_day_boundary SET cutover_at = $1::timestamptz WHERE id`,
        [iso],
      );
      resetQotdCutoverCacheForTests();
      try {
        await body();
      } finally {
        await pg.query(
          `UPDATE public.qotd_day_boundary SET cutover_at = $1 WHERE id`,
          [original],
        );
        resetQotdCutoverCacheForTests();
      }
    }
    const qotdDayAt = async (iso: string) =>
      (
        await pg.query<{ d: string }>(
          `SELECT public.qotd_day($1::timestamptz)::text AS d`,
          [iso],
        )
      ).rows[0]?.d;

    it("D0: the cutover is the Chicago midnight after the migration ran, and the day is seamless across it", async () => {
      const r = await pg.query<{
        n: number;
        next_midnight: boolean;
        after_apply: boolean;
        last_old: string;
        first_new: string;
        chicago_at_cutover: string;
      }>(
        `SELECT count(*) OVER ()::int AS n,
                cutover_at = (((set_at AT TIME ZONE 'America/Chicago')::date + 1)::timestamp
                                AT TIME ZONE 'America/Chicago') AS next_midnight,
                cutover_at > set_at AS after_apply,
                public.qotd_day(cutover_at - interval '1 microsecond')::text AS last_old,
                public.qotd_day(cutover_at)::text AS first_new,
                (cutover_at AT TIME ZONE 'America/Chicago')::date::text AS chicago_at_cutover
           FROM public.qotd_day_boundary`,
      );
      const row = r.rows[0];
      // Presence: exactly one row, seeded by the migration.
      expect(row?.n).toBe(1);
      expect(row?.next_midnight).toBe(true);
      expect(row?.after_apply).toBe(true);
      // No label skipped or repeated: the last Chicago day is the day before the first new one.
      expect(row?.first_new).toBe(row?.chicago_at_cutover);
      const firstNew = new Date(`${row?.first_new}T00:00:00Z`);
      firstNew.setUTCDate(firstNew.getUTCDate() - 1);
      expect(row?.last_old).toBe(firstNew.toISOString().slice(0, 10));
      // Before the cutover, today is still the Chicago day (the database and the server agree).
      const { qotdToday, resetQotdCutoverCacheForTests } =
        await import("../../server/services/qotd/qotd-service");
      resetQotdCutoverCacheForTests();
      expect(await qotdToday(makePgSupabase(pg))).toBe(chicagoToday());
    });

    it("D1: the question flips at 04:00 UTC, summer and winter, in the database and the server alike", async () => {
      await withCutover(CUTOVER_SUMMER, async () => {
        // Before the cutover: the Chicago day, untouched.
        expect(await qotdDayAt("2026-07-15T04:59:59Z")).toBe(SUMMER_DAY);
        expect(await qotdDayAt("2026-08-01T04:59:59Z")).toBe("2026-07-31");
        // The cutover itself starts the first new day.
        expect(await qotdDayAt(CUTOVER_SUMMER)).toBe("2026-08-01");
        // From then on: 04:00 UTC, in summer (CDT) and in winter (CST) alike.
        expect(await qotdDayAt("2026-08-05T03:59:59Z")).toBe("2026-08-04");
        expect(await qotdDayAt("2026-08-05T04:00:00Z")).toBe("2026-08-05");
        expect(await qotdDayAt("2026-12-15T03:59:59Z")).toBe("2026-12-14");
        expect(await qotdDayAt("2026-12-15T04:00:00Z")).toBe("2026-12-15");
        // Today's question is the one for qotd_day(now()).
        const t = await pg.query<{ same: boolean }>(
          `SELECT public.qotd_today() = ((now() AT TIME ZONE 'UTC') - interval '4 hours')::date AS same`,
        );
        expect(t.rows[0]?.same).toBe(true);
        // The server reads the same switch from the database.
        const { loadQotdCutover, qotdToday } =
          await import("../../server/services/qotd/qotd-service");
        const client = makePgSupabase(pg);
        expect((await loadQotdCutover(client))?.toISOString()).toBe(
          CUTOVER_SUMMER,
        );
        expect(await qotdToday(client, new Date("2026-08-05T03:59:59Z"))).toBe(
          "2026-08-04",
        );
        expect(await qotdToday(client, new Date("2026-08-05T04:00:00Z"))).toBe(
          "2026-08-05",
        );
        expect(await qotdToday(client, new Date("2026-08-01T04:59:59Z"))).toBe(
          "2026-07-31",
        );
      });
    });

    it("D2: answers at 03:59 and 04:01 UTC land on the correct QOTD days", async () => {
      const S = "a7000000-0000-4000-8000-0000000000f1";
      await seedPerson(S, "student", "2008-01-01");
      for (const q of [FLIP_A_Q, FLIP_B_Q]) await seedQuestion(q);
      await pg.query(
        `INSERT INTO public.qotd_schedule (qotd_date, question_id) VALUES ($1, $2), ($3, $4)`,
        [FLIP_A_DAY, FLIP_A_Q, FLIP_B_DAY, FLIP_B_Q],
      );
      const answerAt = async (date: string, q: string, iso: string) =>
        (
          await pg.query<{ r: { status: string } }>(
            `SELECT public.qotd_student_answer($1, $1, $2::date, $3, $4::jsonb, 'B', true, $5, $6::timestamptz) AS r`,
            [
              S,
              date,
              q,
              JSON.stringify({
                question_stem: "s",
                question_options: [],
                question_correct_answer: "B",
                question_explanation: "e",
                question_domain: "Algebra",
                question_skill: "ALG.D01",
                question_difficulty: 2,
                question_section: "M",
                question_item_type: "mcq",
              }),
              randomUUID(),
              iso,
            ],
          )
        ).rows[0]?.r.status;
      await withCutover(CUTOVER_SUMMER, async () => {
        // 03:59 UTC on the 5th is still the 4th: the 5th's question is not open yet.
        expect(
          await answerAt(FLIP_B_DAY, FLIP_B_Q, "2026-08-05T03:59:00Z"),
        ).toBe("not_today");
        expect(
          await answerAt(FLIP_A_DAY, FLIP_A_Q, "2026-08-05T03:59:00Z"),
        ).toBe("created");
        // 04:01 UTC is the 5th: the 4th's question is closed, the 5th's is open.
        expect(
          await answerAt(FLIP_A_DAY, FLIP_A_Q, "2026-08-05T04:01:00Z"),
        ).toBe("not_today");
        expect(
          await answerAt(FLIP_B_DAY, FLIP_B_Q, "2026-08-05T04:01:00Z"),
        ).toBe("created");
        const days = await pg.query<{ d: string }>(
          `SELECT qotd_date::text AS d FROM public.student_qotd_attempts
            WHERE student_id = $1 ORDER BY qotd_date`,
          [S],
        );
        expect(days.rows.map((r) => r.d)).toEqual([FLIP_A_DAY, FLIP_B_DAY]);
        // Each answer counts for its own day: two days in a row.
        expect(await streakAt(S, "2026-08-05T12:00:00Z")).toEqual({
          current_streak: 2,
          today_done: true,
          broken: false,
        });
      });
    });

    it("D3: streak continuity across the cutover: no student loses a streak because of the switch", async () => {
      // An afternoon habit (18:00 UTC) is the same day under both rules.
      const AFTERNOON = "a7000000-0000-4000-8000-0000000000f2";
      // A late-night habit (04:30 UTC = 23:30 CDT): under the Chicago day it carried the day
      // before; under the 04:00 UTC day it carries its own date, so it skips 2026-08-01.
      const LATE = "a7000000-0000-4000-8000-0000000000f3";
      // The same late habit, but with a real gap before the switch: the switch is not a pardon.
      const LAPSED = "a7000000-0000-4000-8000-0000000000f4";
      for (const id of [AFTERNOON, LATE, LAPSED])
        await seedPerson(id, "student", "2008-01-01");
      for (const d of ["07-29", "07-30", "07-31", "08-01", "08-02"])
        await seedAnswer("practice", AFTERNOON, `2026-${d}T18:00:00Z`);
      for (const d of ["07-30", "07-31", "08-01", "08-02", "08-03"])
        await seedAnswer("practice", LATE, `2026-${d}T04:30:00Z`);
      for (const d of ["07-30", "08-02", "08-03"])
        await seedAnswer("practice", LAPSED, `2026-${d}T04:30:00Z`);
      const { readActiveDays } =
        await import("../../server/services/activity-streak");

      await withCutover(CUTOVER_SUMMER, async () => {
        expect(await streakAt(AFTERNOON, "2026-08-02T20:00:00Z")).toEqual({
          current_streak: 5,
          today_done: true,
          broken: false,
        });
        // LATE answered (Chicago) 07-29, 07-30, 07-31, then (04:00 UTC) 08-02, 08-03.
        // Presence first: the skipped label really is skipped in the day set.
        expect(
          await readActiveDays(LATE, new Date("2026-08-03T12:00:00Z")),
        ).toEqual([
          "2026-07-29",
          "2026-07-30",
          "2026-07-31",
          "2026-08-02",
          "2026-08-03",
        ]);
        // The run carries across: 07-29..08-03, with 08-01 bridged.
        expect(await streakAt(LATE, "2026-08-03T12:00:00Z")).toEqual({
          current_streak: 6,
          today_done: true,
          broken: false,
        });
        // On the first new day itself (08-01, before the night's answer), the run is intact and
        // today is not done: the bridge never answers today.
        expect(await streakAt(LATE, "2026-08-01T12:00:00Z")).toEqual({
          current_streak: 3,
          today_done: false,
          broken: false,
        });
        // A gap before the switch stays a gap.
        expect(await streakAt(LAPSED, "2026-08-03T12:00:00Z")).toEqual({
          current_streak: 2,
          today_done: true,
          broken: false,
        });
      });
    });

    // ── A5 ─────────────────────────────────────────────────────────────────
    it("A5: the prompt shows after the answer; 'Don't ask again' only from the 3rd ask; a grant writes consent with a version", async () => {
      // Two earlier asks on earlier days.
      await pg.query(
        `INSERT INTO public.student_qotd_email_prefs (student_id, ask_count, last_asked_on, updated_at)
         VALUES ($1, 2, ($2::date - 1), now())`,
        [PROMPTED, today],
      );
      const { token, qotdDate } = await tokenFor(PROMPTED, "B");
      const res = await postAnswer(PROMPTED, {
        qotd_date: qotdDate,
        option_token: token,
        idempotency_key: randomUUID(),
      });
      expect(res.status).toBe(201);
      expect(res.body.data.show_email_prompt).toBe(true);
      expect(res.body.data.show_dont_ask_again).toBe(true);
      // Owner ruling 2026-10-15 (#1233 item 2): the answer counts no ask; showing it does.
      expect(emitted).not.toContainEqual({
        name: "qotd_email_prompt_shown",
        payload: { ask_number: 3 },
      });
      expect((await getToday(PROMPTED)).body.show_email_prompt).toBe(true);
      expect((await shown(PROMPTED)).body.data).toEqual({ recorded: true });
      expect(emitted).toContainEqual({
        name: "qotd_email_prompt_shown",
        payload: { ask_number: 3 },
      });
      // Shown once today: the page reads "no prompt" for the rest of the day, and a second
      // report counts no extra ask.
      const again = await getToday(PROMPTED);
      expect(again.body.show_email_prompt).toBe(false);
      expect((await shown(PROMPTED)).body.data).toEqual({ recorded: false });
      expect(
        (
          await pg.query(
            `SELECT ask_count FROM public.student_qotd_email_prefs WHERE student_id = $1`,
            [PROMPTED],
          )
        ).rows[0]?.ask_count,
      ).toBe(3);

      const granted = await consent(PROMPTED, "grant");
      expect(granted.status).toBe(200);
      expect(granted.body.data).toEqual({
        consented: true,
        show_email_prompt: false,
      });
      const log = await pg.query(
        `SELECT granted, source, consent_version, purpose FROM public.marketing_consent_log WHERE profile_id = $1`,
        [PROMPTED],
      );
      expect(log.rows).toEqual([
        {
          granted: true,
          source: "qotd_prompt",
          consent_version: QOTD_EMAIL_CONSENT_VERSION,
          purpose: "qotd_daily_email",
        },
      ]);
      // A daily-question yes is not a marketing opt-in.
      expect(
        (
          await pg.query(
            `SELECT marketing_opt_in FROM public.profiles WHERE id = $1`,
            [PROMPTED],
          )
        ).rows[0]?.marketing_opt_in,
      ).toBe(false);
      expect((await getToday(PROMPTED)).body.show_email_prompt).toBe(false);
    });

    it("A5: the first ask has no 'Don't ask again', and 'never' before the 3rd ask is refused", async () => {
      // REPLAYER answered earlier today: its first ask happened then.
      const t = await getToday(REPLAYER);
      expect(t.body.show_email_prompt).toBe(true);
      expect(t.body.show_dont_ask_again).toBe(false);
      const never = await consent(REPLAYER, "never");
      expect(never.status).toBe(409);
      // "Not now" hides it for the rest of the day.
      expect((await consent(REPLAYER, "not_now")).status).toBe(200);
      expect((await getToday(REPLAYER)).body.show_email_prompt).toBe(false);
    });

    it("A5: 'never' is permanent once offered", async () => {
      await pg.query(
        `INSERT INTO public.student_qotd_email_prefs (student_id, ask_count, last_asked_on, updated_at)
         VALUES ($1, 3, ($2::date - 1), now())`,
        [NEVERER, today],
      );
      expect((await consent(NEVERER, "never")).status).toBe(200);
      const r = await pg.query<{ s: { never_ask: boolean } }>(
        `SELECT public.qotd_email_prompt_state($1, now() + interval '3 days') AS s`,
        [NEVERER],
      );
      expect(r.rows[0]?.s.never_ask).toBe(true);
      const { token, qotdDate } = await tokenFor(NEVERER, "B");
      const res = await postAnswer(NEVERER, {
        qotd_date: qotdDate,
        option_token: token,
        idempotency_key: randomUUID(),
      });
      expect(res.status).toBe(201);
      expect(res.body.data.show_email_prompt).toBe(false);
    });

    it("A5: never for an under-13 — no prompt, and a grant is refused", async () => {
      const state = await pg.query<{ s: { eligible: boolean } }>(
        `SELECT public.qotd_email_prompt_state($1) AS s`,
        [UNDER13],
      );
      expect(state.rows[0]?.s.eligible).toBe(false);
      const r = await pg.query<{ r: { ok: boolean; reason?: string } }>(
        `SELECT public.set_qotd_email_consent($1, 'grant', $2) AS r`,
        [UNDER13, QOTD_EMAIL_CONSENT_VERSION],
      );
      expect(r.rows[0]?.r).toEqual({ ok: false, reason: "ineligible" });
      expect(
        await count(
          `SELECT count(*)::int AS n FROM public.marketing_consent_log WHERE profile_id = $1`,
          [UNDER13],
        ),
      ).toBe(0);
    });

    it("A5: a grant without a version is refused", async () => {
      let message = "";
      try {
        await pg.query(
          `SELECT public.set_qotd_email_consent($1, 'grant', NULL)`,
          [MAILED],
        );
      } catch (error: unknown) {
        message = error instanceof Error ? error.message : String(error);
      }
      expect(message).toMatch(/version/);
    });

    it("guardians and unlinked under-13s are refused by the student gate", async () => {
      as(GUARDIAN, "guardian");
      expect((await request(await app()).get("/api/qotd/today")).status).toBe(
        403,
      );
      as(UNDER13, "student", true);
      expect((await request(await app()).get("/api/qotd/today")).status).toBe(
        403,
      );
      // Ruling 2026-10-15 (#1233 item 2): the "prompt shown" report is behind the same gate.
      expect(
        (await request(await app()).post("/api/qotd/email-prompt/shown"))
          .status,
      ).toBe(403);
      as(null);
      expect((await request(await app()).get("/api/qotd/today")).status).toBe(
        401,
      );
    });

    // ── A6 ─────────────────────────────────────────────────────────────────
    // Owner ruling on #1166 (2026-10-09) item 1: the reminder is the `qotd_daily` notification.
    describe("A6: the daily reminder is a notification (in-app always, email by preference)", () => {
      const sent: {
        idempotencyKey: string;
        to: string;
        subject: string;
        text: string;
        html: string;
        fromCategory: string;
        headers?: Record<string, string>;
      }[] = [];
      const fakeTransport = async (input: {
        idempotencyKey: string;
        to: string;
        subject: string;
        text: string;
        html: string;
        fromCategory: string;
        headers?: Record<string, string>;
      }) => {
        sent.push(input);
        return {
          ok: true as const,
          value: { providerMessageId: `re_${sent.length}` },
        };
      };
      async function run(nowIso: string) {
        const { runQotdEmailJob } =
          await import("../../server/services/qotd/qotd-email-job");
        const { dispatchQueuedMessages } =
          await import("../../server/lib/notifications/dispatch");
        return runQotdEmailJob({
          db: makePgSupabase(pg),
          dispatch: (options) =>
            dispatchQueuedMessages({ ...options, transport: fakeTransport }),
          now: new Date(nowIso),
          // The owner alerts are proved in tests/ci/qotd-resilience.pg.ci.test.ts.
          health: async () => undefined,
        });
      }
      async function grantAt(id: string, iso: string) {
        const r = await pg.query<{ r: { ok: boolean } }>(
          `SELECT public.set_qotd_email_consent($1, 'grant', $2, $3::timestamptz) AS r`,
          [id, QOTD_EMAIL_CONSENT_VERSION, iso],
        );
        expect(r.rows[0]?.r.ok).toBe(true);
      }
      /** The qotd_daily messages for a student on a Chicago day, by channel. */
      async function messages(
        id: string,
        day: string,
      ): Promise<{ channel: string; status: string }[]> {
        const r = await pg.query<{ channel: string; status: string }>(
          `SELECT m.channel, m.status
             FROM public.notification_events e
             JOIN public.notification_messages m ON m.event_id = e.event_id
            WHERE e.event_type = 'qotd_daily' AND e.subject_profile_id = $1
              AND e.payload->>'qotd_date' = $2
            ORDER BY m.channel`,
          [id, day],
        );
        return r.rows;
      }

      beforeAll(async () => {
        process.env.PUBLIC_SITE_URL = "https://lyceon.test";
        for (const id of [
          MAILED,
          MAILED_ANSWERED,
          MAILED_SUNSET,
          MAILED_UNSUB,
        ]) {
          await grantAt(id, "2026-07-01T12:00:00Z");
        }
        // Answered on the send day (summer), so no notification at all.
        await seedAnswer("practice", MAILED_ANSWERED, "2026-07-14T15:00:00Z");
        // Paused by the email send gate (owner ruling 2026-11-02 (3): the QOTD sunset is folded
        // into the gate), and nothing since wakes them: the state the backfill writes.
        await pg.query(
          `INSERT INTO public.email_gate_state (profile_id, state, reason, state_since, pause_episode)
           VALUES ($1, 'paused', 'qotd_sunset_backfill', '2026-07-01T00:00:00Z', 1)`,
          [MAILED_SUNSET],
        );
        await pg.query(`SELECT public.qotd_email_unsubscribe($1)`, [
          MAILED_UNSUB,
        ]);
        // An under-13 whose preference row is ON (written around the writer, which refuses it):
        // the rule must still never email them.
        await pg.query(
          `INSERT INTO public.notification_channel_preferences
             (profile_id, event_type, channel, enabled, updated_source)
           VALUES ($1, 'qotd_daily', 'email', true, 'backfill')`,
          [UNDER13],
        );
        await seedQuestion("SATM1Q90004");
        await pg.query(
          `INSERT INTO public.qotd_schedule (qotd_date, question_id) VALUES ('2026-07-15', 'SATM1Q90004')`,
        );
      });

      it("outside the 17:00 Chicago hour nothing is created or sent (16:59 CDT)", async () => {
        const summary = await run("2026-07-14T21:59:00Z");
        expect(summary.skipped).toBe("not_send_hour");
        expect(summary.emitted).toBe(0);
        expect(sent).toHaveLength(0);
        expect(await messages(MAILED, SUMMER_DAY)).toEqual([]);
      });

      it("at 17:00 CDT: the run emails the consented; a student the gate has paused gets no email", async () => {
        const summary = await run("2026-07-14T22:00:00Z");
        expect(summary.chicago_hour).toBe(17);
        expect(summary.emitted).toBeGreaterThanOrEqual(5);

        const to = sent.map((s) => s.to).sort();
        // PROMPTED said yes earlier in this file (A5) and has not answered on this day.
        expect(to).toEqual(
          [`${MAILED}@example.test`, `${PROMPTED}@example.test`].sort(),
        );
        const daily = sent.find((s) => s.to === `${MAILED}@example.test`);
        // Karl, 2026-10-14: "SAT Question of the Day" first; no streak yet, so the domain. The
        // preview is the real row's metadata plus the start of the stem, and it is the first text
        // in the HTML. Sent under "Lyceon Question of the Day".
        expect(daily?.subject).toBe(
          "SAT Question of the Day: one Algebra question",
        );
        expect(daily?.fromCategory).toBe("qotd");
        const preview = `Math · Algebra · Medium: ${STEM} Answer it today.`;
        expect(
          daily?.html.replace(/^[\s\S]*?<body[^>]*><div[^>]*>/, ""),
        ).toMatch(
          new RegExp(`^${preview.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`),
        );
        // Neither the subject nor the preview carries the explanation or an answer line.
        for (const part of [daily?.subject ?? "", preview]) {
          expect(part).not.toContain(EXPLANATION);
          expect(part).not.toMatch(/x = 3\b|\bB\)/);
        }
        expect(daily?.text).toContain(STEM);
        expect(daily?.text).toContain("https://lyceon.test/dashboard#qotd");
        // No choices and no answer in the email.
        expect(daily?.html).not.toContain(EXPLANATION);
        expect(daily?.text).not.toMatch(/\b(A|B|C|D)\)\s/);
        expect(daily?.headers?.["List-Unsubscribe"]).toMatch(
          /^<https:\/\/lyceon\.test\/api\/public\/qotd-email\/unsubscribe\?t=/,
        );
        expect(daily?.headers?.["List-Unsubscribe-Post"]).toBe(
          "List-Unsubscribe=One-Click",
        );
        // Sent by the notification dispatcher: Idempotency-Key is the message id.
        const messageIds = await pg.query<{ message_id: string }>(
          `SELECT m.message_id FROM public.notification_messages m
             JOIN public.notification_events e ON e.event_id = m.event_id
            WHERE e.event_type = 'qotd_daily' AND m.channel = 'email' AND m.recipient_profile_id = $1
              AND e.payload->>'qotd_date' = $2`,
          [MAILED, SUMMER_DAY],
        );
        expect(daily?.idempotencyKey).toBe(messageIds.rows[0]?.message_id);

        // The gate's pause: in-app only, and no QOTD pause email of its own any more.
        expect(summary.gate_paused).toBe(1);
        expect(await messages(MAILED_SUNSET, SUMMER_DAY)).toEqual([
          { channel: "in_app", status: "delivered" },
        ]);
        expect(sent.map((s) => s.subject)).not.toContain(
          "SAT Question of the Day is paused",
        );
        // Privacy: no address and no question text in any log line.
        for (const line of logs) {
          expect(line).not.toContain("@example.test");
          expect(line).not.toContain(STEM);
        }
        // The payload carries no question content.
        const payloads = await pg.query<{ payload: Record<string, unknown> }>(
          `SELECT payload FROM public.notification_events WHERE event_type = 'qotd_daily' AND subject_profile_id = $1`,
          [MAILED],
        );
        expect(Object.keys(payloads.rows[0]?.payload ?? {}).sort()).toEqual([
          "current_streak",
          "email_variant",
          "qotd_date",
        ]);
      });

      /**
       * @spec [owner ruling, Karl 2026-10-09, schedule audit Step 2 item 3(1); contract C6.7]
       * | @implemented [2026-10-09] The rule's own output (the 17:00 CDT run above): today's
       * event expires when its America/Chicago day ends — 2026-07-15 00:00 CDT = 05:00Z.
       */
      it("the rule's qotd_daily event expires at the end of its Chicago day", async () => {
        const r = await pg.query<{ expires_at: Date | null }>(
          `SELECT expires_at FROM public.notification_events
            WHERE event_type = 'qotd_daily' AND subject_profile_id = $1 AND payload->>'qotd_date' = $2`,
          [MAILED, SUMMER_DAY],
        );
        expect(r.rows).toHaveLength(1);
        expect(r.rows[0]?.expires_at?.toISOString()).toBe(
          "2026-07-15T05:00:00.000Z",
        );
      });

      it("in-app for a student who never consented, and for an under-13", async () => {
        expect(await messages(NEVERER, SUMMER_DAY)).toEqual([
          { channel: "in_app", status: "delivered" },
        ]);
        expect(await messages(UNDER13, SUMMER_DAY)).toEqual([
          { channel: "in_app", status: "delivered" },
        ]);
        // Answered today: nothing at all. Guardians: nothing.
        expect(await messages(MAILED_ANSWERED, SUMMER_DAY)).toEqual([]);
        expect(await messages(GUARDIAN, SUMMER_DAY)).toEqual([]);
      });

      it("email only with consent: the consented get it, the never-asked and the unsubscribed do not", async () => {
        expect(await messages(MAILED, SUMMER_DAY)).toEqual([
          { channel: "email", status: "sent" },
          { channel: "in_app", status: "delivered" },
        ]);
        expect(await messages(NEVERER, SUMMER_DAY)).toEqual([
          { channel: "in_app", status: "delivered" },
        ]);
        expect(await messages(MAILED_UNSUB, SUMMER_DAY)).toEqual([
          { channel: "in_app", status: "delivered" },
        ]);
      });

      it("never email for an under-13, even with the preference row on", async () => {
        // Presence first: the under-13's preference row really is on.
        expect(
          await count(
            `SELECT count(*)::int AS n FROM public.notification_channel_preferences
              WHERE profile_id = $1 AND enabled`,
            [UNDER13],
          ),
        ).toBe(1);
        expect(
          (await messages(UNDER13, SUMMER_DAY)).map((m) => m.channel),
        ).toEqual(["in_app"]);
        expect(sent.map((s) => s.to)).not.toContain(`${UNDER13}@example.test`);
      });

      it("one per student per day across both evening crons and a rerun: one event, one in-app, one email, one send", async () => {
        const before = sent.length;
        // The two daily UTC crons (22:00Z and 23:00Z) and a rerun inside the hour.
        const rerun = await run("2026-07-14T22:30:00Z");
        const late = await run("2026-07-14T23:00:00Z");
        expect(rerun.emitted).toBe(0);
        expect(late.skipped).toBe("not_send_hour");
        // And the rule itself racing with itself (two cron invocations at once).
        await Promise.all([
          pg.query(
            `SELECT public.qotd_daily_notify('2026-07-14T22:00:05Z'::timestamptz, 1000)`,
          ),
          pg.query(
            `SELECT public.qotd_daily_notify('2026-07-14T22:00:06Z'::timestamptz, 1000)`,
          ),
        ]);
        expect(sent.length).toBe(before);
        expect(
          await count(
            `SELECT count(*)::int AS n FROM public.notification_events
              WHERE event_type = 'qotd_daily' AND subject_profile_id = $1 AND payload->>'qotd_date' = $2`,
            [MAILED, SUMMER_DAY],
          ),
        ).toBe(1);
        expect(await messages(MAILED, SUMMER_DAY)).toHaveLength(2);
        expect(
          sent.filter((s) => s.to === `${MAILED}@example.test`),
        ).toHaveLength(1);
      });

      it("a student the gate has paused gets the in-app reminder but no email the next day either", async () => {
        const before = sent.length;
        await run("2026-07-15T22:00:00Z");
        const fresh = sent.slice(before).map((s) => s.to);
        expect(fresh).toContain(`${MAILED}@example.test`);
        expect(fresh).not.toContain(`${MAILED_SUNSET}@example.test`);
        expect(await messages(MAILED_SUNSET, "2026-07-15")).toEqual([
          { channel: "in_app", status: "delivered" },
        ]);
      });

      it("at 17:00 CST in winter it runs too (23:00Z), and the subject carries the streak", async () => {
        await seedAnswer("practice", MAILED, "2026-01-13T18:00:00Z");
        const before = sent.length;
        const summary = await run("2026-01-14T23:00:00Z");
        expect(summary.chicago_hour).toBe(17);
        const mine = sent
          .slice(before)
          .find((s) => s.to === `${MAILED}@example.test`);
        // A 1-day streak is under the 2-day threshold: the domain version (Karl, 2026-10-14).
        expect(mine?.subject).toBe(
          "SAT Question of the Day: one Algebra question",
        );
        // 22:00Z in January is 16:00 CST: not the hour.
        expect((await run("2026-01-15T22:00:00Z")).skipped).toBe(
          "not_send_hour",
        );
      });

      it("a daily email still queued after its day is never sent late; it fails at once", async () => {
        // The event as qotd_daily_notify writes it: expires_at = the end of its Chicago day
        // (owner ruling 2026-10-09, schedule audit Step 2 item 3(1); the rule's own expiry is
        // asserted from real rule output in tests/ci/notification-quiet-hours.pg.ci.test.ts).
        await pg.query(
          `SELECT public.emit_notification_event(
             public.notification_event_id('qotd_daily', $1::text || ':2026-07-16'),
             'qotd_daily', $1::uuid,
             jsonb_build_array(jsonb_build_object('profile_id', $1::uuid, 'channels', jsonb_build_array('in_app', 'email'))),
             jsonb_build_object('qotd_date', '2026-07-16', 'current_streak', 0, 'email_variant', 'daily'),
             ('2026-07-17'::timestamp AT TIME ZONE 'America/Chicago'))`,
          [MAILED],
        );
        const { dispatchQueuedMessages } =
          await import("../../server/lib/notifications/dispatch");
        const before = sent.length;
        // The next morning's backstop sweep: 14:00 UTC on the 17th = 09:00 CDT, the next
        // Chicago day, outside quiet hours — so only the expiry can stop it.
        await dispatchQueuedMessages({
          transport: fakeTransport,
          now: new Date("2026-07-17T14:00:00Z"),
        });
        expect(sent.length).toBe(before);
        expect(await messages(MAILED, "2026-07-16")).toEqual([
          { channel: "email", status: "failed" },
          { channel: "in_app", status: "delivered" },
        ]);
      });

      it("an email queued before the student unsubscribed is not sent; it fails at once", async () => {
        // MAILED_UNSUB turned the email off (beforeAll). An email row queued anyway (the 17:00
        // rule ran before the unsubscribe) must not go out.
        await pg.query(
          `SELECT public.emit_notification_event(
             public.notification_event_id('qotd_daily', $1::text || ':2026-07-16'),
             'qotd_daily', $1::uuid,
             jsonb_build_array(jsonb_build_object('profile_id', $1::uuid, 'channels', jsonb_build_array('in_app', 'email'))),
             jsonb_build_object('qotd_date', '2026-07-16', 'current_streak', 0, 'email_variant', 'daily'))`,
          [MAILED_UNSUB],
        );
        const { dispatchQueuedMessages } =
          await import("../../server/lib/notifications/dispatch");
        const before = sent.length;
        await dispatchQueuedMessages({
          transport: fakeTransport,
          now: new Date("2026-07-16T22:05:00Z"),
        });
        expect(sent.map((s) => s.to).slice(before)).not.toContain(
          `${MAILED_UNSUB}@example.test`,
        );
        expect(await messages(MAILED_UNSUB, "2026-07-16")).toEqual([
          { channel: "email", status: "failed" },
          { channel: "in_app", status: "delivered" },
        ]);
      });

      /**
       * @spec [owner ruling, Karl 2026-10-09, schedule audit Step 2 item 3(3); contract C6.2]
       * | @implemented [2026-10-09] The 17:00 run sends `qotd_daily` and nothing else: a queued
       * email of another type is left exactly as it was, for the daily sweep.
       */
      it("the 17:00 run sends qotd_daily only; a queued email of another type is untouched", async () => {
        await seedQuestion("SATM1Q90007");
        await pg.query(
          `INSERT INTO public.qotd_schedule (qotd_date, question_id) VALUES ('2026-07-20', 'SATM1Q90007')`,
        );
        // A guardian_linked email, queued through the real emitter and never dispatched.
        const linkId = "a7000000-0000-4000-8000-0000000000f1";
        await pg.query(
          `SELECT public.emit_notification_event(
             public.notification_event_id('guardian_linked', $2::text),
             'guardian_linked', $3::uuid,
             jsonb_build_array(jsonb_build_object('profile_id', $1::uuid, 'channels', jsonb_build_array('email'))),
             jsonb_build_object('link_id', $2::text, 'student_display_name', 'Sam'))`,
          [GUARDIAN, linkId, MAILED],
        );
        const queued = `SELECT m.status, m.attempts, m.last_error, m.not_before
                          FROM public.notification_messages m
                          JOIN public.notification_events e ON e.event_id = m.event_id
                         WHERE e.event_type = 'guardian_linked' AND m.recipient_profile_id = $1`;
        expect((await pg.query(queued, [GUARDIAN])).rows).toEqual([
          { status: "queued", attempts: 0, last_error: null, not_before: null },
        ]);
        const before = sent.length;

        const summary = await run("2026-07-20T22:00:00Z"); // 17:00 CDT
        expect(summary.chicago_hour).toBe(17);
        // PRESENCE FIRST: the run did dispatch.
        expect(summary.sent).toBeGreaterThan(0);
        expect(sent.length).toBeGreaterThan(before);

        expect(sent.slice(before).map((x) => x.to)).not.toContain(
          `${GUARDIAN}@example.test`,
        );
        expect((await pg.query(queued, [GUARDIAN])).rows).toEqual([
          { status: "queued", attempts: 0, last_error: null, not_before: null },
        ]);
      });

      it("the in-app reminder renders in the student's notification feed", async () => {
        const { renderInApp } =
          await import("../../server/lib/notifications/templates");
        const row = await pg.query<{ payload: unknown }>(
          `SELECT payload FROM public.notification_events
            WHERE event_type = 'qotd_daily' AND subject_profile_id = $1 AND payload->>'qotd_date' = $2`,
          [NEVERER, SUMMER_DAY],
        );
        const rendered = renderInApp("qotd_daily", row.rows[0]?.payload, {
          recipientIsSubject: true,
          siteUrl: "",
        });
        expect(rendered.ok && rendered.value.href).toBe("/dashboard#qotd");
      });
    });

    // ── Owner ruling (Karl, 2026-10-15, on #1233, item 2) ─────────────────────────────
    // Left before Done: the prompt shows ONCE on the next Home visit the same Chicago day.
    describe("ruling 2026-10-15: a student not asked after today's answer is asked once on the next visit that Chicago day", () => {
      /** The next America/Chicago midnight, as the database computes the day. */
      async function nextChicagoMidnight(): Promise<number> {
        const r = await pg.query<{ t: Date }>(
          `SELECT ((public.chicago_day(now()) + 1)::timestamp AT TIME ZONE 'America/Chicago') AS t`,
        );
        return new Date(r.rows[0]!.t).getTime();
      }
      async function answerToday(id: string): Promise<void> {
        const { token, qotdDate } = await tokenFor(id, "B");
        const res = await postAnswer(id, {
          qotd_date: qotdDate,
          option_token: token,
          idempotency_key: randomUUID(),
        });
        expect(res.status).toBe(201);
        // Presence first: the answer itself says the prompt may show (it is not shown yet).
        expect(res.body.data.show_email_prompt).toBe(true);
      }
      async function todayAt(id: string, at: () => Date) {
        as(id);
        const res = await request(await appAt(at)).get("/api/qotd/today");
        expect(res.status).toBe(200);
        return homeQotdTodayResponseSchema.parse(res.body.data);
      }
      async function asks(id: string): Promise<number> {
        return count(
          `SELECT COALESCE(max(ask_count), 0)::int AS n FROM public.student_qotd_email_prefs WHERE student_id = $1`,
          [id],
        );
      }

      it("23:59 Chicago, the same day: shown once, then never again that day", async () => {
        const S = "a7000000-0000-4000-8000-0000000000e1";
        await seedPerson(S, "student", "2008-01-01");
        await answerToday(S); // and left before Done: nothing reported
        expect(await asks(S)).toBe(0);
        const late = new Date((await nextChicagoMidnight()) - 60_000);
        const at = () => late;
        // The next Home visit, 23:59 the same Chicago day: the server says show.
        const visit = await todayAt(S, at);
        expect(visit.state).toBe("answered");
        expect(visit.show_email_prompt).toBe(true);
        expect((await shown(S, at)).body.data).toEqual({ recorded: true });
        expect(await asks(S)).toBe(1);
        // Not twice that day: the next visit and a repeated report both say no.
        expect((await todayAt(S, at)).show_email_prompt).toBe(false);
        expect((await shown(S, at)).body.data).toEqual({ recorded: false });
        expect(await asks(S)).toBe(1);
      });

      it("00:01 Chicago, the next day: a missed day is never asked about", async () => {
        const S = "a7000000-0000-4000-8000-0000000000e2";
        await seedPerson(S, "student", "2008-01-01");
        await answerToday(S);
        const early = new Date((await nextChicagoMidnight()) + 60_000);
        const at = () => early;
        expect((await todayAt(S, at)).show_email_prompt).toBe(false);
        expect((await shown(S, at)).body.data).toEqual({ recorded: false });
        expect(await asks(S)).toBe(0);
      });

      it("already asked after Done: the next visit that day does not ask again", async () => {
        const S = "a7000000-0000-4000-8000-0000000000e3";
        await seedPerson(S, "student", "2008-01-01");
        await answerToday(S);
        // Done pressed: the prompt opened and was reported.
        expect((await shown(S)).body.data).toEqual({ recorded: true });
        const late = new Date((await nextChicagoMidnight()) - 60_000);
        expect((await todayAt(S, () => late)).show_email_prompt).toBe(false);
        expect(await asks(S)).toBe(1);
      });

      it("never for a consented student, nor after 'Don't ask again'", async () => {
        const C = "a7000000-0000-4000-8000-0000000000e4";
        await seedPerson(C, "student", "2008-01-01");
        await answerToday(C);
        expect((await shown(C)).body.data).toEqual({ recorded: true });
        expect((await consent(C, "grant")).status).toBe(200);
        const late = new Date((await nextChicagoMidnight()) - 60_000);
        expect((await todayAt(C, () => late)).show_email_prompt).toBe(false);

        const N = "a7000000-0000-4000-8000-0000000000e5";
        await seedPerson(N, "student", "2008-01-01");
        await pg.query(
          `INSERT INTO public.student_qotd_email_prefs (student_id, ask_count, last_asked_on, never_ask, updated_at)
           VALUES ($1, 3, ($2::date - 1), true, now())`,
          [N, today],
        );
        const { token, qotdDate } = await tokenFor(N, "B");
        expect(
          (
            await postAnswer(N, {
              qotd_date: qotdDate,
              option_token: token,
              idempotency_key: randomUUID(),
            })
          ).body.data.show_email_prompt,
        ).toBe(false);
        expect((await todayAt(N, () => late)).show_email_prompt).toBe(false);
        expect((await shown(N, () => late)).body.data).toEqual({
          recorded: false,
        });
        expect(await asks(N)).toBe(3);
      });

      it("never for an under-13, even with today's question answered", async () => {
        const U = "a7000000-0000-4000-8000-0000000000e6";
        const twelve = new Date();
        twelve.setUTCFullYear(twelve.getUTCFullYear() - 12);
        await seedPerson(U, "student", twelve.toISOString().slice(0, 10));
        const { answerHomeQotd, getHomeQotdToday, recordQotdEmailPromptShown } =
          await import("../../server/services/qotd/home-qotd-service");
        // The student gate refuses an unlinked under-13 at the route, so the rule is proven on
        // the service the route calls, with today's question answered through it.
        const before = await getHomeQotdToday({ id: U, actorId: U });
        if (before.state !== "unanswered") throw new Error(before.state);
        const answered = await answerHomeQotd(
          { id: U, actorId: U },
          {
            qotd_date: before.qotd_date,
            option_token: before.question.options[1]!.id,
            idempotency_key: randomUUID(),
          },
          undefined,
        );
        expect(answered.ok).toBe(true);
        const late = new Date((await nextChicagoMidnight()) - 60_000);
        expect(
          (await getHomeQotdToday({ id: U, actorId: U }, late))
            .show_email_prompt,
        ).toBe(false);
        expect(await recordQotdEmailPromptShown(U, late)).toEqual({
          recorded: false,
          askNumber: null,
        });
        expect(await asks(U)).toBe(0);
      });
    });

    // ── A7 ─────────────────────────────────────────────────────────────────
    /** The ONE preference, as the Settings toggle reads it. */
    async function preference(id: string) {
      as(id);
      const res = await request(await app()).get("/api/qotd/email-preference");
      expect(res.status).toBe(200);
      return res.body.data as {
        eligible: boolean;
        enabled: boolean;
        paused: boolean;
      };
    }

    it("A7: unsubscribe needs no sign-in; GET only shows the button; a tampered link is refused", async () => {
      const { qotdEmailLinkToken } =
        await import("../../server/services/qotd/qotd-email-links");
      const token = qotdEmailLinkToken("unsubscribe", MAILED);
      as(null);
      const page = await request(await app()).get(
        `/api/public/qotd-email/unsubscribe?t=${encodeURIComponent(token)}`,
      );
      expect(page.status).toBe(200);
      expect(page.text).toContain('<form method="post"');
      // The GET changed nothing.
      expect((await preference(MAILED)).enabled).toBe(true);

      as(null);
      const tampered = `${token.slice(0, -2)}xx`;
      const bad = await request(await app()).post(
        `/api/public/qotd-email/unsubscribe?t=${encodeURIComponent(tampered)}`,
      );
      expect(bad.status).toBe(400);
      const wrongAction = await request(await app()).post(
        `/api/public/qotd-email/unsubscribe?t=${encodeURIComponent(qotdEmailLinkToken("resume", MAILED))}`,
      );
      expect(wrongAction.status).toBe(400);
      expect((await preference(MAILED)).enabled).toBe(true);

      as(null);
      const ok = await request(await app()).post(
        `/api/public/qotd-email/unsubscribe?t=${encodeURIComponent(token)}`,
      );
      expect(ok.status).toBe(200);
      expect((await preference(MAILED)).enabled).toBe(false);
      // Unsubscribing also stops the prompt (ruling 4).
      const prompt = await pg.query<{ s: { never_ask: boolean } }>(
        `SELECT public.qotd_email_prompt_state($1) AS s`,
        [MAILED],
      );
      expect(prompt.rows[0]?.s.never_ask).toBe(true);
      const withdrawal = await pg.query(
        `SELECT granted, source, purpose FROM public.marketing_consent_log
          WHERE profile_id = $1 ORDER BY captured_at DESC LIMIT 1`,
        [MAILED],
      );
      expect(withdrawal.rows[0]).toEqual({
        granted: false,
        source: "email_unsubscribe",
        purpose: "qotd_daily_email",
      });
    });

    it("A7: the Settings toggle, the pop-up and the unsubscribe link change the same preference", async () => {
      const { qotdEmailLinkToken } =
        await import("../../server/services/qotd/qotd-email-links");
      expect(await preference(TOGGLER)).toEqual({
        eligible: true,
        enabled: false,
        paused: false,
      });
      // Pop-up "Yes" → Settings shows it on.
      await pg.query(
        `INSERT INTO public.student_qotd_email_prefs (student_id, ask_count, last_asked_on, updated_at)
         VALUES ($1, 1, ($2::date - 1), now())`,
        [TOGGLER, today],
      );
      expect((await consent(TOGGLER, "grant")).status).toBe(200);
      expect((await preference(TOGGLER)).enabled).toBe(true);
      // Unsubscribe link → Settings shows it off.
      as(null);
      expect(
        (
          await request(await app()).post(
            `/api/public/qotd-email/unsubscribe?t=${encodeURIComponent(qotdEmailLinkToken("unsubscribe", TOGGLER))}`,
          )
        ).status,
      ).toBe(200);
      expect((await preference(TOGGLER)).enabled).toBe(false);
      // Settings on → the prompt's state reads it as consented, and the rule emails.
      as(TOGGLER);
      const on = await request(await app())
        .put("/api/qotd/email-preference")
        .send({ enabled: true, consent_version: QOTD_EMAIL_CONSENT_VERSION });
      expect(on.status).toBe(200);
      expect(on.body.data.enabled).toBe(true);
      const state = await pg.query<{ s: { consented: boolean } }>(
        `SELECT public.qotd_email_prompt_state($1) AS s`,
        [TOGGLER],
      );
      expect(state.rows[0]?.s.consented).toBe(true);
      // Settings off → off everywhere, logged as a withdrawal.
      const off = await request(await app())
        .put("/api/qotd/email-preference")
        .send({ enabled: false });
      expect(off.status).toBe(200);
      expect((await preference(TOGGLER)).enabled).toBe(false);
      const log = await pg.query<{ granted: boolean; source: string }>(
        `SELECT granted, source FROM public.marketing_consent_log
          WHERE profile_id = $1 AND purpose = 'qotd_daily_email' ORDER BY captured_at, id`,
        [TOGGLER],
      );
      expect(log.rows.map((r) => `${r.granted}:${r.source}`)).toEqual([
        "true:qotd_prompt",
        "false:email_unsubscribe",
        "true:settings",
        "false:settings",
      ]);
      // Turning it on without the consent version is refused at the boundary.
      expect(
        (
          await request(await app())
            .put("/api/qotd/email-preference")
            .send({ enabled: true })
        ).status,
      ).toBe(400);
      // An under-13 cannot turn it on.
      as(UNDER13);
      const kid = await request(await app())
        .put("/api/qotd/email-preference")
        .send({ enabled: true, consent_version: QOTD_EMAIL_CONSENT_VERSION });
      expect(kid.status).toBe(403);
    });

    it("A7: one writer — only set_qotd_daily_email writes the preference", async () => {
      // The catalog: every function body that writes the table.
      const writers = await pg.query<{ proname: string }>(
        `SELECT p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
          WHERE n.nspname = 'public'
            AND p.prosrc ~* '(insert\\s+into|update)\\s+public\\.notification_channel_preferences'
          ORDER BY 1`,
      );
      // One writer PER SWITCH (contract C2A.2 as amended 2026-10-13): the guardian's daily
      // summary email has its own, `set_guardian_daily_digest_email`, which never names
      // qotd_daily (asserted in tests/ci/guardian-accountability.pg.ci.test.ts T3).
      expect(writers.rows.map((r) => r.proname)).toEqual([
        "set_guardian_daily_digest_email",
        "set_qotd_daily_email",
      ]);
      // And the callers: the prompt's grant, the unsubscribe and the resume all go through it.
      for (const fn of [
        "set_qotd_email_consent",
        "qotd_email_unsubscribe",
        "qotd_email_resume",
      ]) {
        const body = await pg.query<{ prosrc: string }>(
          `SELECT prosrc FROM pg_proc WHERE proname = $1`,
          [fn],
        );
        expect(body.rows[0]?.prosrc).toContain("public.set_qotd_daily_email(");
      }
    });

    /**
     * The test dates A8 and A8b use, DERIVED from the database's own today (2026-12-08 fix: they
     * pinned "2026-12-05" and failed the day it passed). `study_profile_today()` is the day the
     * effective-date trigger and the morning roll use (Chicago), and the write's boundary check
     * reads the same day; offsets of a month keep every date clear of a midnight between the two.
     */
    async function datesFromDbToday(): Promise<{
      today: string;
      sooner: string;
      later: string;
      passed: string;
    }> {
      const { addDaysToLocalDate } =
        await import("../../packages/shared/src/calendar/time");
      const r = await pg.query<{ today: string }>(
        `SELECT public.study_profile_today()::text AS today`,
      );
      const today = r.rows[0]?.today;
      if (today === undefined)
        throw new Error("study_profile_today() returned no row");
      return {
        today,
        sooner: addDaysToLocalDate(today, 30),
        later: addDaysToLocalDate(today, 120),
        passed: addDaysToLocalDate(today, -30),
      };
    }

    // ── A8 ─────────────────────────────────────────────────────────────────
    it("A8: several dates stored through the one write; the effective date is the closest future one; setup stays outstanding", async () => {
      const { upsertStudyProfile, readStudyProfile } =
        await import("../../server/services/calendar/profile-service");
      const { completedStudyProfile } =
        await import("../../packages/shared/src/calendar/profile");
      const { sooner, later, passed } = await datesFromDbToday();
      const written = await upsertStudyProfile(DATES, {
        target_exam_dates: [later, sooner],
        idempotency_key: randomUUID(),
      });
      expect(written.ok).toBe(true);
      const profile = await readStudyProfile(DATES);
      expect(profile?.target_exam_dates).toEqual([sooner, later]);
      expect(profile?.target_exam_date).toBe(sooner);
      expect(profile?.setup_completed_at).toBeNull();
      expect(profile?.study_days_mask).toBeNull();
      expect(completedStudyProfile(profile ?? null)).toBeNull();

      // A past date is refused at the boundary.
      const past = await upsertStudyProfile(DATES, {
        target_exam_dates: ["2020-01-01"],
        idempotency_key: randomUUID(),
      });
      expect(past.ok).toBe(false);

      // When the sooner date passes, the roll hands over to the next one. The row is put in the
      // state an hour after a date passes — the cached effective date still the passed one —
      // with the trigger off (replica), because that state only ever arises from time passing.
      await pg.query(`SET session_replication_role = replica`);
      try {
        await pg.query(
          `UPDATE public.student_study_profile
              SET target_exam_dates = ARRAY[$3::date, $2::date],
                  target_exam_date = $3::date
            WHERE student_id = $1`,
          [DATES, later, passed],
        );
      } finally {
        await pg.query(`SET session_replication_role = origin`);
      }
      const moved = await pg.query<{ n: number }>(
        `SELECT public.study_profile_roll_exam_dates() AS n`,
      );
      expect(Number(moved.rows[0]?.n)).toBeGreaterThanOrEqual(1);
      const rolled = await readStudyProfile(DATES);
      expect(rolled?.target_exam_date).toBe(later);
      expect(rolled?.target_exam_dates).toEqual([passed, later]);

      // A setup write (with the schedule) completes setup and keeps the dates.
      const setup = await upsertStudyProfile(DATES, {
        study_days_mask: 62,
        daily_minutes: 30,
        idempotency_key: randomUUID(),
      });
      expect(setup.ok).toBe(true);
      const done = await readStudyProfile(DATES);
      expect(done?.setup_completed_at).not.toBeNull();
      expect(done?.target_exam_dates).toEqual([passed, later]);

      // A write without the schedule cannot complete setup. A target score alone is a goal
      // write since ruling 1 (Karl, 2026-10-13: the score is saved from onboarding and Settings
      // before the calendar): it is accepted, and setup stays outstanding.
      const scoreOnly = await upsertStudyProfile(UNDER13, {
        target_score: 1400,
        idempotency_key: randomUUID(),
      });
      expect(scoreOnly.ok).toBe(true);
      const afterScore = await readStudyProfile(UNDER13);
      expect(afterScore?.target_score).toBe(1400);
      expect(afterScore?.setup_completed_at ?? null).toBeNull();
    });

    // ── A8b ────────────────────────────────────────────────────────────────
    // Owner brief 2026-10-11 §1: the calendar's own forms now use the one SAT-date picker and
    // send `target_exam_dates` (SCL-223 as amended), in the SAME body as the schedule. These are
    // the bodies the setup popup and the schedule sheet build, through the real service.
    it("A8b: the calendar's setup and schedule bodies carry the date list with the schedule", async () => {
      const { upsertStudyProfile, readStudyProfile } =
        await import("../../server/services/calendar/profile-service");
      const { sooner, later } = await datesFromDbToday();
      const schedule = {
        study_days_mask: 62,
        daily_minutes: 30,
        full_length_weekday: null,
        full_length_interval_weeks: null,
        timezone: "America/Chicago",
      };

      // The setup popup: dates and schedule in one body complete setup and keep every date.
      const setup = await upsertStudyProfile(CAL_SETUP, {
        ...schedule,
        target_exam_dates: [later, sooner],
        target_score: 1400,
        idempotency_key: randomUUID(),
      });
      expect(setup.ok).toBe(true);
      const afterSetup = await readStudyProfile(CAL_SETUP);
      expect(afterSetup?.setup_completed_at).not.toBeNull();
      expect(afterSetup?.target_exam_dates).toEqual([sooner, later]);
      expect(afterSetup?.target_exam_date).toBe(sooner);

      // The schedule sheet: the list replaces the future dates, and the effective date follows.
      const edit = await upsertStudyProfile(CAL_SETUP, {
        ...schedule,
        target_exam_dates: [later],
        idempotency_key: randomUUID(),
      });
      expect(edit.ok).toBe(true);
      const afterEdit = await readStudyProfile(CAL_SETUP);
      expect(afterEdit?.target_exam_dates).toEqual([later]);
      expect(afterEdit?.target_exam_date).toBe(later);

      // "Not sure yet" from the sheet: no dates, no effective date, setup still complete.
      const unsure = await upsertStudyProfile(CAL_SETUP, {
        ...schedule,
        target_exam_dates: [],
        idempotency_key: randomUUID(),
      });
      expect(unsure.ok).toBe(true);
      const afterUnsure = await readStudyProfile(CAL_SETUP);
      expect(afterUnsure?.target_exam_dates).toEqual([]);
      expect(afterUnsure?.target_exam_date).toBeNull();
      expect(afterUnsure?.setup_completed_at).not.toBeNull();
    });

    // ── A9 ─────────────────────────────────────────────────────────────────
    it("A9: deleting the account removes attempts, notifications, the preference, prompt state and test dates", async () => {
      const { token, qotdDate } = await tokenFor(DELETED, "B");
      expect(
        (
          await postAnswer(DELETED, {
            qotd_date: qotdDate,
            option_token: token,
            idempotency_key: randomUUID(),
          })
        ).status,
      ).toBe(201);
      await pg.query(`SELECT public.set_qotd_email_consent($1, 'grant', $2)`, [
        DELETED,
        QOTD_EMAIL_CONSENT_VERSION,
      ]);
      await pg.query(
        `SELECT public.emit_notification_event(
           public.notification_event_id('qotd_daily', $1::text || ':2026-07-01'),
           'qotd_daily', $1::uuid,
           jsonb_build_array(jsonb_build_object('profile_id', $1::uuid, 'channels', jsonb_build_array('in_app', 'email'))),
           jsonb_build_object('qotd_date', '2026-07-01', 'current_streak', 0, 'email_variant', 'daily'))`,
        [DELETED],
      );
      await pg.query(
        `INSERT INTO public.student_study_profile (student_id, timezone, target_exam_dates)
         VALUES ($1, 'America/Chicago', ARRAY['2027-03-06'::date])`,
        [DELETED],
      );
      const tables: [string, string, number][] = [
        ["student_qotd_attempts", "student_id", 1],
        ["student_qotd_email_prefs", "student_id", 1],
        ["notification_channel_preferences", "profile_id", 1],
        ["notification_events", "subject_profile_id", 1],
        ["notification_messages", "recipient_profile_id", 2],
        ["student_study_profile", "student_id", 1],
      ];
      // Presence before absence.
      for (const [t, col, n] of tables) {
        expect(
          await count(
            `SELECT count(*)::int AS n FROM public.${t} WHERE ${col} = $1`,
            [DELETED],
          ),
        ).toBeGreaterThanOrEqual(n);
      }
      await pg.query(`DELETE FROM public.profiles WHERE id = $1`, [DELETED]);
      for (const [t, col] of tables) {
        expect(
          await count(
            `SELECT count(*)::int AS n FROM public.${t} WHERE ${col} = $1`,
            [DELETED],
          ),
        ).toBe(0);
      }
    });
  },
);

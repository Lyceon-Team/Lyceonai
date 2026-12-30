/**
 * Notifications contract — the shapes the database, the dispatcher, the feed API, the
 * webhook receiver and the client all agree on.
 *
 * @spec [contracts/notifications.contract.md §1, §2.3, §3, §4, §7.4, §8.1, §9.4;
 *        lyceon-coding-standards §7.2 (schema first, types inferred)] | @implemented [2026-09-03]
 *
 * plain English: Zod first, types inferred. Every boundary that carries a notification —
 * a DB row read through the service client, a request body, a webhook payload — is parsed
 * against a schema here before business logic touches it. The event-type and channel
 * literals mirror the CHECK constraints in 20260903000000_notifications_rebuild.sql; a
 * change to one without the other is caught by the PG suite, not by review.
 */
import { z } from "zod";

// ── Event types, channels, statuses (mirror the SQL CHECKs) ─────────────────

/**
 * Launch scope was one event type (owner rulings R7/R8, 2026-09-03); `guardian_unlinked`
 * joined on 2026-09-15 (Doc 01 §36.3 — the party who did not revoke is told). The consent
 * request, the deletion-scheduled email and the guardian INVITE are direct sends, not events —
 * see server/lib/notifications/direct-sends.ts.
 *
 * `full_length_week` and `full_length_tomorrow` joined on 2026-09-27 (Brief 14 Step 5; Doc 05F
 * §8.1). TWO TYPES, NOT ONE WITH A KIND IN THE PAYLOAD — the owner's ruling of 2026-09-26, and
 * not a stylistic one: `notification_event_id(event_type, source_id)` hashes the TYPE, so two
 * types are what let one exam block carry two independently-idempotent notifications. A single
 * type with `{"kind": ...}` in its payload would derive one id per block and the second notice
 * would be swallowed by the ON CONFLICT that makes the first a safe replay.
 *
 * `exam_score_report_requested` and `renewal_decision_requested` joined on 2026-09-30 (SCL-191;
 * post-exam score report and renewal decision). Two types for the same reason, and one more
 * besides: they ask two different questions of two different people. The score prompt goes to
 * the student, who has the score; the renewal decision goes to the payer, who is being charged
 * (Doc 01 §36.4). On a self-paid subscription those are one person and only the first is sent.
 *
 * `qotd_daily` joined on 2026-10-09 (owner ruling on #1166, item 1: the daily-question reminder
 * is a notification, not a separate flow). One event per student per America/Chicago day, source
 * id `<student>:<day>`; in-app always, email only when the student's
 * `notification_channel_preferences` row for it is on (see qotdDailyPayloadSchema).
 *
 * The four accountability types joined on 2026-10-13 (owner brief "Guardian accountability
 * loop"; 20261101000000): `study_plan_changed` (a student's plan reduction, recorded by the
 * calendar writer; guardians in-app), `missed_plan_alert` and `back_on_track` (the missed-day
 * rule; student in-app + email 13+, guardians in-app) and `guardian_daily_digest` (one email per
 * guardian per Chicago day). Channel-agnostic: each emitter names its channels.
 *
 * `review_ask` joined on 2026-10-20 (owner brief "Review ask"; 20261107000000): the one
 * follow-up review email, email only, once per person ever (source id = the profile id), to
 * students and guardians aged 18+ (see reviewAskPayloadSchema).
 *
 * `lifecycle_reminder_due` joined on 2026-10-21 (owner brief "Lifecycle emails: reminder timing
 * fix"; 20261109000000; SCL-239): the record that the founding reminder was handed to Resend
 * (`lyceon.reminder_due`), once per student, ever. Emitted with NO recipients, so it has no
 * notification_messages row and the dispatcher never renders or sends it.
 *
 * `lifecycle_diagnostic_unfinished`, `lifecycle_pro_no_plan` and `lifecycle_practising_free`
 * joined on 2026-10-21 (same brief, PR 2; 20261111000000; SCL-240): the behaviour triggers'
 * records, likewise without recipients. Their payload is `{ state: "pending" | "sent" |
 * "resolved", sent_at?, resolved_at? }`; Resend sends the emails.
 *
 * `program_joined` joined on 2026-12-30 (SCL-292, Program_View_Plan.md P2-4; 20261230000000): a
 * linked parent is told that their student joined a program, once per seat.
 * `program_seat_student` and `program_seat_parent` (P2-6, same day): a place is ending in 14, 7 or
 * 2 days, or has ended. Two types because their email categories differ.
 */
export const NOTIFICATION_EVENT_TYPES = [
  "guardian_linked",
  "guardian_unlinked",
  "full_length_week",
  "full_length_tomorrow",
  "exam_score_report_requested",
  "renewal_decision_requested",
  "qotd_daily",
  "study_plan_changed",
  "missed_plan_alert",
  "back_on_track",
  "guardian_daily_digest",
  "review_ask",
  "lifecycle_reminder_due",
  "lifecycle_diagnostic_unfinished",
  "lifecycle_pro_no_plan",
  "lifecycle_practising_free",
  "sat_week_before",
  "sat_day_after",
  "sat_scores_released",
  "email_gate_paused_notice",
  "email_gate_guardian_paused",
  "program_joined",
  "program_seat_student",
  "program_seat_parent",
] as const;
export const notificationEventTypeSchema = z.enum(NOTIFICATION_EVENT_TYPES);
export type NotificationEventType = z.infer<typeof notificationEventTypeSchema>;

export const NOTIFICATION_CHANNELS = ["in_app", "email"] as const;
export const notificationChannelSchema = z.enum(NOTIFICATION_CHANNELS);
export type NotificationChannel = z.infer<typeof notificationChannelSchema>;

export const NOTIFICATION_STATUSES = [
  "queued",
  "sent",
  "delivered",
  "bounced",
  "complained",
  "failed",
] as const;
export const notificationStatusSchema = z.enum(NOTIFICATION_STATUSES);
export type NotificationStatus = z.infer<typeof notificationStatusSchema>;

/**
 * Contract §4: a failed email send stays `queued` with `attempts` incremented until this
 * many attempts have failed, then becomes `failed`. Passed to
 * `record_notification_send_attempt` by the dispatcher so the cap has one definition.
 */
export const NOTIFICATION_EMAIL_MAX_ATTEMPTS = 5;

// ── Quiet hours (owner ruling, Karl 2026-10-09, schedule audit Step 2 item 2) ──

/**
 * @spec [owner ruling, Karl 2026-10-09, schedule audit Step 2 item 2: "no student- or
 *        guardian-facing email between 21:00 and 08:00 America/Chicago; an email due in that
 *        window is deferred to the next 08:00 America/Chicago, never dropped; exempt only
 *        user-triggered emails"; contracts/notifications.contract.md §6.6] | @implemented [2026-10-09]
 *
 * plain English: the window is `[21:00, 08:00)` Chicago wall-clock time, so 20:59 sends, 21:00
 * defers and 08:00 sends. The zone is resolved by `Intl` (the IANA database), so it is exact on
 * both sides of DST. One window for every recipient, wherever they live: the ruling names
 * America/Chicago, not the recipient's zone.
 */
export const EMAIL_QUIET_HOURS_TIME_ZONE = "America/Chicago";
export const EMAIL_QUIET_HOURS_START_HOUR = 21;
export const EMAIL_QUIET_HOURS_END_HOUR = 8;

/**
 * Who an email is for, which decides whether quiet hours apply (transport.ts):
 *   student_or_guardian  every notification-dispatched email and the deletion-completed notice
 *                        — subject to quiet hours;
 *   user_triggered       sent inside the request of the person who asked for it (the guardian
 *                        invite a student sends; the deletion-scheduled email with its recovery
 *                        link) — exempt;
 *   ops                  the owner's ops alerts — not student- or guardian-facing, exempt.
 * Every send names one; a send that names none is treated as student_or_guardian (fail closed).
 */
export const EMAIL_AUDIENCES = [
  "student_or_guardian",
  "user_triggered",
  "ops",
] as const;
export const emailAudienceSchema = z.enum(EMAIL_AUDIENCES);
export type EmailAudience = z.infer<typeof emailAudienceSchema>;

// ── Payloads (contract §8.1 — identifiers and rendering parameters only) ────

export const guardianLinkedPayloadSchema = z
  .object({
    link_id: z.string().uuid(),
    student_display_name: z.string(),
  })
  .strict();
export type GuardianLinkedPayload = z.infer<typeof guardianLinkedPayloadSchema>;

/**
 * @spec [contracts/notifications.contract.md §8.1; Doc-01_V8 §36.3, §38.1] | @implemented [2026-09-15]
 * Identity only: the link id and the two display names. `revocation_reason` is NEVER a
 * payload key — `.strict()` makes a payload carrying it fail to render rather than leak.
 */
export const guardianUnlinkedPayloadSchema = z
  .object({
    link_id: z.string().uuid(),
    student_display_name: z.string(),
    guardian_display_name: z.string(),
  })
  .strict();
export type GuardianUnlinkedPayload = z.infer<
  typeof guardianUnlinkedPayloadSchema
>;

/**
 * @spec [Doc-05F_V1.0 §8.1; contracts/notifications.contract.md §8.1; Brief 14 Step 5]
 * @implemented [2026-09-27]
 *
 * The two practice-test notices share one payload shape: the block the notice is about and
 * the local date the template renders ("Saturday the 17th"). Identifiers and rendering
 * parameters only.
 *
 * NO `form_id`, deliberately. It names a specific exam paper, which is content about the
 * assessment sitting in a persisted, recipient-readable row — and the notice does not need it
 * to say a practice test is coming. `.strict()` refuses it, and every other addition, at
 * render time as well as at write time.
 */
export const fullLengthNoticePayloadSchema = z
  .object({
    block_id: z.string().uuid(),
    local_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict();
export type FullLengthNoticePayload = z.infer<
  typeof fullLengthNoticePayloadSchema
>;

/**
 * @spec [contracts/notifications.contract.md §8.1; SCL-191] @implemented [2026-09-30]
 *
 * The two post-exam notices share one payload shape: what the prompt is anchored on, and the
 * occasion it is about — the exam date on the `exam_date` anchor, the billing period-end date on
 * `billing_cycle`. Those are the two rendering parameters a template needs to say "your exam on
 * the 5th" or "your subscription renews on the 12th", and the two facts
 * `exam_renewal_no_answer_candidates` reads back out of the row to find the occasion again.
 *
 * NO SCORE, NO AMOUNT, NO PRICE, and `.strict()` refuses each of them at render time as well as
 * at write time. This row is persisted and readable by its recipient; a reported SAT score in it
 * would be the student's own result sitting in a notification payload, and an amount would be
 * billing content that Stripe owns (contract §0).
 */
export const postExamNoticePayloadSchema = z
  .object({
    anchor: z.enum(["exam_date", "billing_cycle"]),
    occasion_key: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict();
export type PostExamNoticePayload = z.infer<typeof postExamNoticePayloadSchema>;

/**
 * @spec [contracts/notifications.contract.md §8.1; owner ruling on #1166 (Karl, 2026-10-09)
 *        item 1; SCL-225] @implemented [2026-10-09]
 *
 * The daily-question reminder. `qotd_date` is the America/Chicago day it is for (the template
 * reads that day's stem at send time; the payload never carries question content);
 * `current_streak` is the streak when the rule ran (the subject line's "Day N"); `email_variant`
 * is `paused_notice` on the one day the 7-send sunset pauses the email, else `daily`. No
 * address, no answer, no choice.
 */
export const QOTD_DAILY_EMAIL_VARIANTS = ["daily", "paused_notice"] as const;
export const qotdDailyPayloadSchema = z
  .object({
    qotd_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    current_streak: z.number().int().min(0),
    email_variant: z.enum(QOTD_DAILY_EMAIL_VARIANTS),
  })
  .strict();
export type QotdDailyPayload = z.infer<typeof qotdDailyPayloadSchema>;

// ── Guardian accountability (owner brief, Karl 2026-10-13) ───────────────────

/**
 * @spec [owner brief "Guardian accountability loop" (Karl, 2026-10-13) "Delivery": "one email at
 *        6 PM Chicago (two UTC cron entries with a Chicago-hour guard, like the QOTD email)";
 *        contracts/notifications.contract.md §2.3, §6.2] | @implemented [2026-10-13]
 *
 * The America/Chicago hour the digest runs in. SQL's `accountability_digest_date` cuts the
 * digest day at the same hour (a change at or after 18:00 belongs to the next day's digest); the
 * PG suite holds the two equal.
 */
export const GUARDIAN_DIGEST_SEND_HOUR_CHICAGO = 18;
export const GUARDIAN_DIGEST_TIME_ZONE = "America/Chicago";

const localDateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/**
 * The three SCHEDULE changes (SCL-230, approved by Karl 2026-10-13: "guardians may be told study
 * days, minutes per day and full-length frequency (before → after)"). Study days travel as a
 * count per week, never the mask; the frequency as the weekday (Postgres DOW, 0 = Sunday) and
 * the interval in weeks, both null when practice tests are off.
 */
const weekdaySchema = z.number().int().min(0).max(6).nullable();
const intervalWeeksSchema = z.number().int().min(1).nullable();
const scheduleChangeFields = {
  study_days: {
    before_days: z.number().int().min(0).max(7),
    after_days: z.number().int().min(0).max(7),
  },
  daily_minutes: {
    before_minutes: z.number().int().min(0),
    after_minutes: z.number().int().min(0),
  },
  full_length_frequency: {
    before_weekday: weekdaySchema,
    before_interval_weeks: intervalWeeksSchema,
    after_weekday: weekdaySchema,
    after_interval_weeks: intervalWeeksSchema,
  },
} as const;

/**
 * @spec [owner brief 2026-10-13 "What gets recorded" items 1–3; Doc-05F_V1.0 §12.4, §12.8, §16;
 *        SCL-230 (approved by Karl 2026-10-13 for the three schedule kinds);
 *        contracts/notifications.contract.md §8.1] | @implemented [2026-10-13]
 *
 * One student-initiated plan change. The day kinds are written by `calendar_write_version` when
 * a student's day edit or block move lowers a day's planned minutes or takes a full-length test
 * off its day; the schedule kinds by the `student_study_profile` trigger. Rendering parameters
 * only: the student's first name, the plan date(s) or the before/after values, and
 * `digest_date` (the Chicago day of the digest that reports it). No block ids, no scope, no
 * study-days mask, no question content.
 */
export const studyPlanChangedPayloadSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("day_reduced"),
      student_first_name: z.string(),
      plan_date: localDateStringSchema,
      before_minutes: z.number().int().min(0),
      after_minutes: z.number().int().min(0),
      digest_date: localDateStringSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("full_length_removed"),
      student_first_name: z.string(),
      plan_date: localDateStringSchema,
      digest_date: localDateStringSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("full_length_moved"),
      student_first_name: z.string(),
      plan_date: localDateStringSchema,
      to_date: localDateStringSchema,
      digest_date: localDateStringSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("study_days"),
      student_first_name: z.string(),
      ...scheduleChangeFields.study_days,
      digest_date: localDateStringSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("daily_minutes"),
      student_first_name: z.string(),
      ...scheduleChangeFields.daily_minutes,
      digest_date: localDateStringSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("full_length_frequency"),
      student_first_name: z.string(),
      ...scheduleChangeFields.full_length_frequency,
      digest_date: localDateStringSchema,
    })
    .strict(),
]);
export type StudyPlanChangedPayload = z.infer<
  typeof studyPlanChangedPayloadSchema
>;

/** Two (or more) consecutive missed planned days; one alert per run. */
export const missedPlanAlertPayloadSchema = z
  .object({
    student_first_name: z.string(),
    missed_days: z.number().int().min(2),
    last_missed_date: localDateStringSchema,
    digest_date: localDateStringSchema,
  })
  .strict();
export type MissedPlanAlertPayload = z.infer<
  typeof missedPlanAlertPayloadSchema
>;

/** The first day with work after an alert. */
export const backOnTrackPayloadSchema = z
  .object({
    student_first_name: z.string(),
    back_on_date: localDateStringSchema,
    digest_date: localDateStringSchema,
  })
  .strict();
export type BackOnTrackPayload = z.infer<typeof backOnTrackPayloadSchema>;

/** A plan change as the digest aggregates it: a reduced day (or a schedule kind) once, first "before" to last "after". */
export const digestPlanChangeSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("day_reduced"),
      plan_date: localDateStringSchema,
      before_minutes: z.number().int().min(0),
      after_minutes: z.number().int().min(0),
    })
    .strict(),
  z
    .object({
      kind: z.literal("full_length_removed"),
      plan_date: localDateStringSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("full_length_moved"),
      plan_date: localDateStringSchema,
      to_date: localDateStringSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("study_days"),
      ...scheduleChangeFields.study_days,
    })
    .strict(),
  z
    .object({
      kind: z.literal("daily_minutes"),
      ...scheduleChangeFields.daily_minutes,
    })
    .strict(),
  z
    .object({
      kind: z.literal("full_length_frequency"),
      ...scheduleChangeFields.full_length_frequency,
    })
    .strict(),
]);
export type DigestPlanChange = z.infer<typeof digestPlanChangeSchema>;

/**
 * One guardian's evening email: one section per visible student with something to report. A
 * section's `completion` is the digest day's plan (blocks planned and completed — §14's facts,
 * which a guardian already receives); `null` on a day with nothing planned.
 */
export const guardianDailyDigestPayloadSchema = z
  .object({
    digest_date: localDateStringSchema,
    students: z
      .array(
        z
          .object({
            student_first_name: z.string(),
            completion: z
              .object({
                planned: z.number().int().min(1),
                completed: z.number().int().min(0),
              })
              .strict()
              .nullable(),
            plan_changes: z.array(digestPlanChangeSchema),
            missed_plan_alert: z
              .object({ missed_days: z.number().int().min(2) })
              .strict()
              .nullable(),
            back_on_track: z.boolean(),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();
export type GuardianDailyDigestPayload = z.infer<
  typeof guardianDailyDigestPayloadSchema
>;

/**
 * The guardian's one switch: the digest email (default ON). In-app events are not switchable.
 * GET/PUT `/api/guardian/notification-preferences/daily-digest`.
 */
export const GUARDIAN_DIGEST_PREFERENCE_PATH =
  "/notification-preferences/daily-digest";
// ── Review ask (owner brief "Review ask", Karl 2026-10-20) ─────────────────────

/**
 * @spec [owner brief "Review ask — in-app prompt + one email, industry standard" (Karl,
 *        2026-10-20) Behaviour 3; Karl's Step 0 decisions 4, 5, 7 (2026-10-20);
 *        contracts/notifications.contract.md §2.3, §8.1] | @implemented [2026-10-20]
 *
 * The one follow-up review email, emitted by `review_ask_email_notify` (once per person, ever;
 * adults only). The payload is the greeting's first name and the audience (which page the app
 * link opens). No rating, review or feedback text exists to carry, and none is carried.
 */
export const reviewAskPayloadSchema = z
  .object({
    first_name: z.string(),
    audience: z.enum(["student", "guardian"]),
  })
  .strict();
export type ReviewAskPayload = z.infer<typeof reviewAskPayloadSchema>;

// ── Email send gate (owner brief "Email send gate", Karl 2026-10-30; rulings 2026-11-02) ───

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/**
 * @spec [owner rulings 2026-11-02 (round 2, section 2); contracts/notifications.contract.md C15]
 *        | @implemented [2026-11-02]
 *
 * The three SAT milestones (`email_milestones_notify`): the student's own test date, and for the
 * day-after and release-day emails College Board's published score release date (from
 * `SAT_TEST_DATES`; null when none is published, which skips the release-day email). No score,
 * no address.
 */
export const satWeekBeforePayloadSchema = z
  .object({
    first_name: z.string(),
    test_date: isoDate,
    /**
     * Days from the day the email was emitted to the test (Karl, 2026-11-02: the ±1-day send
     * window). Absent on events emitted before the window ruling.
     */
    days_until: z.number().int().min(1).optional(),
  })
  .strict();
export type SatWeekBeforePayload = z.infer<typeof satWeekBeforePayloadSchema>;

export const satDayAfterPayloadSchema = z
  .object({
    first_name: z.string(),
    test_date: isoDate,
    release_date: isoDate.nullable(),
  })
  .strict();
export type SatDayAfterPayload = z.infer<typeof satDayAfterPayloadSchema>;

export const satScoresReleasedPayloadSchema = z
  .object({ first_name: z.string(), test_date: isoDate, release_date: isoDate })
  .strict();
export type SatScoresReleasedPayload = z.infer<
  typeof satScoresReleasedPayloadSchema
>;

/** The student pause note (`email_gate_refresh`, once per pause episode). */
export const emailGatePausedNoticePayloadSchema = z
  .object({
    first_name: z.string(),
    episode: z.number().int().min(1),
    test_date: isoDate.nullable(),
  })
  .strict();
export type EmailGatePausedNoticePayload = z.infer<
  typeof emailGatePausedNoticePayloadSchema
>;

/** The parent pause email (`email_gate_guardian_refresh`, once per guardian, student, episode). */
export const emailGateGuardianPausedPayloadSchema = z
  .object({
    student_first_name: z.string(),
    guardian_first_name: z.string(),
    test_date: isoDate.nullable(),
    episode: z.number().int().min(1),
  })
  .strict();
export type EmailGateGuardianPausedPayload = z.infer<
  typeof emailGateGuardianPausedPayloadSchema
>;

// ── Programs (SCL-292; Program_View_Plan.md P2-4) ──────────────────────────

/** Names only: never the code, a score, or anything about the program's staff. */
export const programJoinedPayloadSchema = z
  .object({ student_display_name: z.string(), program_name: z.string() })
  .strict();
export type ProgramJoinedPayload = z.infer<typeof programJoinedPayloadSchema>;

/** `last_day` is the last day with access, as an America/Chicago date. */
export const programSeatPayloadSchema = programJoinedPayloadSchema
  .extend({
    stage: z.enum(["14", "7", "2", "ended"]),
    last_day: isoDate,
    own_plan_continues: z.boolean(),
  })
  .strict();
export type ProgramSeatPayload = z.infer<typeof programSeatPayloadSchema>;

export const guardianDigestPreferenceSchema = z
  .object({ enabled: z.boolean() })
  .strict();
export type GuardianDigestPreference = z.infer<
  typeof guardianDigestPreferenceSchema
>;

// ── DB rows read through the service client ─────────────────────────────────

/**
 * Timestamps arrive as ISO strings over PostgREST and as `Date` objects over a direct
 * node-pg connection (the CI harness). Both normalise to the ISO string the API emits.
 */
const timestampSchema = z
  .union([z.string(), z.date()])
  .transform((v) => (typeof v === "string" ? v : v.toISOString()));
const nullableTimestampSchema = z
  .union([z.string(), z.date(), z.null()])
  .transform((v) =>
    v === null || typeof v === "string" ? v : v.toISOString(),
  );

export const notificationEventRowSchema = z.object({
  event_id: z.string().uuid(),
  event_type: notificationEventTypeSchema,
  subject_profile_id: z.string().uuid(),
  payload: z.record(z.unknown()),
  created_at: timestampSchema,
  /**
   * Owner ruling 2026-10-09 (schedule audit Step 2, item 3(1)): set by the emitter; the email is
   * dropped, never sent, at or after it. NULL = no expiry. Defaulted so a row read before
   * 20261031000000 is applied still parses.
   */
  expires_at: nullableTimestampSchema.default(null),
});
export type NotificationEventRow = z.infer<typeof notificationEventRowSchema>;

export const notificationMessageRowSchema = z.object({
  message_id: z.string().uuid(),
  event_id: z.string().uuid(),
  recipient_profile_id: z.string().uuid(),
  channel: notificationChannelSchema,
  status: notificationStatusSchema,
  provider_message_id: z.string().nullable(),
  attempts: z.number().int().min(0),
  last_error: z.string().nullable(),
  seen_at: nullableTimestampSchema,
  read_at: nullableTimestampSchema,
  archived_at: nullableTimestampSchema,
  sent_at: nullableTimestampSchema,
  delivered_at: nullableTimestampSchema,
  created_at: timestampSchema,
  /** Quiet-hours deferral (owner ruling 2026-10-09, item 2): not dispatched before this instant. */
  not_before: nullableTimestampSchema.default(null),
});
export type NotificationMessageRow = z.infer<
  typeof notificationMessageRowSchema
>;

/** Row shape returned by `public.notification_feed(...)`. */
export const notificationFeedRowSchema = z.object({
  message_id: z.string().uuid(),
  event_id: z.string().uuid(),
  event_type: notificationEventTypeSchema,
  subject_profile_id: z.string().uuid(),
  payload: z.record(z.unknown()),
  created_at: timestampSchema,
  seen_at: nullableTimestampSchema,
  read_at: nullableTimestampSchema,
  archived_at: nullableTimestampSchema,
});
export type NotificationFeedRow = z.infer<typeof notificationFeedRowSchema>;

// ── Retention sweep (contract §11) ───────────────────────────────────────────

/**
 * @spec [contracts/notifications.contract.md C11.2] | @implemented [2026-09-15, amended 2026-09-16]
 * How many rows one sweep call may delete PER BRANCH: at most this many expired events and,
 * independently, at most this many orphaned delivery events. The WINDOW is not here: it has
 * exactly one definition, `public.notification_retention_days()` in SQL, which the sweep
 * reads and the PG suite asserts against C11.1. This is only the per-call bound the cron
 * passes in.
 */
export const NOTIFICATION_RETENTION_SWEEP_BATCH_SIZE = 1000;

/** Row shape returned by `public.sweep_notification_retention(p_batch_size)`. */
export const notificationRetentionSweepRowSchema = z.object({
  deleted_events: z.number().int().min(0),
  deleted_messages: z.number().int().min(0),
  /** Unmatched delivery events (message_id IS NULL) aged out on received_at — C11.2 branch 2. */
  deleted_orphan_delivery_events: z.number().int().min(0),
  cutoff: timestampSchema,
});
export type NotificationRetentionSweepRow = z.infer<
  typeof notificationRetentionSweepRowSchema
>;

/** The dispatcher's recipient lookup: `profiles(id, email)`. */
export const notificationRecipientRowSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().nullable(),
});

// ── Feed API (contract §3.1, §9.4) ───────────────────────────────────────────

export const NOTIFICATION_API_MOUNT = "/api/notifications";

export const NOTIFICATION_FEED_DEFAULT_LIMIT = 20;
export const NOTIFICATION_FEED_MAX_LIMIT = 50;

/**
 * Opaque cursor content: the last item's message id, base64url-encoded JSON. The server
 * resolves the (created_at, message_id) keyset from the id at full precision.
 */
export const notificationFeedCursorSchema = z.object({
  messageId: z.string().uuid(),
});
export type NotificationFeedCursor = z.infer<
  typeof notificationFeedCursorSchema
>;

/**
 * `archived` selects the view: the inbox (unarchived rows, the default) or the archive.
 * Spelled out as the two literals rather than `z.coerce.boolean()`, which would read the
 * string "false" as true.
 */
export const notificationFeedQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(NOTIFICATION_FEED_MAX_LIMIT)
    .default(NOTIFICATION_FEED_DEFAULT_LIMIT),
  cursor: z.string().min(1).optional(),
  archived: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
});

export const notificationFeedItemSchema = z.object({
  messageId: z.string().uuid(),
  eventId: z.string().uuid(),
  eventType: notificationEventTypeSchema,
  title: z.string(),
  body: z.string(),
  href: z.string().nullable(),
  createdAt: z.string(),
  seenAt: z.string().nullable(),
  readAt: z.string().nullable(),
  archivedAt: z.string().nullable(),
});
export type NotificationFeedItem = z.infer<typeof notificationFeedItemSchema>;

export const notificationFeedResponseSchema = z.object({
  items: z.array(notificationFeedItemSchema),
  nextCursor: z.string().nullable(),
});
export type NotificationFeedResponse = z.infer<
  typeof notificationFeedResponseSchema
>;

export const notificationUnreadCountResponseSchema = z.object({
  unread: z.number().int().min(0),
});
export type NotificationUnreadCountResponse = z.infer<
  typeof notificationUnreadCountResponseSchema
>;

export const notificationMessageIdParamSchema = z.object({
  message_id: z.string().uuid(),
});

export const notificationPatchBodySchema = z
  .object({
    seen: z.boolean().optional(),
    read: z.boolean().optional(),
    archived: z.boolean().optional(),
  })
  .refine((b) => b.seen === true || b.read === true || b.archived === true, {
    message: "at least one of seen, read, archived must be true",
  });
export type NotificationPatchBody = z.infer<typeof notificationPatchBodySchema>;

export const notificationMarkAllSeenResponseSchema = z.object({
  marked: z.number().int().min(0),
});

/** POST /mark-all-read — the read counterpart; read implies seen (contract §3.2). */
export const notificationMarkAllReadResponseSchema = z.object({
  marked: z.number().int().min(0),
});

export const notificationPatchResponseSchema = z.object({
  messageId: z.string().uuid(),
  seenAt: z.string().nullable(),
  readAt: z.string().nullable(),
  archivedAt: z.string().nullable(),
});
export type NotificationPatchResponse = z.infer<
  typeof notificationPatchResponseSchema
>;

// ── Resend webhook (contract §7.4) ───────────────────────────────────────────

export const RESEND_WEBHOOK_PATH = "/api/webhooks/resend";

/** Provider event types that change a message's status, and the status they map to. */
export const RESEND_STATUS_EVENTS = {
  "email.delivered": "delivered",
  "email.bounced": "bounced",
  "email.complained": "complained",
  "email.failed": "failed",
} as const;
export type ResendStatusEventType = keyof typeof RESEND_STATUS_EVENTS;

/**
 * @spec [owner brief "Email send gate" (Karl, 2026-10-30), tracking addendum: "subscribe the app's
 *       Resend webhook to email.opened and email.clicked; accept and store them in
 *       notification_delivery_events (idempotent, as today)"] | @implemented [2026-11-02]
 * Stored with the recipient's profile (`record_email_engagement_event`); only clicks feed the
 * gate's unengaged count (opens are inflated by Apple Mail).
 */
export const RESEND_ENGAGEMENT_EVENTS = [
  "email.opened",
  "email.clicked",
] as const;
export type ResendEngagementEventType =
  (typeof RESEND_ENGAGEMENT_EVENTS)[number];
export function isResendEngagementEvent(
  type: string,
): type is ResendEngagementEventType {
  return (RESEND_ENGAGEMENT_EVENTS as readonly string[]).includes(type);
}

export function isResendStatusEvent(
  type: string,
): type is ResendStatusEventType {
  return Object.prototype.hasOwnProperty.call(RESEND_STATUS_EVENTS, type);
}

/**
 * The part of a Resend webhook body this system reads. Everything else is ignored;
 * `passthrough` keeps the parse honest about unknown keys without depending on them.
 */
export const resendWebhookEventSchema = z
  .object({
    type: z.string().min(1),
    created_at: z.string().min(1),
    data: z.object({ email_id: z.string().min(1) }).passthrough(),
  })
  .passthrough();
export type ResendWebhookEvent = z.infer<typeof resendWebhookEventSchema>;

/**
 * @spec [contracts/notifications.contract.md C7.4 and §14 (marketing lane, amended 2026-10-07);
 *       owner Step 0 decision 4, 2026-10-07 ("a complaint turns the opt-in off")]
 *       | @implemented [2026-10-07]
 *
 * plain English: the receiver first reads only the envelope, so a contact event (which has no
 * `email_id`) is not rejected as malformed. Then:
 *   - `contact.updated` with `unsubscribed: true` → the marketing opt-out (source
 *     `email_unsubscribe`). Any other contact update is acknowledged and not recorded.
 *   - `email.complained` → the delivery status as before, AND the marketing opt-out for each
 *     recipient (source `email_complaint`): a complaint about any Lyceon email withdraws
 *     marketing consent, the direction that fails toward not mailing.
 * The address on either event is compared with profiles in SQL and never stored or logged.
 */
export const resendWebhookEnvelopeSchema = z
  .object({
    type: z.string().min(1),
    created_at: z.string().min(1),
    data: z.object({}).passthrough(),
  })
  .passthrough();

export const RESEND_CONTACT_UPDATED = "contact.updated";
export const RESEND_EMAIL_COMPLAINED = "email.complained";

export const resendContactUpdatedDataSchema = z
  .object({
    id: z.string().min(1),
    email: z.string().min(1),
    unsubscribed: z.boolean(),
  })
  .passthrough();

/** `to` is an array on Resend's email events; a bare string is accepted as one recipient. */
export const resendComplaintRecipientsSchema = z
  .object({
    to: z.union([z.array(z.string().min(1)).min(1), z.string().min(1)]),
  })
  .passthrough();

/** Contract §7.2 — Svix signature freshness window, in seconds. */
export const RESEND_WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS = 300;

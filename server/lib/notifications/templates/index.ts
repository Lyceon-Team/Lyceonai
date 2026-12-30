/**
 * @spec [contracts/notifications.contract.md §2.3, §8] | @implemented [2026-09-03]
 *
 * plain English: one template per event type, selected here. Payloads arrive as `unknown`
 * (they were read back from jsonb) and are parsed against the event's strict schema before a
 * template sees them — an event whose payload carries an unexpected key does not render,
 * which is the payload rule enforced at read time as well as at write time. A payload that
 * does not parse is an expected failure, returned as a Result, never thrown. The
 * deletion-scheduled email is a direct send (ruling R8) and lives in ./deletion-scheduled.ts,
 * outside this switch. (The guardian consent-request email was removed with the email-consent
 * flow, G2-05.)
 */
import {
  backOnTrackPayloadSchema,
  fullLengthNoticePayloadSchema,
  guardianDailyDigestPayloadSchema,
  missedPlanAlertPayloadSchema,
  studyPlanChangedPayloadSchema,
  guardianLinkedPayloadSchema,
  guardianUnlinkedPayloadSchema,
  postExamNoticePayloadSchema,
  qotdDailyPayloadSchema,
  reviewAskPayloadSchema,
  emailGateGuardianPausedPayloadSchema,
  emailGatePausedNoticePayloadSchema,
  satDayAfterPayloadSchema,
  satScoresReleasedPayloadSchema,
  satWeekBeforePayloadSchema,
  programJoinedPayloadSchema,
  programSeatPayloadSchema,
  type NotificationEventType,
} from "../../../../packages/shared/src/notifications-schema";
import { err, ok, type Result } from "../../../../packages/shared/src/result";
import { guardianLinkedEmail, guardianLinkedInApp } from "./guardian-linked";
import {
  guardianUnlinkedEmail,
  guardianUnlinkedInApp,
} from "./guardian-unlinked";
import {
  fullLengthTomorrowEmail,
  fullLengthTomorrowInApp,
  fullLengthWeekEmail,
  fullLengthWeekInApp,
} from "./full-length";
import {
  examScoreReportRequestedEmail,
  examScoreReportRequestedInApp,
  renewalDecisionRequestedEmail,
  renewalDecisionRequestedInApp,
} from "./post-exam";
import { qotdDailyInApp, qotdDailyNotificationEmail } from "./qotd-daily";
import {
  backOnTrackEmail,
  backOnTrackInApp,
  guardianDailyDigestEmail,
  guardianDailyDigestInApp,
  missedPlanAlertEmail,
  missedPlanAlertInApp,
  studyPlanChangedEmail,
  studyPlanChangedInApp,
} from "./accountability";
import { reviewAskEmail, reviewAskInApp } from "./review-ask";
import {
  emailGateInApp,
  guardianPausedEmail,
  guardianPausedSubject,
  pausedNoticeEmail,
  PAUSED_NOTICE_SUBJECT,
  SAT_DAY_AFTER_SUBJECT,
  SAT_SCORES_RELEASED_SUBJECT,
  SAT_WEEK_BEFORE_SUBJECT,
  satDayAfterEmail,
  satScoresReleasedEmail,
  satWeekBeforeEmail,
} from "./email-gate";
import {
  programJoinedEmail,
  programJoinedInApp,
  programSeatEmail,
  programSeatInApp,
} from "./program";
import type { EmailRender, InAppRender, RenderContext } from "./shared";

export type { EmailRender, InAppRender, RenderContext } from "./shared";

export function renderInApp(
  eventType: NotificationEventType,
  payload: unknown,
  ctx: RenderContext,
): Result<InAppRender, string> {
  switch (eventType) {
    case "guardian_linked": {
      const parsed = guardianLinkedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("guardian_linked payload does not match its schema");
      return ok(guardianLinkedInApp(parsed.data, ctx));
    }
    case "guardian_unlinked": {
      const parsed = guardianUnlinkedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("guardian_unlinked payload does not match its schema");
      return ok(guardianUnlinkedInApp(parsed.data, ctx));
    }
    // Brief 14 Step 5. Two cases, not one with a kind in the payload — see the event-type
    // list's own note for why the id derivation makes that the only workable shape.
    case "full_length_week": {
      const parsed = fullLengthNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("full_length_week payload does not match its schema");
      return ok(fullLengthWeekInApp(parsed.data, ctx));
    }
    case "full_length_tomorrow": {
      const parsed = fullLengthNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("full_length_tomorrow payload does not match its schema");
      return ok(fullLengthTomorrowInApp(parsed.data, ctx));
    }
    // SCL-191. Two cases again, and for the same id-derivation reason as the pair above — plus a
    // second one here: they address two different people, so they could not share a template even
    // if they could share an id.
    case "exam_score_report_requested": {
      const parsed = postExamNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err(
          "exam_score_report_requested payload does not match its schema",
        );
      return ok(examScoreReportRequestedInApp(parsed.data, ctx));
    }
    case "renewal_decision_requested": {
      const parsed = postExamNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err(
          "renewal_decision_requested payload does not match its schema",
        );
      return ok(renewalDecisionRequestedInApp(parsed.data, ctx));
    }
    case "qotd_daily": {
      const parsed = qotdDailyPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("qotd_daily payload does not match its schema");
      return ok(qotdDailyInApp(parsed.data));
    }
    // Owner brief 2026-10-13 (guardian accountability).
    case "study_plan_changed": {
      const parsed = studyPlanChangedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("study_plan_changed payload does not match its schema");
      return ok(studyPlanChangedInApp(parsed.data, ctx));
    }
    case "missed_plan_alert": {
      const parsed = missedPlanAlertPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("missed_plan_alert payload does not match its schema");
      return ok(missedPlanAlertInApp(parsed.data, ctx));
    }
    case "back_on_track": {
      const parsed = backOnTrackPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("back_on_track payload does not match its schema");
      return ok(backOnTrackInApp(parsed.data, ctx));
    }
    case "guardian_daily_digest": {
      const parsed = guardianDailyDigestPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("guardian_daily_digest payload does not match its schema");
      return ok(guardianDailyDigestInApp(parsed.data, ctx));
    }
    // Owner brief "Review ask" (Karl, 2026-10-20).
    case "review_ask": {
      const parsed = reviewAskPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("review_ask payload does not match its schema");
      return ok(reviewAskInApp(parsed.data));
    }
    // Records only (20261109000000, 20261111000000): no recipients, so never rendered here.
    case "lifecycle_reminder_due":
    case "lifecycle_diagnostic_unfinished":
    case "lifecycle_pro_no_plan":
    case "lifecycle_practising_free":
      return err(
        "a lifecycle record has no in-app notice (Resend sends its email)",
      );
    // The email send gate's emails (Karl, 2026-10-30; rulings 2026-11-02): email only, so these
    // render only for completeness of the switch.
    case "sat_week_before":
      return satWeekBeforePayloadSchema.safeParse(payload).success
        ? ok(emailGateInApp(SAT_WEEK_BEFORE_SUBJECT))
        : err("sat_week_before payload does not match its schema");
    case "sat_day_after":
      return satDayAfterPayloadSchema.safeParse(payload).success
        ? ok(emailGateInApp(SAT_DAY_AFTER_SUBJECT))
        : err("sat_day_after payload does not match its schema");
    case "sat_scores_released":
      return satScoresReleasedPayloadSchema.safeParse(payload).success
        ? ok(emailGateInApp(SAT_SCORES_RELEASED_SUBJECT))
        : err("sat_scores_released payload does not match its schema");
    case "email_gate_paused_notice":
      return emailGatePausedNoticePayloadSchema.safeParse(payload).success
        ? ok(emailGateInApp(PAUSED_NOTICE_SUBJECT))
        : err("email_gate_paused_notice payload does not match its schema");
    case "email_gate_guardian_paused": {
      const parsed = emailGateGuardianPausedPayloadSchema.safeParse(payload);
      return parsed.success
        ? ok(
            emailGateInApp(
              guardianPausedSubject(parsed.data.student_first_name),
            ),
          )
        : err("email_gate_guardian_paused payload does not match its schema");
    }
    // Programs (SCL-293).
    case "program_joined": {
      const parsed = programJoinedPayloadSchema.safeParse(payload);
      return parsed.success
        ? ok(programJoinedInApp(parsed.data))
        : err("program_joined payload does not match its schema");
    }
    case "program_seat_student":
    case "program_seat_parent": {
      const parsed = programSeatPayloadSchema.safeParse(payload);
      return parsed.success
        ? ok(programSeatInApp(parsed.data, ctx))
        : err(`${eventType} payload does not match its schema`);
    }
  }
}

export function renderEmail(
  eventType: NotificationEventType,
  payload: unknown,
  ctx: RenderContext,
): Result<EmailRender, string> {
  switch (eventType) {
    case "guardian_linked": {
      const parsed = guardianLinkedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("guardian_linked payload does not match its schema");
      return ok(guardianLinkedEmail(parsed.data, ctx));
    }
    case "guardian_unlinked": {
      const parsed = guardianUnlinkedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("guardian_unlinked payload does not match its schema");
      return ok(guardianUnlinkedEmail(parsed.data, ctx));
    }
    case "full_length_week": {
      const parsed = fullLengthNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("full_length_week payload does not match its schema");
      return ok(fullLengthWeekEmail(parsed.data, ctx));
    }
    case "full_length_tomorrow": {
      const parsed = fullLengthNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("full_length_tomorrow payload does not match its schema");
      return ok(fullLengthTomorrowEmail(parsed.data, ctx));
    }
    case "exam_score_report_requested": {
      const parsed = postExamNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err(
          "exam_score_report_requested payload does not match its schema",
        );
      return ok(examScoreReportRequestedEmail(parsed.data, ctx));
    }
    case "renewal_decision_requested": {
      const parsed = postExamNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err(
          "renewal_decision_requested payload does not match its schema",
        );
      return ok(renewalDecisionRequestedEmail(parsed.data, ctx));
    }
    case "qotd_daily": {
      const parsed = qotdDailyPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("qotd_daily payload does not match its schema");
      return qotdDailyNotificationEmail(parsed.data, ctx);
    }
    case "study_plan_changed": {
      const parsed = studyPlanChangedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("study_plan_changed payload does not match its schema");
      return ok(studyPlanChangedEmail(parsed.data, ctx));
    }
    case "missed_plan_alert": {
      const parsed = missedPlanAlertPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("missed_plan_alert payload does not match its schema");
      return ok(missedPlanAlertEmail(parsed.data, ctx));
    }
    case "back_on_track": {
      const parsed = backOnTrackPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("back_on_track payload does not match its schema");
      return ok(backOnTrackEmail(parsed.data, ctx));
    }
    case "guardian_daily_digest": {
      const parsed = guardianDailyDigestPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("guardian_daily_digest payload does not match its schema");
      return ok(guardianDailyDigestEmail(parsed.data, ctx));
    }
    case "review_ask": {
      const parsed = reviewAskPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("review_ask payload does not match its schema");
      return ok(reviewAskEmail(parsed.data, ctx));
    }
    case "lifecycle_reminder_due":
    case "lifecycle_diagnostic_unfinished":
    case "lifecycle_pro_no_plan":
    case "lifecycle_practising_free":
      return err(
        "a lifecycle email is sent by Resend, never by the dispatcher",
      );
    case "sat_week_before": {
      const parsed = satWeekBeforePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("sat_week_before payload does not match its schema");
      return ok(satWeekBeforeEmail(parsed.data, ctx));
    }
    case "sat_day_after": {
      const parsed = satDayAfterPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("sat_day_after payload does not match its schema");
      return ok(satDayAfterEmail(parsed.data));
    }
    case "sat_scores_released": {
      const parsed = satScoresReleasedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err("sat_scores_released payload does not match its schema");
      return ok(satScoresReleasedEmail(parsed.data, ctx));
    }
    case "email_gate_paused_notice": {
      const parsed = emailGatePausedNoticePayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err(
          "email_gate_paused_notice payload does not match its schema",
        );
      return ok(pausedNoticeEmail(parsed.data, ctx));
    }
    case "email_gate_guardian_paused": {
      const parsed = emailGateGuardianPausedPayloadSchema.safeParse(payload);
      if (!parsed.success)
        return err(
          "email_gate_guardian_paused payload does not match its schema",
        );
      return ok(guardianPausedEmail(parsed.data, ctx));
    }
    case "program_joined": {
      const parsed = programJoinedPayloadSchema.safeParse(payload);
      return parsed.success
        ? ok(programJoinedEmail(parsed.data, ctx))
        : err("program_joined payload does not match its schema");
    }
    case "program_seat_student":
    case "program_seat_parent": {
      const parsed = programSeatPayloadSchema.safeParse(payload);
      return parsed.success
        ? ok(programSeatEmail(parsed.data, ctx))
        : err(`${eventType} payload does not match its schema`);
    }
  }
}

export function siteUrlFromEnv(env: NodeJS.ProcessEnv = process.env): string {
  return (env.PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
}

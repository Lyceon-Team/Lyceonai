# Notifications — Validation Contract

> @spec [Doc-01_V8 §36.1 step 6 "Both parties notified", §37.2 step 7, §38.1/§38.2 guardian
> aggregate-only visibility, §5.1 audit retention tiers; Doc-01A_V1.0 §14 PII redaction;
> lyceon-coding-standards §4.2 idempotency, §7 Zod at boundaries, §8 thin handlers, §12 privacy,
> §13 no silent catch] | @implemented [2026-09-03]
>
> Written BEFORE the implementation (owner brief, Notifications: Full Deletion and Pure Rebuild).
> This file defines correctness independently of the code. Every clause states the observation
> that proves it violated. Codex audits the build against this file; a clause that cannot be
> falsified is a defect in this file.
>
> Supersedes and replaces `contracts/notification-outbox.contract.md` (deleted in the same commit).

---

## 0. Scope and lanes

Three email lanes exist. This contract governs exactly one.

| Lane | Owner | Code in this repo |
|---|---|---|
| Auth email (password reset, email change, confirmation) | Supabase Auth via its SMTP integration (Resend) | none — no send code, no templates |
| Billing email (receipts, dunning, trial ending) | Stripe | none |
| **Product notifications** (in-app + email from one event) | **this contract** | `notification_events`, `notification_messages`, `notification_delivery_events`, `server/lib/notifications/*`, `server/routes/notifications.ts`, `server/routes/resend-webhook.ts` |
| **Direct transactional sends** (guardian consent request; deletion-scheduled recovery link; guardian link invite; deletion-completed notice; guardian → teen invite) | **this contract, §0.4** — same transport, NOT events (owner rulings R7/R8, 2026-09-03; invite and completed notice 2026-09-15; the guardian → teen invite 2026-11-21, SCL-282) | `server/lib/notifications/direct-sends.ts` and its five call sites (four routes + the deletion cron executor) |
| **Marketing email** (Resend broadcasts to opted-in users 13+, by audience segment) | **this contract, §14** (added 2026-10-07, owner brief "SEO vertical — email lane"; Karl's Step 0 decisions 1–6 of the same day) — the broadcasts themselves are composed and sent in Resend, not by this codebase | `server/lib/marketing-email-sync.ts`, the contacts client in `server/lib/notifications/transport.ts`, the contact/complaint branch of `server/routes/resend-webhook.ts`, migration `20261028000000_marketing_email_sync.sql` |
| **Onboarding events** (two facts for a Resend Automation: `lyceon.onboarded`, `lyceon.entitled`) | **this contract, §14A** (added 2026-10-12, owner brief "Email lane — send onboarding events to Resend" and Karl's ruling of the same day) — the emails, delays and branches are built and edited in Resend, not by this codebase | `server/lib/lifecycle-email.ts`, its two call sites (`PATCH /api/profile` first completion; the Stripe webhook's two grant writers), the contact/event calls in `server/lib/notifications/transport.ts` |

**C0.1** No code under `server/lib/notifications/` or `server/routes/notifications.ts` sends auth or billing mail.
*Violated if:* a template or transport call in those paths references password reset, email change, confirmation, receipts, invoices, or trial state.

**C0.2** The only module that talks to Resend is `server/lib/notifications/transport.ts`.
*Violated if:* `grep -rn "api.resend.com" server apps packages client` returns any file other than `server/lib/notifications/transport.ts`.

**C0.3** `contact@lyceon.ai` does not appear in any file under `server/`, `apps/`, `packages/`, `client/`, or `supabase/`.
*Violated if:* `grep -rn "contact@lyceon.ai" server apps packages client supabase` returns anything.

> **Amended 2026-09-29 (Guardian_Closure_Plan G2-05, owner ruling R6):** the guardian consent request email was removed with the email-consent flow — a redeemed guardian link replaces it. Three direct sends remain (deletion-scheduled, guardian link invite, deletion-completed); every mention of the consent request below is historical, and `tests/ci/notifications.direct-sends.test.ts` now asserts it is gone rather than wired.

**C0.4** Four transactional emails are direct sends, not notification events: the guardian consent request (R7, 2026-09-03 — the recipient has no account by definition; every message row is addressed to a profile), the deletion-scheduled recovery email (R8 — it carries a credential that can never sit in a persisted, recipient-readable payload), the guardian link invite (2026-09-15 — the recipient has no profile row, same ruling as R7), and the deletion-completed notice (2026-09-15, SCL-083 PROPOSED — by the time it is sent the recipient's profile row has been deleted by the cascade, so no message row could be addressed to it; see C0.6). Each is sent at its request site through `server/lib/notifications/direct-sends.ts` → `transport.ts`, from `NOTIFICATION_FROM_EMAIL`, with a deterministic `Idempotency-Key` derived from durable state. For the three request-row sends that is the row id: `guardian-consent-request:<guardian_consent_requests.id>`, `account-deletion-scheduled:<account_deletion_requests.id>` and `account-deletion-completed:<account_deletion_requests.id>` (the row id is read into the executor before the cascade deletes the row; the key outlives the row on purpose — a second cron pass can never re-send because the row is gone). The invite has no row of its own and no `guardian_links` row exists before redemption, so its key is derived from the durable state the email carries: `guardian-link-invite:<student_profile_id>:<profiles.student_link_code_issued_at ISO>:<sha256(normalised address)[0:32]>` — one email per (live code, address); a regenerated code or another address is a new key; the address never appears in the key. Nothing about any of the four messages (address, body, token, code) is persisted by this lane.

> **Amended 2026-11-22 (owner rulings 2026-11-21, counsel-approved; SCL-282):** a fifth direct send, the **guardian → teen invite**: a guardian asks Lyceon to email their teen a `/join/<token>` link. Same reasons as the student's invite: the teen may have no profile row, and the message carries a credential (the token) that can never sit in a persisted, recipient-readable payload. Sent at its request site (`server/routes/guardian-invite-routes.ts`, start and resend) through `sendGuardianTeenInviteEmail`, with key `guardian-teen-invite:<guardian_invites.id>:<guardian_invites.token_issued_at ISO>`: one email per issued link; a resend issues a new link and so a new key; neither the address nor the token is in the key. Only the token's SHA-256 and, for the per-address rate limit, the address's SHA-256 are stored (in `guardian_invites`, never a notification table). Like the student's invite, the email IS the request, but here the invite row is written first and the link returned to the guardian, so a transport failure answers `emailed: false` (the guardian can copy the link) rather than 503; the answer is identical for an address with or without an account, because no address is ever looked up.
*Violated if:* a `notification_events` row exists with any of the four types; the consent route, the deletion route, the invite route or the deletion executor no longer calls its sender (`tests/ci/notifications.direct-sends.test.ts` greps all four call sites); a captured send lacks its state-derived key, or an invite key contains an `@`; or a token, code or address appears in any notification table.

> **Amended 2026-11-22 (owner ruling 2026-11-21 3, counsel-approved; SCL-286):** three more direct sends, the outcome of a **card saved on a guardian invite** when the teen joins: "Your teen joined. Pro is on." (charged), "Payment didn't go through" (not charged; links to today's checkout for that student, `/guardian/students?choose=<student id>`), and "Your teen joined. No charge was needed." (the teen was already covered). They are direct sends because the mutation they report happens at Stripe, not in a SQL function with a transaction to emit from, the same reason as the cancellation confirmation (SCL-271). Sent from `server/lib/guardian-invite-card.ts` through `sendGuardianInviteChargedEmail` / `sendGuardianInviteChargeFailedEmail` / `sendGuardianInviteAlreadyFundedEmail`, keyed `guardian-invite-charged:<guardian_invites.id>`, `guardian-invite-charge-failed:<id>` and `guardian-invite-already-funded:<id>`: an invite makes one charge attempt that finishes, so each is sent at most once per invite; no key carries an address. Best-effort, after the charge outcome is recorded: a transport failure never changes the outcome or the teen's claim.

**C0.5** Every direct sender in `server/lib/notifications/direct-sends.ts` (the five above, the cancellation confirmation, and the three card-on-file sends of SCL-286) returns a `Result`, never throw, and log only ids and a redacted address. The three request-row sends are best-effort after their mutation has committed: a transport failure never fails the request that produced it. The invite has no mutation to protect — the email IS the request — so a transport failure is reported as 503 with a body that is identical for every address (see §2.3 note and `tests/ci/guardian-invite.pg.ci.test.ts` B4.5).
*Violated if:* a consent-request PATCH or a deletion request returns 5xx because mail failed, any of the four senders throws, or the invite route's response differs between an address with an account and one without.

**C0.6** The deletion-completed notice (owner brief 2026-09-15 Part A; SCL-083 PROPOSED) is sent by the cron executor `executeDueDeletions` in `server/lib/account-deletion-execute.ts`, per account, never per batch, and only after `complete_and_anonymize_account` has returned `completed`. The recipient address is read from `profiles.email` in its own PostgREST call BEFORE any mutating step (step 3 `deidentify_user` overwrites it with the `deleted_<id>@` placeholder and the cascade then deletes the row), held in a local for one loop iteration, and **never persisted**: not in a table, not in a queue, not in a log line (only `redactEmail` output is logged). There is **no retry mechanism, by design** — a retry would require persisting the address of a person whose data has just been deleted, which is the one thing this lane must not do. A send failure never fails the deletion (already committed) and never aborts the batch (each iteration is independently guarded). A rolled-back or failed deletion sends nothing. Content is the completion date only: no account details, no name, no progress data, no link, no recovery offer.
*Violated if:* the address read is issued after `deidentify_user` or inside either RPC's transaction; a send happens for a request whose atomic RPC did not return `completed`; a mail failure raises `failedCount` or stops the loop; the raw address appears in any log line or table; a retry loop, queue or outbox is added for this notice; the body contains a URL.

**C0.7** Ops alerts to the owner (owner brief "QOTD resilience", Karl, 2026-10-09) are not notification events: the recipient is the owner's operational inbox (`OPS_ALERT_EMAIL`), not a profile, and there is no feed row. `server/lib/ops-alerts.ts` sends each alert to Slack (incoming webhook, `SLACK_ALERTS_WEBHOOK_URL`) and by email through this lane's one transport (`transport.ts`: `NOTIFICATION_FROM_EMAIL`, Reply-To support, no tracking), with `Idempotency-Key = ops-alert:<ops_alert_deliveries.id>`. `ops_alert_deliveries` holds one row per (condition, America/Chicago day, channel), claimed before sending, so a condition alerts at most once a day per channel; each channel is tried independently and a failure on one is an ERROR log, never a stop for the other. Content: the condition, the schedule horizon and the date questions run out. Never question content, student data, the address or the webhook.
*Violated if:* a second alert for the same condition goes out on the same channel the same Chicago day; a Slack failure prevents the email or the reverse; any log line carries the owner's address or the webhook URL; an alert carries question text (`tests/ci/qotd-resilience.pg.ci.test.ts`).

---

## 1. Schema

**C1.1** `public.notification_events(event_id uuid PK, event_type text, subject_profile_id uuid FK → profiles(id) ON DELETE CASCADE, payload jsonb, created_at, expires_at timestamptz NULL)` (`expires_at` added 2026-10-09 by `20261031000000_notification_quiet_hours_expiry.sql`, see C6.7), with `event_type` restricted by CHECK to exactly `guardian_linked`, `guardian_unlinked`, `full_length_week`, `full_length_tomorrow`, `exam_score_report_requested`, `renewal_decision_requested`, `qotd_daily`, `study_plan_changed`, `missed_plan_alert`, `back_on_track`, `guardian_daily_digest`, `review_ask`, `lifecycle_reminder_due`, `lifecycle_diagnostic_unfinished`, `lifecycle_pro_no_plan`, `lifecycle_practising_free`, `program_joined`, `program_seat_student` and `program_seat_parent` (the last three added 2026-12-30 by `20261230000000_program_join.sql`, SCL-293; the three behaviour triggers added 2026-10-21 by `20261111000000_lifecycle_triggers.sql`, same brief PR 2, SCL-240: records only, see C14A.5; `lifecycle_reminder_due` added 2026-10-21 by `20261109000000_lifecycle_reminder_due.sql`, owner brief "Lifecycle emails: reminder timing fix", SCL-239: a record only, emitted with no recipients, see C14A.4; `review_ask` added 2026-10-20 by `20261107000000_review_ask.sql`, owner brief "Review ask"; the four before it added 2026-10-13 by `20261101000000_guardian_accountability.sql`, owner brief "Guardian accountability loop"; launch scope after rulings R7/R8 was `guardian_linked` alone; `guardian_unlinked` added 2026-09-15 by `20260915000000_guardian_unlinked_event.sql`; the two practice-test notices added 2026-09-27 by `20261012000000_calendar_exam_notifications.sql`; the two post-exam notices added 2026-09-30 by `20261015000000_exam_score_renewal_decision.sql` (SCL-191); `qotd_daily` added 2026-10-09 by `20261029020000_qotd_daily_notification.sql` (owner ruling on #1166 item 1); adding a type is a CHECK change plus a row in §2.3).
*Violated if:* `pg_get_constraintdef` of `notification_events_type_check` lists any value other than those eleven; or `confdeltype` of the profiles FK is not `c`.

**C1.2** `public.notification_messages(message_id uuid PK, event_id FK → notification_events ON DELETE CASCADE, recipient_profile_id FK → profiles(id) ON DELETE CASCADE, channel ∈ {in_app,email}, status ∈ {queued,sent,delivered,bounced,complained,failed}, provider_message_id, attempts, last_error, seen_at, read_at, archived_at, sent_at, delivered_at, created_at, not_before timestamptz NULL)` with `UNIQUE (event_id, recipient_profile_id, channel)` (`not_before` added 2026-10-09, see C6.6; a recipient cannot write it — the column guard refuses it like every other delivery column).
*Violated if:* any listed column, CHECK, or the unique constraint is absent in `information_schema` / `pg_constraint`; or either FK's `confdeltype` is not `c`.

**C1.3** Deleting a `profiles` row succeeds while `notification_events` and `notification_messages` rows reference it, and those rows are gone afterwards. This is load-bearing for account deletion (`execute_account_deletion_cascade` relies on FK cascade from `profiles`).
*Violated if:* `DELETE FROM public.profiles WHERE id = $1` raises `23503` while message rows exist for `$1`, or any row referencing `$1` survives the delete. *Negative control:* with either FK altered to `ON DELETE NO ACTION`, the same DELETE MUST raise `23503`; a guard that cannot be observed failing does not count.

**C1.4** `public.notification_delivery_events(provider_event_id text PK, provider_message_id text, event_type text, occurred_at, received_at, message_id uuid NULL FK → notification_messages ON DELETE CASCADE, applied_at timestamptz NULL)` records every verified provider webhook exactly once.
*Violated if:* two rows share a `provider_event_id` (impossible by PK — the observable is a `23505` on replay inside the apply function, which the function converts to the `duplicate` outcome).

**C1.5** RLS is enabled on all three tables.
*Violated if:* `select relname from pg_class where relname like 'notification_%' and not relrowsecurity` returns a row.

---

## 2. Event → message fan-out

**C2.1** One call to `public.emit_notification_event(p_event_id, p_event_type, p_subject_profile_id, p_recipients, p_payload)` inserts exactly one `notification_events` row and exactly one `notification_messages` row per `(recipient.profile_id, channel)` pair in `p_recipients`, in the caller's transaction.
*Violated if:* after a single call with N distinct (profile_id, channel) pairs the message count for that `event_id` is not N; or the event row exists and any of the N message rows does not.

**C2.2** Same transaction as the triggering mutation. The emit runs inside the SQL function that performs the domain mutation, before it returns.
*Violated if:* `BEGIN; SELECT create_active_guardian_link_audited(...); ROLLBACK;` leaves any row in `notification_events` or `notification_messages`; or the emit is issued from application code on a separate client call.

**C2.3** Recipient rule per event type:

| event_type | subject | recipients and channels | emitted by |
|---|---|---|---|
| `guardian_linked` | the student | student: `in_app`; guardian: `in_app`, `email` | `create_active_guardian_link_audited` |
| `guardian_unlinked` | the student | the party who did NOT revoke (`v_target`, derived once inside the function): `in_app`, `email`; the revoker: nothing | `revoke_guardian_link_audited` |
| `full_length_week` | the student | the student: `in_app` | `calendar_emit_exam_notification` |
| `full_length_tomorrow` | the student | the student: `in_app`, `email` | `calendar_emit_exam_notification` |
| `exam_score_report_requested` | the student | the student: `in_app`, `email` | `exam_score_renewal_emit` |
| `renewal_decision_requested` | the student | the PAYER — `entitlements.payer_profile_id`, or the student when it is NULL: `in_app`, `email` | `exam_score_renewal_emit` |
| `qotd_daily` | the student | the student: `in_app` always (every student, under-13s included, no consent); `email` only when the student's §2A preference is on, the student is 13+ and the 7-send sunset has not paused it | `qotd_daily_notify` (the 17:00 America/Chicago rule) |
| `study_plan_changed` | the student | every guardian for whom `guardian_view_decision(guardian, student) = 'allow'` at emit time: `in_app`; the student: nothing (they made the change); none when no guardian is visible (the event row is still the record) | `accountability_record_plan_change`, called by `calendar_write_version` for a student's `day_edit` version (`calendar_edit_day`, `calendar_move_block`); and the `student_study_profile` trigger `accountability_record_profile_change` (SCL-230) |
| `missed_plan_alert` | the student | the student: `in_app`, and `email` when 13+ (`marketing_opt_in_age_eligible`); every visible guardian: `in_app` | `accountability_record_day_outcomes` (the 18:00 America/Chicago rule) |
| `back_on_track` | the student | as `missed_plan_alert` | `accountability_record_day_outcomes` |
| `guardian_daily_digest` | the guardian | the guardian: `email` only, when `guardian_daily_digest_email_enabled` (§2A, default ON) | `guardian_daily_digest_notify` (the 18:00 America/Chicago rule) |
| `review_ask` | the asked person (a student or a guardian) | that person: `email` only, once ever, aged 18+, when their first in-app review ask is 3–14 days old with no response of any kind (owner brief "Review ask", Karl's Step 0 decisions 4–5, 2026-10-20) | `review_ask_email_notify` (run by the daily dispatch sweep, C6.2) |
| `lifecycle_reminder_due` | the student | nobody: no recipients and no channel. The row only records that the founding reminder was handed to Resend (`lyceon.reminder_due`), once per student, ever (C14A.4) | `lifecycle_claim` (run by the lifecycle send slots, C14A.4) |
| `lifecycle_diagnostic_unfinished`, `lifecycle_pro_no_plan`, `lifecycle_practising_free` | the student | nobody: no recipients and no channel. Each row records one behaviour trigger for one student, ever: due and waiting (`pending`), handed to Resend (`sent`), or acted on / out of its window before it went (`resolved`) (C14A.5) | `lifecycle_claim` (run by the lifecycle send slots, C14A.4) |
| `program_joined` | the student | every actively linked guardian: `in_app`, `email` (category `always`); the student: nothing (they pressed Join); once per seat, in the claim's transaction (SCL-293, 2026-12-30) | `claim_program_seat`, through `emit_program_notices` |
| `program_seat_student` | the student | the student: `in_app`, `email` (category `always`); once per seat and stage (`14`, `7`, `2`, `ended`). The warnings are not written while the student's own plan runs, and expire at the program's end (SCL-293, 2026-12-30) | `emit_program_notices`: the daily billing-lapse job (warnings), the `program_members` trigger (`ended`) |
| `program_seat_parent` | the student | every actively linked guardian: `in_app`, and `email` (category `governed`); read from `guardian_links`, because the access gate stops answering for an ended seat; same stages, expiry and occasion | as `program_seat_student` |

Not event types (see §0.4): the guardian consent request, the deletion-scheduled email and the guardian link INVITE (the student's current code, sent to an address with no profile row; `sendGuardianLinkInviteEmail`, keyed on student id + code issue time + a hash of the address) are direct sends.

The two practice-test rows are Brief 14 Step 5 (Doc 05F §8.1), added 2026-09-27. The student is
both subject and sole recipient: a practice test is the work, and Doc 01 §38.1 gives a guardian
aggregates rather than the student's nudges — there is no guardian message row at either kind.
The CHANNEL SPLIT is a judgement the brief did not rule on and the owner may reverse in one line:
the day-before notice carries `email` because it is time-critical and a bell nobody opens is not a
notification, and the week-ahead notice does not, because §12.2 says minimise contact on a minor's
surface and the student sees the week when they open the calendar. It is one `jsonb_build_array`
in `calendar_emit_exam_notification` plus this row.

The two POST-EXAM rows are SCL-191, added 2026-09-30. The SUBJECT is the student on both — the
student is who the notification is about, and `subject_profile_id` is what the account-deletion
cascade follows — while the RECIPIENT differs, because the two rows ask two different questions.
The score is the student's, so the student is asked for it. The money is the payer's, so the payer
is asked about it: Doc 01 §36.4 already prompts a paying guardian "you are still paying for this
student's subscription — keep or cancel?", and this is the same question at a different moment.
On a SELF-PAID subscription those are one person, and `exam_score_renewal_emit`'s caller
(`noticesFor` in `server/services/exam-score-renewal/job.ts`) sends the score prompt ONLY, so a
student does not get two emails on the same morning about the same sitting. On the `billing_cycle`
anchor there is no sitting, so only `renewal_decision_requested` is sent (owner ruling 2026-09-30
#1). A guardian NEVER receives `exam_score_report_requested`: Doc 01 §38.1 gives a guardian
aggregates rather than the student's own SAT result.

The DAILY-QUESTION row is the owner ruling on #1166 (Karl, 2026-10-09) item 1: "the QOTD daily
reminder is a notification, not a separate flow". One event per student per America/Chicago day,
source id `<student id>:<YYYY-MM-DD>`, emitted by the rule `qotd_daily_notify`, which the cron job
`/api/internal/qotd-daily-email` runs only in the 17:00 Chicago hour, for every student who has
answered no question that day while a question is scheduled. The in-app row needs no consent; the
email row is the opt-in channel, decided by §2A. On the one day the student's last 7 delivered daily
emails all went unanswered, the email is the "paused" notice (`email_variant = paused_notice`) and the
student's email is paused until they resume or turn it on again; the in-app reminder continues. It
replaced a parallel lane (its own send ledger `qotd_email_sends`), which the same migration drops: the
ledger here already guarantees one per student per day (C5.1, C5.2, C1.2's unique constraint).

The four ACCOUNTABILITY rows are the owner brief "Guardian accountability loop" (Karl, 2026-10-13). A
student-initiated plan reduction (a day's planned minutes going down by any means — cleared, a block
removed, a block moved off it — or a full-length test moved or removed) is recorded by the calendar's
single writer in the mutation's own transaction; the guardian sees it in-app at once and in that
evening's digest, aggregated per plan date (first "before" to last "after"). The missed-day rule runs
in the 18:00 Chicago job: two consecutive missed planned days (§14 `missed`; rest days and days with no
plan are not planned days) emit one alert, no other until a fresh run after the student studies, and
the first day with work after an alert emits one `back_on_track`. The digest is one email per guardian
per Chicago day, only when a visible student has a plan change, an alert, back on track, or a planned
day's completion to report. Every accountability payload carries `digest_date`, the Chicago day of the
digest that reports it (`accountability_digest_date`: before 18:00 that day, at or after 18:00 the
next). Changes to study days (as a count per week, never the mask), minutes per day and the
practice-test frequency ARE recorded, before → after, by the `student_study_profile` trigger
`accountability_record_profile_change` (kinds `study_days`, `daily_minutes`, `full_length_frequency`),
in the write's own transaction: SCL-230, approved by Karl 2026-10-13 (authorised; Doc 05F §16 not yet
amended). The digest reports each such kind once per day, first "before" to last "after", and drops it
when the day ended where it began. Rulings on #1223 (Karl, 2026-10-13): a partial day is not missed;
completion alone is reportable (a daily email on planned days, which the guardian can turn off); day
regenerate / reset to auto are not recorded; the completion line reads "today so far"; the guardians
of an under-13 student receive the same notices under the same rule (the recipient rule never reads
the student's age — only the student's own email channel does). The digest carries a signed
one-click unsubscribe (C2A.3). `student_plan_changed` (proposed in the question-header brief) is
superseded and not built: this loop is the only guardian plan-change mechanism.

*Violated if:* a `study_plan_changed` event has a message for its subject student, or for a guardian whose link is not active or whose student's entitlement is not active at emit time, or has an `email` row; a `study_plan_changed` event exists for a version whose `initiated_by` is not `student` or whose trigger is not `day_edit`; a `missed_plan_alert` or `back_on_track` event has an `email` row for an under-13 student or for any guardian, or a message for a guardian who is not visible; two `missed_plan_alert` events exist for one student with no `did_work` day evaluated between them; a `guardian_daily_digest` event has any recipient other than its subject guardian, any channel other than `email`, an empty `students` array, or exists for a guardian whose switch is off; two `guardian_daily_digest` events exist for one guardian and one Chicago day; a `review_ask` event has any recipient other than its subject, any channel other than `email`, a subject under 18, or a second event exists for one subject; a `qotd_daily` event has a message for any profile other than its subject student, has an `email` row for a student whose §2A preference is off or who is under 13, lacks the `in_app` row, or two `qotd_daily` events exist for one student and one `qotd_date`; a `guardian_linked` event has a message for any profile other than its student and the linking guardian, or the guardian lacks an `email` row, or the student has an `email` row; a `guardian_unlinked` event has any message for the profile recorded as `revoked_by_profile_id` on its link, or fewer than two rows (`in_app` + `email`) for the other party; a `full_length_week` or `full_length_tomorrow` event has a message for any profile other than its subject student, or a `full_length_week` event has an `email` row, or a `full_length_tomorrow` event lacks one; an `exam_score_report_requested` event has a message for any profile other than its subject student, or lacks either channel; a `renewal_decision_requested` event has a message for any profile other than its subject's `entitlements.payer_profile_id` (or the subject itself where that is NULL), or lacks either channel; a self-paid student receives both post-exam types for one occasion; or an event row exists whose type is not in this table.

**C2A.1 Channel preferences.** `public.notification_channel_preferences(profile_id FK → profiles(id) ON DELETE CASCADE, event_type, channel, enabled, updated_source, updated_at)`, primary key `(profile_id, event_type, channel)`, is the notification system's one switch store. Its CHECK admits exactly `(qotd_daily, email)` and `(guardian_daily_digest, email)`: every other (type, channel) is fixed by its emitting function (§2.3), so a row for one would be a switch nothing reads. For `qotd_daily` a missing row means OFF (an opt-in, owner ruling on #1166, 2026-10-09, items 1–2). For `guardian_daily_digest` a missing row means ON (owner brief 2026-10-13: "default on"), and that default has one definition, `guardian_daily_digest_email_enabled(guardian)`.
*Violated if:* the CHECK admits any other pair; an emitting function other than `qotd_daily_notify` and `guardian_daily_digest_notify` reads the table; `qotd_daily_notify` emits an `email` row without an `enabled` row; or `guardian_daily_digest_notify` emits for a guardian whose row says `enabled = false`.

**C2A.2 One writer per switch.** Only `public.set_qotd_daily_email(student, enabled, source, consent_version, now)` writes the `qotd_daily` pair, and only `public.set_guardian_daily_digest_email(guardian, enabled, now)` writes the `guardian_daily_digest` pair (amended 2026-10-13); the latter refuses a profile that is not a live guardian (`42501`), and its one caller is the guardian-only `PUT /api/guardian/notification-preferences/daily-digest`. For the `qotd_daily` pair: The Home prompt's "Yes" (`set_qotd_email_consent`), Settings → Notifications' one toggle "Daily question email" (`PUT /api/qotd/email-preference`), the signed unsubscribe link and the paused email's resume link all call it. Turning the email ON requires a 13+ student and, when the state changes, a consent version, and writes a `marketing_consent_log` row (`purpose = qotd_daily_email`, with that version); turning it OFF writes the withdrawal row and also stops the Home prompt (`never_ask`, owner ruling 4). The resume link only lifts a pause; it never turns the email on.
*Violated if:* any `pg_proc.prosrc` other than `set_qotd_daily_email` and `set_guardian_daily_digest_email` contains an INSERT into or UPDATE of the table, or the guardian writer names `qotd_daily`; a student can change the guardian pair; any TypeScript file writes it; an under-13 can be turned on; an off→on change writes no versioned consent row.

**C2A.3 Unsubscribe.** A `qotd_daily` email carries a signed, single-purpose, non-expiring one-click unsubscribe link (`/api/public/qotd-email/unsubscribe`, HMAC token naming the student and the action) in the footer and in `List-Unsubscribe` / `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 2369 / RFC 8058). The dispatcher builds the links and reads the day's stem at send time (`server/lib/notifications/qotd-daily-send-context.ts`); neither is stored. Transactional types carry no unsubscribe: they are not opt-in.
A withdrawal takes effect at once: the dispatcher re-reads the preference (and 13+ eligibility) before sending a queued `qotd_daily` email and fails it, without retry, when the email is off; an email whose day has passed is dropped by its event's expiry (C6.7). The sunset pause is recorded when the rule emits the paused notice.
**The guardian digest's unsubscribe** (Karl's ruling 5 on #1223, 2026-10-13). A `guardian_daily_digest` email carries the same kind of signed, single-purpose, non-expiring one-click link (`/api/public/guardian-digest-email/unsubscribe`, the same signing primitive `server/services/qotd/qotd-email-links.ts` with action `guardian_digest_unsubscribe`, so neither token works on the other's route) in the footer and in `List-Unsubscribe` / `List-Unsubscribe-Post`. Its POST turns the guardian's switch off through the one writer, `set_guardian_daily_digest_email` — the same write the Settings card makes. The dispatcher builds the link and re-reads the switch at send time (`server/lib/notifications/guardian-digest-send-context.ts`) and fails a queued digest, without retry, when the switch is off.
**The review ask's "Stop review requests"** (Karl's Step 0 decision 5, 2026-10-20). A `review_ask` email carries the same kind of signed, single-purpose, non-expiring one-click link (`/api/public/review-ask-email/stop`, the shared signing primitive with action `review_ask_stop`) in the footer and in `List-Unsubscribe` / `List-Unsubscribe-Post`. Its POST ends the review asks — in the app and by email — through `product_review_prompt_stop`, which records `last_response = 'stopped'` on `product_review_prompt_state`. The email is one-shot, so no §2A switch is added for it: the stop acts on the asks themselves, which is the only thing left to stop. The dispatcher re-reads the ask at send time (`server/lib/notifications/review-ask-send-context.ts`) and fails a queued `review_ask`, without retry, when the person has answered the ask in any way (reviewed, Trustpilot, feedback from the ask, Not now, closed, stopped) since it was queued.
*Violated if:* a sent `qotd_daily` email lacks either header; a sent `guardian_daily_digest` email lacks either header; a digest token changes the QOTD preference or a QOTD token the digest switch; a tampered or wrong-action token changes anything; a GET changes anything; a queued `qotd_daily` email is sent after its recipient turned the email off, or after its day; a sent `review_ask` email lacks either header, or a `review_ask_stop` token is accepted on another route or another action's token on it; a queued `review_ask` is sent after its recipient answered the ask.

**C2.4** `in_app` rows are delivered on insert: `status='delivered'`, `delivered_at = created_at`. The row is the delivery.
*Violated if:* an `in_app` row exists with `status <> 'delivered'` or `delivered_at IS NULL`.

**C2.5** `email` rows are inserted `status='queued'`, `attempts=0`, `provider_message_id IS NULL`, `sent_at IS NULL`.
*Violated if:* a freshly emitted `email` row has any other initial state.

---

## 3. Channel matrix

| channel | delivered by | terminal statuses | mutable by recipient |
|---|---|---|---|
| `in_app` | the row itself, read through `GET /api/notifications` | `delivered` | `seen_at`, `read_at`, `archived_at` |
| `email` | Resend, via the dispatcher | `delivered`, `bounced`, `complained`, `failed` | none (email rows are never in the feed) |

**C3.1** `GET /api/notifications` returns only `channel='in_app'` rows. It has two views of those rows, selected by `?archived`: the inbox (`archived_at IS NULL`, the default) and the archive (`archived_at IS NOT NULL`, `?archived=true`). A row is in exactly one view at a time; `archivedAt` is on every item. The same recipient rule and the same keyset cursor apply to both views. (Owner brief 2026-09-15 Part B1: `archived_at` existed but was unreachable from the UI.)
*Violated if:* any item in the feed response corresponds to a row with `channel='email'`; an archived row appears in the inbox view or an unarchived row in the archive view; a value other than the literals `true`/`false` is accepted for `archived` (`z.coerce.boolean` would read `"false"` as true).

**C3.2** Seen, read and archived are three columns and three acts. Opening the /notifications page (or the bell) marks rows SEEN (`POST /mark-all-seen`); READ is explicit — opening an item, its "Mark as read" control, or `POST /mark-all-read`, which stamps `read_at` (and `seen_at` where unset) on the recipient's unread, unarchived in_app rows only and returns the count; archiving is a per-row `PATCH {archived:true}`. Nothing on these surfaces deletes a row.
*Violated if:* opening the page sets `read_at`; mark-all-read touches an archived row or another recipient's row; any of these surfaces issues a DELETE.

---

## 4. Status lifecycle

Legal transitions. Anything not listed is illegal; an illegal transition requested by a webhook is **recorded and ignored** (§7), never applied.

| from | to | actor | evidence written |
|---|---|---|---|
| `queued` | `sent` | dispatcher, on a 2xx from Resend | `sent_at`, `provider_message_id`, `attempts+1` |
| `queued` | `queued` | dispatcher, on a non-2xx / transport failure | `attempts+1`, `last_error` |
| `queued` | `failed` | dispatcher, when `attempts` reaches `NOTIFICATION_EMAIL_MAX_ATTEMPTS` (5) after a failure | `attempts`, `last_error` |
| `queued` | `queued` | dispatcher, quiet-hours deferral (C6.6) — NOT an attempt | `not_before` only; `attempts` and `last_error` unchanged |
| `queued` | `failed` | dispatcher, the event has expired (C6.7) or a deferral would pass its expiry — never sent, never retried | `attempts+1`, `last_error` = `expired: not sent` / `expires_before_quiet_hours_end: not sent` |
| `sent` | `delivered` | webhook `email.delivered` | `delivered_at` |
| `sent` | `bounced` | webhook `email.bounced` | — |
| `delivered` | `bounced` | webhook `email.bounced` (asynchronous bounce) | — |
| `sent` | `complained` | webhook `email.complained` | — |
| `delivered` | `complained` | webhook `email.complained` | — |
| `sent` | `failed` | webhook `email.failed` | `last_error` |

**C4.1** A failed send never produces `status='failed'` before the cap, and never produces `status='sent'`.
*Violated if:* after a transport failure the row reads anything other than `queued` with `attempts` incremented by exactly one and `last_error` non-null (below the cap), or `failed` (at the cap).

**C4.2** A send that never happened and a send that failed are distinguishable at every point.
*Violated if:* a row with `attempts = 0` has `last_error IS NOT NULL`, or a row with `attempts > 0` and `status='queued'` has `last_error IS NULL`.

**C4.3** `status='sent'` implies `provider_message_id IS NOT NULL AND sent_at IS NOT NULL`; `status='delivered'` on an email row implies `delivered_at IS NOT NULL`.
*Violated if:* a row exists that contradicts either implication.

**C4.4** `bounced`, `complained`, and `failed` are terminal.
*Violated if:* a row leaves any of those statuses.

---

## 5. Idempotency

**C5.1** `event_id` is deterministic: `public.notification_event_id(event_type, source_id)` = the first 16 bytes of `sha256(event_type || ':' || source_id)` with the RFC 4122 version nibble set to 5 and the variant bits set to `10`. The TypeScript derivation in `server/lib/notifications/event-id.ts` produces the identical uuid.

THE EVENT TYPE BEING IN THE HASH IS LOAD-BEARING, not incidental. It is what lets ONE source row
carry several independently-idempotent notifications: the `guardian_linked` and `guardian_unlinked`
ids for one link row, and the `full_length_week` and `full_length_tomorrow` ids for one exam block.
A design that put the distinction in the payload instead (`{"kind": ...}`) would derive one id per
source row, and every notification after the first would be swallowed by the ON CONFLICT of C5.2 —
silently, because a swallowed replay and a swallowed second message are the same no-op. That is why
the owner's 2026-09-26 ruling on Brief 14 Step 5 was "two event types, not one with a kind in the
payload", and it is the plant behind gate `Z-64` in `scripts/ci/calendar-writer-gates.sql`.

*Violated if:* for any `(event_type, source_id)` the SQL and TypeScript results differ, or two calls with the same inputs differ; or two event types derive one id for one source id.

**C5.2** Emit is a no-op on replay: calling `emit_notification_event` twice with the same `p_event_id` leaves event and message counts unchanged (`ON CONFLICT DO NOTHING` on both inserts).
*Violated if:* the second call raises, or any count changes.

**C5.3** Every send carries `Idempotency-Key: <message_id>` so a retried send of the same row cannot produce two emails within Resend's window.
*Violated if:* a captured request to the transport lacks the header or its value differs from the row's `message_id`.

**C5.4** Webhook processing is idempotent under at-least-once delivery: a second delivery with the same `svix-id` changes nothing and returns 2xx.
*Violated if:* replaying a verified webhook changes any `notification_messages` column or inserts a second `notification_delivery_events` row.

---

## 6. Dispatch

**C6.1** Timeliness comes from the inline path: after the mutation's transaction commits, the request awaits `dispatchQueuedMessages({ eventId })` for that event before responding. It is not fire-and-forget.
*Violated if:* the redeem handler responds before the dispatcher promise settles (observable: a transport stub that resolves late sees the response first), or the dispatcher call is not awaited.

**C6.2** The daily sweep (`GET /api/internal/notification-dispatch-sweep`, CRON_SECRET-gated, `vercel.json` `0 14 * * *` = 09:00 CDT / 08:00 CST since 2026-10-09; was `30 4`) is a backstop for orphaned `queued` rows, the ONE retry path for every event type except `qotd_daily`, `program_seat_student` and `program_seat_parent`, and the path that delivers emails quiet hours postponed (C6.6). The design does not depend on it for timeliness. The 17:00 America/Chicago QOTD run dispatches `qotd_daily` rows only (owner ruling, Karl 2026-10-09, schedule audit Step 2 item 3(3)). The 18:00 America/Chicago accountability run (`GET /api/internal/guardian-daily-digest`, `vercel.json` `0 23 * * *` and `0 0 * * *` with a Chicago-hour guard; owner brief 2026-10-13) dispatches the three types it creates — `missed_plan_alert`, `back_on_track`, `guardian_daily_digest` — and nothing else. `study_plan_changed` has no email row. Since 2026-10-20 the sweep first runs `review_ask_email_notify` (the review ask's one follow-up email; owner brief "Review ask"), then dispatches, so those emails go out in the same run, after quiet hours; a failure of the rule is logged and the dispatch still runs. From 2026-10-21 (SCL-239) it also ran the founding reminder rule; since the same day's owner rulings on #1284 (SCL-240) it runs no lifecycle email at all, which moved to its own route and send slots (C14A.4). Since 2026-12-30 (SCL-293) the daily billing-lapse job also dispatches `program_seat_student` and `program_seat_parent`, and nothing else, so both runs retry those two; it also sends the "ended" notice of a seat that a student's claim of a new one closed, which the claim itself does not dispatch.
*Violated if:* no code path dispatches an event's messages outside the sweep; the QOTD run sends an email of any other type; or the accountability run sends an email of a type it does not create.

**C6.3** The dispatcher selects only `channel='email' AND status='queued' AND attempts < NOTIFICATION_EMAIL_MAX_ATTEMPTS AND (not_before IS NULL OR not_before <= now)`, optionally narrowed to one event or one event type. The predicate has one definition, `public.notification_dispatch_queue(p_now, p_limit, p_max_attempts, p_event_id, p_event_type)`.
*Violated if:* the transport is invoked for a row outside that predicate.

**C6.4** The dispatcher resolves the recipient address from `profiles.email` for `recipient_profile_id` and never from the payload.
*Violated if:* `payload` contains an email address, or the transport receives an address that is not `profiles.email` of the recipient.

**C6.5** Race closure: if a delivery webhook arrives before the dispatcher has written `provider_message_id`, the event is stored `unmatched` (`message_id IS NULL`, `applied_at IS NULL`); when the dispatcher records the send, pending events for that `provider_message_id` are applied in `occurred_at` order in the same transaction.
*Violated if:* a webhook recorded before the send record leaves the row at `sent` after the send record commits.

**C6.6 Quiet hours** (owner ruling, Karl 2026-10-09, schedule audit Step 2 item 2). No student- or guardian-facing email is delivered between 21:00 and 08:00 America/Chicago (the window is `[21:00, 08:00)` Chicago wall-clock time, resolved through the IANA database, so exact in CST and CDT). An email due in the window is deferred to the next 08:00 America/Chicago, never dropped. The guard lives in the shared sender, `transport.ts`: every send names an `audience` (`student_or_guardian` | `user_triggered` | `ops`, `packages/shared/src/notifications-schema.ts`); a `student_or_guardian` send in the window goes to Resend with `scheduled_at` = the next 08:00 Chicago. The dispatcher defers its rows before that point: the row stays `queued` with `not_before` = the next 08:00 Chicago (`public.defer_notification_send`), which is not an attempt, and is re-read (expiry, address, preference) when it is picked up. Exempt: `user_triggered` (the guardian link invite a student sends; the deletion-scheduled email carrying the recovery link) and `ops` (the owner's alerts). Supabase Auth mail (password reset, sign-up confirmation) never passes through this lane (§0). The deletion-completed notice is NOT exempt; its job runs at 15:00 UTC and does nothing inside the window.
*Violated if:* a `student_or_guardian` send leaves the transport inside the window without `scheduled_at`; a notification email is sent inside the window; a deferral increments `attempts` or sets `last_error`; a deferred row is dispatched before its `not_before`; or a `user_triggered`/`ops` send is held.

**C6.7 Expiry** (owner ruling, Karl 2026-10-09, schedule audit Step 2 item 3(1)). The emitter sets `notification_events.expires_at` when it creates a time-sensitive event: `full_length_week` / `full_length_tomorrow` at the start of the test day in the plan date's zone (`calendar_emit_exam_notification`); `qotd_daily` at the end of its America/Chicago day (`qotd_daily_notify`); `missed_plan_alert`, `back_on_track` and `guardian_daily_digest` at the end of their digest's America/Chicago day (added 2026-10-13: a summary of today is worthless tomorrow); `review_ask` seven days after it is queued (added 2026-10-20: a follow-up weeks late is not a follow-up); the 14, 7 and 2 day `program_seat_student` and `program_seat_parent` warnings at the program's end (added 2026-12-30), and the seat trigger moves that up to now when the seat ends first. Every other type, `study_plan_changed` included (it has no email), is NULL (no expiry). The dispatcher fails an email whose event has expired, or whose quiet-hours deferral would land at or after its expiry, with a cap of one (never retried), and logs `dispatch_expired` with ids and the type only. This is the only staleness mechanism; it replaced the QOTD-only day comparison in `qotd-daily-send-context.ts`.
*Violated if:* an email is sent at or after its event's `expires_at`; an expired row is retried; or an exam reminder or `qotd_daily` event is created without `expires_at`.

---

## 7. Webhook receiver

**C7.1** Path `POST /api/webhooks/resend`, registered before `express.json()` with a raw body, CSRF-exempt by signature only.
*Violated if:* the handler receives a parsed body (observable: the handler's raw-body check fails), or the mount is after the JSON parser.

**C7.2** Verification before anything else: `svix-id`, `svix-timestamp`, `svix-signature` against `RESEND_WEBHOOK_SECRET` (`whsec_` base64 secret; signed content `${id}.${timestamp}.${body}`; HMAC-SHA256; constant-time compare against every `v1,` candidate; timestamp within ±300 s). A missing secret fails closed.
*Violated if:* any DB write occurs for a request whose signature is absent, malformed, expired, or wrong; or a request verifies when `RESEND_WEBHOOK_SECRET` is unset.

**C7.3** Response codes: 400 for unverifiable (do not retry), 200 for applied / duplicate / ignored / unmatched, 500 for a handler failure (provider retries).
*Violated if:* a signature failure returns 5xx, or a DB failure returns 2xx.

**C7.4** Mapping: `email.delivered → delivered`, `email.bounced → bounced`, `email.complained → complained`, `email.failed → failed`. `email.opened`, `email.clicked`, `email.sent`, and unknown types are acknowledged (200) and not recorded.
*Violated if:* an open/click event writes any row, or a listed type maps to a different status.

> **Amended 2026-11-02 (email send gate, C15.6; SCL-263):** `email.opened` and `email.clicked` are now recorded, once per svix-id, in `notification_delivery_events` with the recipient's profile (`record_email_engagement_event`); a recorded event answers 200 `applied`. The C7.4 status mapping is unchanged; an open or click never changes a message's status.

> **Amended 2026-10-07 (marketing lane, §14):** the receiver now reads the body as an envelope first, so a `contact.*` event (which has no `email_id`) is not rejected as malformed. `contact.updated` with `unsubscribed: true` and `email.complained` are recorded by the marketing lane (C14.5, C14.6); every other `contact.*` event is acknowledged (200) and not recorded, like the other untracked types. The C7.4 status mapping itself is unchanged.

**C7.5** Dedupe and effect are one transaction: `public.apply_notification_delivery_event` inserts the `provider_event_id` and applies the status change in one function call. "Claimed but not applied" is unrepresentable.
*Violated if:* the receiver writes the event id and the status in separate statements from application code, or a `notification_delivery_events` row with `message_id IS NOT NULL` has `applied_at IS NULL`.

---

## 8. Payload rule (non-negotiable)

**C8.1** `payload` holds identifiers and rendering parameters only. For `guardian_linked`: `{ "link_id": uuid, "student_display_name": text }` and nothing else. For `guardian_unlinked`: `{ "link_id": uuid, "student_display_name": text, "guardian_display_name": text }` and nothing else — never `revocation_reason`, which is free text often written by a minor and becomes student-readable under RLS the moment it is written. For `full_length_week` and `full_length_tomorrow`: `{ "block_id": uuid, "local_date": "YYYY-MM-DD" }` and nothing else — never `form_id`, which names a specific exam paper and would be content about the assessment sitting in a persisted, recipient-readable row, and which the notice does not need in order to say a practice test is coming. For `qotd_daily`: `{ "qotd_date": "YYYY-MM-DD", "current_streak": int, "email_variant": "daily" | "paused_notice" }` and nothing else — never the question's text, options or answer; the email reads the day's stem at send time. For `study_plan_changed` (2026-10-13): `{ "kind": "day_reduced", "student_first_name", "plan_date", "before_minutes", "after_minutes", "digest_date" }`, `{ "kind": "full_length_removed", "student_first_name", "plan_date", "digest_date" }` or `{ "kind": "full_length_moved", "student_first_name", "plan_date", "to_date", "digest_date" }`, and (SCL-230, approved 2026-10-13) `{ "kind": "study_days", "student_first_name", "before_days", "after_days", "digest_date" }`, `{ "kind": "daily_minutes", "student_first_name", "before_minutes", "after_minutes", "digest_date" }`, `{ "kind": "full_length_frequency", "student_first_name", "before_weekday", "before_interval_weeks", "after_weekday", "after_interval_weeks", "digest_date" }` — never a block id, a scope, a form id or the study-days mask. For `missed_plan_alert`: `{ "student_first_name", "missed_days", "last_missed_date", "digest_date" }`. For `back_on_track`: `{ "student_first_name", "back_on_date", "digest_date" }`. For `guardian_daily_digest`: `{ "digest_date", "students": [{ "student_first_name", "completion": { "planned", "completed" } | null, "plan_changes": [...the three change shapes without the name and digest date...], "missed_plan_alert": { "missed_days" } | null, "back_on_track": bool }] }`. For `review_ask` (2026-10-20): `{ "first_name", "audience": "student" | "guardian" }` and nothing else — never a rating, a review, feedback text or a date of birth. For `lifecycle_reminder_due` as written by PR 1 (2026-10-21): `{}`. For the four `lifecycle_*` types since PR 2 (2026-10-21): `{ "state": "pending" }`, `{ "state": "sent", "sent_at" }` or `{ "state": "resolved", "resolved_at" }` and nothing else; these are the only payloads ever updated in place, and only by `lifecycle_claim` and `lifecycle_release` (C14A.5). The minute figures are the per-block estimates both calendars already show (Doc 05F §15 `estimates`); the completion is §14's blocks completed, which a guardian already receives.
For `program_joined`: `{ "student_display_name": text, "program_name": text }` and nothing else — never the program's code or anything about its staff. For `program_seat_student` and `program_seat_parent`: the same two, plus `{ "stage": "14" | "7" | "2" | "ended", "last_day": "YYYY-MM-DD", "own_plan_continues": boolean }` and nothing else — never a price, a payment link or who ended the seat.
*Violated if:* a `program_joined`, `program_seat_student`, `program_seat_parent`, `guardian_linked`, `guardian_unlinked`, `full_length_week`, `full_length_tomorrow`, `qotd_daily`, `study_plan_changed`, `missed_plan_alert`, `back_on_track`, `guardian_daily_digest` or `review_ask` payload has any other key, or any payload contains question content, responses, tutor data, session detail, an email address, a token, a revocation reason, a form id, or a date of birth (Doc 01 §38.1/§38.2; Doc 01A §14).

**C8.2** Nothing addressed to a guardian carries more than aggregate/identity data.
*Violated if:* an email or in-app body rendered for a guardian recipient contains any of the §38.1 "no" categories.

---

## 9. Access rule (RLS + API)

**C9.1** `notification_messages`: `authenticated` may SELECT and UPDATE only rows where `recipient_profile_id = auth.uid()`; no INSERT or DELETE policy exists for `authenticated`; `anon` has no grant.
*Violated if:* as `authenticated` with `auth.uid() = A`, a SELECT returns a row with `recipient_profile_id <> A`, or an INSERT/DELETE succeeds; or any statement as `anon` returns rows or succeeds.

**C9.2** A recipient's UPDATE may change only `seen_at`, `read_at`, `archived_at`. A BEFORE UPDATE trigger raises `42501` when `current_user IN ('authenticated','anon')` and any other column differs between OLD and NEW.
*Violated if:* as `authenticated` an UPDATE that sets `status`, `attempts`, `provider_message_id`, `last_error`, `sent_at`, `delivered_at`, `recipient_profile_id`, `event_id`, `channel`, or `created_at` succeeds.

**C9.3** `notification_events` and `notification_delivery_events` have no policies; only `service_role` can read or write them.
*Violated if:* `pg_policies` lists a policy on either table, or a statement as `authenticated`/`anon` returns rows.

**C9.4** The API is recipient-scoped by the server: every handler in `server/routes/notifications.ts` reads the recipient from the authenticated session and never from the request. A `message_id` belonging to another recipient is answered 404, not 403.
*Violated if:* a request can name a recipient; or a PATCH on another recipient's `message_id` returns anything other than 404 or changes the row.

**C9.5** The guardian-visibility predicate `guardian_can_view_student` is NOT used for notification access. A guardian's message row is addressed to the guardian; self-scope covers it.
*Violated if:* any policy or handler on the notification tables references `guardian_can_view_student` or `guardian_view_decision`.

---

## 10. Logging and privacy

**C10.1** The transport logs through the structured logger with the recipient address redacted to first letter + domain (Doc 01A §14). It never logs subject, body, or the API key.
*Violated if:* a log line produced by `server/lib/notifications/*` contains an `@` address with more than one character before the `@`, an HTML fragment, a subject string, or a bearer token.

**C10.2** When `RESEND_API_KEY` is absent the transport returns a failure `Result`; it does not print the message.
*Violated if:* any `console.*` call exists under `server/lib/notifications/` or `server/routes/notifications.ts` / `server/routes/resend-webhook.ts`.

---

## 11. Retention rule

**C11.1** `in_app` message rows are retained 90 days from `created_at`; `email` message rows and `notification_delivery_events` rows are retained 90 days from `created_at` / `received_at`. `notification_events` rows are retained until their last message is gone. An event that never had a message (the four `lifecycle_*` types, C14A.4–C14A.5, added 2026-10-21) is deleted by the same sweep once older than the window, like any event (the sweep selects events by `created_at`). This matches the Doc 01 §5.1 authentication-event tier (90 days). `docs/Spec` has no notification retention rule; the gap is filed as a PROPOSED SCL.
*Violated if:* the SCL entry is absent from `docs/SpecAudit/SPEC_CHANGES_LOG.md`, or a retention sweep deletes rows younger than 90 days.

**C11.2** The sweep (Phase 2, landed 2026-09-15; orphan branch added 2026-09-16). The window has ONE definition: `public.notification_retention_days()` (90). `public.sweep_notification_retention(p_batch_size)` is ONE function, ONE transaction, ONE cutoff derived once from that window, with two branches:
- **Parent path.** `notification_events` rows with `created_at` older than the window, oldest first, at most `p_batch_size` per call. Messages and the delivery events attached to them are removed by the FK cascades — there is deliberately no separate delete of `notification_messages` or of matched delivery events (a second delete path for a row that has a parent would be a second derivation of the same rule). A child's own age never overrides its parent: a matched delivery event whose parent event is inside the window survives whatever its `received_at`.
- **Orphan path.** `notification_delivery_events` rows with `message_id IS NULL` (the §6.5 `unmatched` class: a webhook that never matched, or that arrived after its message was swept) have no parent to cascade from. They are aged on their own `received_at` against the same cutoff, oldest first, at most `p_batch_size` per call. Without this branch the sweep would manufacture orphans — every late webhook for a swept message would persist for ever. These rows carry provider ids, an event type, timestamps and an outcome, no personal data, which is why the same window applies and no separate policy is needed.

The batch bound applies per branch, not as a shared budget: a large event backlog must not starve orphan cleanup. The function returns `(deleted_events, deleted_messages, deleted_orphan_delivery_events, cutoff)`. `server/lib/notifications/retention.ts` calls it with `NOTIFICATION_RETENTION_SWEEP_BATCH_SIZE`; `GET /api/internal/notification-retention-sweep` (CRON_SECRET-gated, 404 otherwise) is the scheduled entry point, registered in `vercel.json` (`0 5 * * *`). It is a Vercel cron, not `pg_cron` (production runs exactly two `pg_cron` jobs, `exam-abandonment-sweep` and `projection-refresh-outbox-drain`, per the owner's report of 2026-10-09; this clause used to say `pg_cron` was unused).
*Violated if:* a second literal window appears anywhere, or the sweep body derives the cutoff more than once (the PG suite asserts the body contains no `90` and exactly one call to `notification_retention_days()`); a second sweep function exists; a delete path for `notification_messages` or for matched delivery events exists outside the cascade; either branch deletes a row younger than the window; a matched delivery event is deleted while its parent event is inside the window; a call deletes more than `p_batch_size` events or more than `p_batch_size` orphans; the endpoint answers anything but 404 without the secret.

**C11.3** Every sweep run is logged, zero-deletion runs included: `retention_sweep_completed` with `deletedEvents`, `deletedMessages`, `deletedOrphanDeliveryEvents`, `cutoff` and `batchSize`. A run that deletes zero on BOTH branches still emits the line. A run that deleted nothing and a run that never happened must be distinguishable from the logs alone, because cron registration cannot be read from tooling (owner brief 2026-09-15 Part A2) — the absence of this line over a day is the signal that the job is not running. A failure logs at error and returns 500; it is never swallowed.
*Violated if:* a sweep call returns without emitting the line, or the line omits either count or the cutoff.

---

## 11A. Do-not-contact rule (suppression)

**C11A.1** THE LIST IS THE PROVIDER'S. A do-not-contact request is honoured by adding the address
to Resend's team suppression list — one `POST /suppressions`. There is no local table of
suppressed addresses, no hash of one, and no secret. Resend applies its list to every send the
team makes, across every domain and subdomain, whether the send arrives by REST or through the
SMTP relay, which is why it also covers the mail Supabase Auth sends (password reset, email
change, confirmation). A second copy of that enforcement in this codebase could only disagree
with it, and hashing an address locally protects nothing while the provider holds the plaintext.
*Violated if:* any table, column or file in this repository stores a suppressed address or a
value derived from one; or a module other than `server/lib/notifications/transport.ts` calls the
provider's suppression endpoints.

**C11A.2** ORDERING IS THE MECHANISM. The completion notice is sent BEFORE the suppression call,
inside the same per-request step of `executeDueDeletions` (step 6 then step 7). Because Resend's
list applies to transactional sends, suppressing first would have the provider swallow the one
message that confirms the deletion to the person who asked for it. There is no bypass to build
and none to configure; the order is the whole design.
*Violated if:* the suppression call precedes the completion notice for the same request, or is
moved to a place where a later notice for that request could follow it.

**C11A.3** THE DATABASE DECIDES WHETHER IT WAS ASKED FOR. The executor reads
`deletion_request_log.suppression_requested` and calls the provider only when it is true, and
`public.record_deletion_suppression_outcome(log_id, status)` also carries
`AND suppression_requested = true`, so no caller can record an outcome — or manufacture a
suppression — against somebody who never requested one.
*Violated if:* the provider call is made without reading that column, or the writer's guard is
removed.

**C11A.4** A FAILURE NEVER FAILS THE DELETION. The deletion is committed before step 7 runs and
the erasure is the legally meaningful act, so a provider failure records
`deletion_request_log.suppression_status = 'failed_manual'`, pages at error severity with the
stable event name `DELETION / suppression_failed_manual`, and leaves the deletion complete. The
retry sweep at the top of every executor pass re-attempts every request whose
`suppression_status IS DISTINCT FROM 'applied'` — both a known failure and a row whose outcome
write never landed — until Resend accepts. A row that reached `'applied'` is never re-sent.
*Violated if:* a suppression failure raises into the deletion, is silent, or leaves nothing for
the sweep; or the sweep re-suppresses a row already `'applied'`.

**C11A.5** WHO HONOURS IT, AND WHO MUST NOT CONSULT IT. Resend honours it, for everything. The
**dispatcher** therefore does NOT re-check it before sending — that check was removed, and adding
one back is a violation of C11A.1. **Registration does not consult it and does not clear it**:
refusing a suppressed address at signup would make the signup form answer "was this address once
deleted", and clearing it silently would treat signing up again as unambiguous consent to be
contacted when the original request may have come from a parent.
*Violated if:* `server/lib/notifications/dispatch.ts` gains a suppression check; or any
registration or signup path reads, writes or clears the suppression list.

**C11A.6** IT IS SURFACED, AND THE SUBJECT CAN LIFT IT. SCL-090 as ruled 2026-09-17: keep the
suppression, surface it, one click to clear. `GET /api/account/email-suppression` reports whether
the authenticated account's own address is suppressed and with what origin;
`POST /api/account/email-suppression/clear` removes the entry and records affirmative re-consent
as one `audit_logs` row (`action = 'email_suppression_cleared'`, actor and target both the
subject, metadata only). The address on both routes comes from the authenticated session's
profile and never from the request, so neither route is an oracle for "was this address once
deleted" nor a way to un-suppress somebody else. Only a `manual`-origin entry is clearable: a
bounce or a spam complaint is not a do-not-contact request, and clearing one would not be consent.
`deletion_request_log` is deliberately NOT written by the clear path — `suppression_status` stays
`'applied'`, which is the value the retry sweep skips, so lifting a suppression survives the next
nightly pass and the settings route stays out of the evidence universe entirely (plan v4 §2).
*Violated if:* either route takes the address from the request body or query; a `bounce` or
`complaint` entry is cleared from the account surface; a clear succeeds without the `audit_logs`
row being attempted; or the clear path writes to any `deletion_*` table.

WHY THIS MATTERS MORE THAN IT LOOKS. Because Resend's list covers Supabase Auth's mail too, a
student who deleted with suppression and later signs up again cannot receive a **password reset**
— not merely a product notification. Without C11A.6 that person is locked out of account recovery
with nothing in the product to explain why.

---

## 12. Sender, environment, and tracking

**C12.1** Sender is `NOTIFICATION_FROM_EMAIL` (`notifications@lyceon.ai` in production, owner ruling on #1166 item 5, 2026-10-09: lyceon.ai and send.lyceon.ai both verified in Resend with sending enabled; was `notifications@send.lyceon.ai`), read from the environment, never hard-coded.
*Violated if:* a literal sender address appears in `server/lib/notifications/*`.

**C12.2** `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `NOTIFICATION_FROM_EMAIL` are declared in `packages/shared/src/env.ts` and checked at startup by `validateEnvironment()` in `apps/api/src/env.ts` (fatal in production when missing).
*Violated if:* production boots with any of the three unset, or the names are absent from the shared schema.

> **Amended 2026-11-02 (C15.5; SCL-263):** governed and milestone emails are sent from `NOTIFICATION_TRACKED_FROM_EMAIL` (a sender on lyceon.ai, where Resend's domain-level open and click tracking is on); every other email stays on `NOTIFICATION_FROM_EMAIL`. Unset, the tracked sender falls back to `NOTIFICATION_FROM_EMAIL` with a warning. C12.3 still holds for the request body: tracking is a domain setting, never a per-message option.

**C12.3** Open and click tracking stay off: the send request body contains no tracking option and no per-message tag or header that enables it.
*Violated if:* a captured request body to `/emails` contains a `tags` entry or header enabling open/click tracking.

**C12.4** Every send carries `Reply-To` = `SUPPORT_EMAIL` from `packages/shared/src/support-contact.ts`, set in `transport.ts` — the one place Resend is called — so every message inherits it and no caller overrides it. `NOTIFICATION_FROM_EMAIL` is send-only with no inbox; a reply belongs with support. Deletion notices reply to support as well (an account-recovery question is a support question; `PRIVACY_EMAIL` is the data-rights channel for the privacy policy and data-rights copy, not a reply target). (Owner brief 2026-09-16 Part A.)
*Violated if:* a captured send lacks `reply_to`; the value is a literal rather than the shared constant (the proving test swaps the constant and expects the header to follow); a caller sets its own reply-to; or a `support@`/`privacy@`/`legal@`/`hello@`/`contact@lyceon.ai` literal exists outside `support-contact.ts`.

**C12.5** Every send carries a sender display name chosen by the email's category: `From:` = `<name> <NOTIFICATION_FROM_EMAIL>`, built in `transport.ts` from the one map in `packages/shared/src/email-sender.ts` — "Lyceon Question of the Day" (`qotd`), "Lyceon Study Plan" (`study_plan`), "Lyceon for Parents" (`guardian`), "Lyceon" (`general`: account, deletion, billing, security, ops). The address is the same for every category. Each template chooses its category per email, by recipient (a guardian copy is `guardian`, a student copy is not). Names pass through `sanitizeSenderName` (no `<`, `>`, `"`, line breaks or control characters); an unknown or missing category is sent as "Lyceon". Every template also declares an inbox preview line, inserted as the hidden first text of its HTML. The QOTD daily subject always starts with "SAT Question of the Day" (streak version at 2+ days) and its subject and preview are built only from the question's section, domain, difficulty and stem plus the student's streak. (Owner brief and rulings, Karl 2026-10-14.)
*Violated if:* a captured `from` is a bare address or names a category other than the template's; a name in the header carries `<`, `>`, `"` or a line break; an unknown category is not sent as "Lyceon"; a template's preview is not the first text in its HTML; or a QOTD subject or preview carries anything from the options, answer or explanation. Proved by `tests/ci/email-sender-names.contract.test.ts` and `scripts/ci/email-sender-names.mutations.sh` (E1–E9).

---

## 13. Falsification summary

| Clause | Proving test |
|---|---|
| C1.3 | `tests/ci/notifications.pg.ci.test.ts` — cascade positive + `NO ACTION` negative control |
| C2.1, C2.3 | fan-out: one `guardian_linked` → exactly three rows |
| C2.2 | rollback leaves zero rows |
| C5.1 | SQL vs TypeScript `event_id` parity |
| C5.2 | double emit, counts unchanged |
| C4.1, C4.2 | transport failure → `queued`, `attempts=1`, `last_error` set |
| C5.3, C12.3 | captured transport request has `Idempotency-Key` = `message_id` and no tracking fields |
| C7.2, C7.3, C7.4, C5.4 | valid signature applies; invalid returns 400 and writes nothing; replay is a no-op |
| C9.1, C9.2, C9.3 | `SET ROLE authenticated` / `anon` with `auth.uid()` fixtures |
| C0.2, C0.3, C10.2 | grep clauses, run in the same suite |
| C3.1 (archive view), C3.2, C9.4 for the page's routes | `tests/ci/notifications-retention-page.pg.ci.test.ts` — inbox excludes archived rows and `?archived=true` returns only them with `archivedAt`; `archived=yes` is 400; PATCH archive moves a row between the views; mark-all-read stamps read+seen on unread inbox rows only (archived and other recipients untouched) and returns the count; mark-all-seen sets `seen_at` and not `read_at`; an outsider reads an empty inbox and archive and marks zero; the archive view paginates on the same cursor |
| C11.1, C11.2, C11.3 | same file — `notification_retention_days()` = 90 and the sweep body carries no literal window; an event at 91 days is deleted with its 3 messages and its delivery event (message count asserted), one at 89 days survives; a known 5-event fixture returns 3/9 with a cutoff within a minute of now−90d; a zero-deletion run emits `retention_sweep_completed` with counts 0 and a cutoff (asserted on the captured log, not the return value); batch size 2 over 5 eligible rows deletes the two oldest per call; batch size 0 raises `22023`. Orphan branch (2026-09-16): an orphan at 91 days is deleted and counted, one at 89 days survives; a matched delivery event at 120 days goes by the cascade with the orphan count at 0 (and stays green when the orphan branch is mutated out — the parent path does that work); a matched delivery event with a 1-day-old parent survives a 200-day `received_at`; a zero-deletion run logs both counts at 0 with the cutoff; batch size 2 over 5 events + 5 orphans deletes the two oldest of each, and `batchFull` is true when only the orphan branch hits its bound; the body derives the cutoff exactly once |
| C12.4 | `tests/ci/notifications.reply-to.contract.test.ts` — `reply_to` present with the unchanged body keys and no tracking fields; the header follows a swapped constant (module mock); `git grep` finds no contact literal outside the constant file; the rendered Privacy Policy page carries `PRIVACY_EMAIL` and never `SUPPORT_EMAIL`, the Terms and Legal hub the reverse |
| C0.4, C0.5 | `tests/ci/notifications.direct-sends.test.ts` — row-derived keys, sender, links, no tracking, Result on failure, all four call sites wired |
| C0.6 | `tests/ci/deletion-completed-notice.pg.ci.test.ts` — real migrations on a throwaway Postgres: the `profiles` read precedes every RPC (asserted by call order); a failed RPC and a rolled-back SQL transaction each send nothing and leave the row `pending`; a rejected send leaves the deletion committed and the next account in the batch completes (two attempts, no retry); the raw address is absent from every captured log line while its redacted form is present; a second cron pass sends nothing |
| C1.1, C2.2, C2.3, C5.1, C5.2, C8.1 for `guardian_unlinked` | `tests/ci/guardian-unlinked.pg.ci.test.ts` — student revoke → guardian only; guardian revoke → student only; LY003 emits nothing and is 409; non-party student is 404; rollback leaves zero rows; `revocation_reason` absent from every payload and rendered template; ids distinct from `guardian_linked` for the same row |
| C3.2 on the client (page + shells) | `client/src/pages/notifications.test.tsx` — full title and body rendered, cursor pagination, archived items only when asked, mark-all-seen once on arrival and never read, archive moves the row to the archived view, read is explicit (item open / Mark as read / Mark all as read), heading focus, labelled controls, absolute time behind the relative label, polite live region; `client/src/components/layout/shells.notification-bell.test.tsx` gate 3 — the page renders inside GuardianShell for a guardian and AppShell for a student, is registered in App.tsx behind RequireRole, and the bell links to it |
| C11A.1 – C11A.6 | `tests/ci/deletion-phases-235.pg.ci.test.ts` — P2.1 the notice reaches the provider before the suppression call (the sequence, against a fake that enforces its own list), P2.2 the call is made only when `suppression_requested`, P2.3 a failure records `failed_manual`, pages once and the deletion still completes, P2.4 the sweep rescues both a failed and a status-less row and stops at `applied`, P2.5 clearing calls `DELETE /suppressions/{address}`, records re-consent, and refuses a `complaint`-origin entry |
| C14.1 – C14.9 | `tests/ci/marketing-email-sync.pg.ci.test.ts` (S1–S7, W1–W5, D1, L1) and `tests/ci/marketing-email-sync.plan.test.ts`; C14.8 also `tests/ci/deletion-completed-notice.pg.ci.test.ts` A4.1. Every guard is planted by `scripts/ci/marketing-email-sync.mutations.sh` and must turn its test red by name |
| C1.1, C2.3, C2A.1 – C2A.3, C5.1, C8.1 for `qotd_daily` | `tests/ci/home-qotd.pg.ci.test.ts` A6/A7 — in-app for a student who never consented and for an under-13; email only with consent; never email for an under-13 even with the row on; one event, one in-app, one email and one send per student per day across both evening crons, a rerun and two racing rule calls; the sunset from the ledger; Idempotency-Key = message id; payload keys exactly three; the toggle, the prompt and the unsubscribe link change one preference; the catalog shows one writer. `client/src/pages/settings.test.tsx` — the toggle. Planted by `scripts/ci/home-qotd.mutations.sh` (H8, H11, N1–N6) |
| C1.1, C2.2, C2.3, C2A.1, C2A.2, C5.1, C6.2, C6.7, C8.1 for the four accountability types | `tests/ci/guardian-accountability.pg.ci.test.ts` — R1–R7 each recorded trigger (clear, remove one by one, move off a day, move and remove a full-length) through the real writers, the guardian in-app only, nothing to a student, nothing to an unlinked or revoked guardian; SAT dates, target score, Regenerate, day regenerate/reset and the weekly re-plan record nothing; M1–M5 the missed-day rule (one alert per run, rest days ignored, no repeat until a fresh run, back on track once, a rerun is a no-op); J1–J9 the 18:00 job in CDT and CST, one digest per guardian per day with two students in one email, no digest without content, the toggle stops the email but keeps in-app, under-13 no email, lapsed entitlement and inactive link reach no guardian, no name in a log line; T0–T3 the CHECK mirrors the shared list, the guardian switch defaults on, a student is refused, one writer per switch. `tests/ci/guardian-accountability.contract.test.ts` — strict payloads, the wording, the window, the hour guard |
| §0.4 invite direct send, §36.2 limits | `tests/ci/guardian-invite.pg.ci.test.ts` — idempotent key on repeated submit; 3/day per address denied; body carries code + prefilled link and no progress data; redeem without auth creates nothing; byte-identical response for an address with and without an account |

---

## 14. Marketing email lane

> Added 2026-10-07 (owner brief "SEO vertical — email lane"; Karl's Step 0 decisions, same day:
> 1 daily reconcile only, no new Cloud Tasks queue, unsubscribes return immediately through the
> webhook; 2 opting out deletes the Resend contact; 3 marketing stops at the deletion REQUEST;
> 4 a complaint turns the opt-in off, source `email_complaint`; 5 this amendment, no SCL; 6 the
> 72 manually imported launch contacts are retired by bringing their unsubscribes back first,
> then deleting them). Grounds: Privacy Policy v6 §9.2; Doc 10 §9.21; plan row D3, R26.

**C14.1** ONE AUDIENCE DEFINITION. Who may receive marketing email is `public.marketing_email_audience()` and nothing else: `marketing_opt_in`, a known date of birth 13 or more years ago (`marketing_opt_in_age_eligible`), `deleted_at IS NULL`, no `pending` row in `account_deletion_requests`, role `student` (segment `students`) or `guardian` (segment `guardians`). (No school-provisioned account type exists in the schema; when one does, it is excluded here.)
*Violated if:* a contact is created for a profile the function does not return; or a second definition of the audience exists in application code.

**C14.2** RESEND HOLDS EXACTLY THE AUDIENCE. The daily reconcile (`GET /api/internal/marketing-email-reconcile`, CRON_SECRET-gated) leaves one Resend contact per audience member, created into that member's segment (`RESEND_SEGMENT_ID_STUDENTS` / `RESEND_SEGMENT_ID_GUARDIANS`) with `unsubscribed: false`, and DELETES every other contact it manages — an opt-out, a deletion request, a role change (re-created in the right segment) alike. *Amended 2026-10-12 (Karl, onboarding events §14A):* the reconcile manages ONLY contacts in one of the two synced segments or recorded in `marketing_email_contacts` as created by it. Every other contact (the onboarding lane's, a manual import) is left alone; its unsubscribe still comes back first, exactly as before. An audience member who already has such a contact is ADDED to their segment (`POST /contacts/{id}/segments/{segment}`) and recorded, never duplicated; from then on it is managed like any other.
*Violated if:* after a run, a contact exists that no audience member backs, an audience member has no contact or one outside its segment, or a contact sits in both synced segments.

**C14.3** UNSUBSCRIBES COME BACK BEFORE DELETION. A contact the reconcile is about to delete that carries `unsubscribed: true` is first reported to `apply_marketing_email_optout` (event `reconcile.unsubscribed`, ledger id `reconcile:<contact id>`). If that call fails, the contact is kept for the next run.
*Violated if:* an unsubscribed contact is deleted while the matching profile is still opted in; or a failed opt-out is followed by the deletion.

**C14.4** A PARTIAL PICTURE NEVER WRITES. If the segment ids are missing or equal, a configured segment does not exist, or any read (audience, Lyceon's contact records, segments, contacts) fails, the run stops before its first write and answers 500.
*Violated if:* any create, delete or record happens in a run where a read failed.

**C14.5** UNSUBSCRIBE BACK-SYNC. A verified `contact.updated` with `unsubscribed: true` sets `marketing_opt_in = false` through `set_marketing_consent` (source `email_unsubscribe`), so the consent log gets its row from the same trigger as every other change. The provider event id and the opt-out are one SQL call (`apply_marketing_email_optout`), the C7.5 shape; a replay returns `duplicate` and writes nothing; a profile already opted out writes no log row.
*Violated if:* an unsubscribe leaves `marketing_opt_in` true; a replay or a second event for an opted-out profile adds a consent-log row; or the event id and the opt-out are written by separate statements from application code.

**C14.6** A COMPLAINT WITHDRAWS CONSENT. A verified `email.complained` withdraws marketing consent for each recipient (source `email_complaint`) in addition to its C7.4 delivery status.
*Violated if:* a complaint leaves `marketing_opt_in` true, is logged under another source, or stops the delivery status from being recorded.

**C14.7** PROVIDER SOURCES ONLY WITHDRAW. `set_marketing_consent` refuses `p_granted = true` with source `email_unsubscribe` or `email_complaint`.
*Violated if:* any provider event can turn marketing on.

**C14.8** ACCOUNT DELETION REMOVES THE CONTACT. `executeDueDeletions` deletes the Resend contact for the address it already holds for the iteration (C0.6), after the completion notice; a failure is logged and left to the reconcile, and never fails the deletion.
*Violated if:* a completed deletion leaves the contact in Resend after the executor ran with the provider available.

**C14.9** NO ADDRESS ANYWHERE BUT RESEND. No table in this lane stores an address (`marketing_email_contacts` holds the provider's contact id and the segment; `marketing_email_webhook_events` holds the event id, type and outcome, purged after 30 days). No log line carries an address, a provider payload or the API key.
*Violated if:* a column in either table holds an address, or a captured log line from the reconcile, the webhook or the deletion step contains one.

**C14.10** THE SYNCED SEGMENTS ARE THE ONLY MARKETING AUDIENCE. Marketing broadcasts target only "Marketing — students" or "Marketing — guardians". Resend cannot restrict a broadcast's target, so this is held by rule (`docs/runbooks/marketing-email-resend.md` §4 and `.claude/skills/ai-cmo/SKILL.md` guardrail 9, Karl 2026-10-08) and by the reconcile: it reports any other segment (`foreign_segment_present`, error level) and deletes every contact it manages that the audience does not back. *Amended 2026-10-12:* a contact in a hand-built segment is no longer deleted by the reconcile (C14.2); the rule and the error-level report remain the guard.
*Violated if:* a run completes without reporting a segment other than the two configured ones.

## 14A. Onboarding events lane

> Added 2026-10-12 (owner brief "Email lane — send onboarding events to Resend"; Karl's ruling the
> same day: industry standard, no new infrastructure — no outbox, no new table, no new config
> table; a denylist env var; fire-and-forget after the response).

**C14A.1** SIX FACTS, NOTHING ELSE (two until 2026-10-21; the third is C14A.4, SCL-239; the last three are C14A.5, SCL-240). `lyceon.onboarded` `{ role }` on a profile's FIRST onboarding completion (`PATCH /api/profile`, the branch where the stored `profile_completed_at` was NULL), after upserting the contact with `first_name` (the first word of the display name when it is 2+ letters, no digits, not the address's local part) and the property `role`. `lyceon.entitled` `{}` when an entitlement goes from not active to active (`entitlement_active` read before and after the upsert in both grant writers), after setting the property `entitled = "true"`, for the student and, when a different profile paid, the payer.
*Violated if:* an event fires on a repeat completion, a renewal or a revocation; or a payload carries anything but the role (`lyceon.reminder_due` carries nothing).

**C14A.2** NEVER FOR: a student under 13 or of unknown age (`marketingOptInEligible`), a deleted account, an account with a `pending` deletion request (or whose deletion state cannot be read), or an address matched by `LIFECYCLE_EMAIL_DENYLIST` (domains and full addresses) or whose local part contains `test`.
*Violated if:* any of these reaches Resend.

**C14A.3** FIRE-AND-FORGET, NOTHING STORED. Sends run after the response (the webhook: without delaying its result) and never fail or delay the request or the grant. Each send is registered with Vercel's `waitUntil` while the request is live (Karl, 2026-10-13), so the function stays up until it settles; the route's send starts only once the response has closed. A failure is logged with the profile id, the step and Resend's status code; there is no retry. No address or name is logged or stored in Lyceon's tables. Resend holds the contact as a listed processor; account deletion removes it with the marketing contact (C14.8, same address). The one exception to "nothing stored" is C14A.4's ledger row, which holds no address, name or content.

**C14A.4** THE FOUNDING REMINDER, ONCE, IN A FIXED SEND SLOT (owner brief "Lifecycle emails: reminder timing fix", Karl 2026-10-21; SCL-239; send slots and cutover per Karl's rulings on #1284 the same day, SCL-240). `GET /api/internal/lifecycle-email` (CRON_SECRET-gated) runs the lifecycle rule (`runLifecycleRule`; renamed from `runLifecycleReminderRule` by PR 2) from two crons, `vercel.json` `0 22 * * 1-5` and `0 15 * * 0,6`, and sends only inside a send slot: 22:00 UTC Monday to Friday, 15:00 UTC Saturday and Sunday (`isLifecycleSendSlot`, checked to the hour because Hobby crons fire within the hour; fixed UTC, no time-zone or DST logic). A run outside a slot claims and sends nothing. Quiet hours (C6.6) stay as a backstop; both slots fall inside the allowed window on every day. The dispatch sweep (C6.2) sends no lifecycle email. `lifecycle_claim(p_now)` (since PR 2, with the reminder's condition in `lifecycle_due`; it replaced `lifecycle_reminder_claim`, C14A.5) records, as one `notification_events` row of type `lifecycle_reminder_due` with no recipients (event id `notification_event_id('lifecycle_reminder_due', <profile id>)`), every student whose `profile_completed_at` is 3 to 14 days before `p_now` (the upper bound keeps every claim far inside the C11.1 retention window, so a swept record can never let the reminder go out again; a student never reminded by day 14 is not reminded late) and not before `lifecycle_reminder_since()` (2026-10-21 08:00 UTC, when the Resend Automation was split, Claude 2026-10-21; earlier students stayed on the old Automation's own reminder; PR 1 shipped 2026-10-23 14:00 UTC and #1284's migration redefines it), who is not entitled (`entitlement_active`), is 13+ (`marketing_opt_in_age_eligible`), is not deleted and has no pending deletion request, and has no such row yet. The server then applies C14A.2 again (the denylist and `test` addresses included) and sends `lyceon.reminder_due` `{}`. A permanent C14A.2 skip keeps the row (never reminded); a refused send or an unreadable profile or deletion state releases it (`lifecycle_release`, which since PR 2 returns the row to `pending`), so the next send slot tries again. The row has no messages, so C11.1's retention deletes it once it is older than the window, like any other event; by then the student is past day 14.
*Violated if:* `lyceon.reminder_due` reaches Resend for a student onboarded less than 3 or more than 14 days earlier, or before the cutover, entitled, under 13 or of unknown age, deleted or deletion-pending, denylisted, or a second time; or is sent outside a send slot or during quiet hours; or a `lifecycle_reminder_due` row has a message; or a refused send leaves the row in place.

**C14A.5** THREE BEHAVIOUR TRIGGERS, ONE CAP, ONE ORDER (same brief, PR 2, Karl 2026-10-21; owner answers the same day; SCL-240). Three more facts reach Resend as events, each with payload `{}` and each once per student, ever: `lyceon.diagnostic_unfinished` (the diagnostic in flight, started 48 h to 14 days earlier, none completed), `lyceon.pro_no_plan` (entitled, `entitlements.created_at` 48 h to 14 days earlier, no row in `calendar_current_plan`) and `lyceon.practising_free` (not entitled; the 10th answered item, QOTD excluded and the diagnostic counted, within the last 14 days). Each counts only a situation that arose on or after `lifecycle_triggers_since()` (2026-10-21 08:00 UTC, the same instant as the reminder's: no cutover to wait for, Karl's ruling on #1284). Each condition lives once, in `lifecycle_due(type, student, p_now)`, with C14A.2's database half (a student; not deleted; no pending deletion; 13+). `lifecycle_claim(p_now)` (the C14A.4 claim, which now covers the reminder too) runs in the send slots of C14A.4 (never the dispatch sweep), with quiet hours as a backstop. Per student, under a row lock, it records a newly due trigger as a `pending` row of its `lifecycle_*` type (no recipients), marks a pending one that is no longer due `resolved` (the self-cancel: re-checked at send time, never sent afterwards), and then, unless a lifecycle email went to this student in the last 3 days (the cap; the QOTD email is not a lifecycle email), sends exactly one: the first pending in the order reminder → diagnostic → Pro → practising. The rest wait for a later send slot. The server applies C14A.2 again (denylist, `test` addresses) and sends the event; a refused send returns the row to `pending` (`lifecycle_release`). Resend holds the templates and their UTM tags (`utm_campaign=lifecycle&utm_content=<trigger>`); Resend Automations do not email an unsubscribed contact. Notes: the claim locks each candidate student `FOR NO KEY UPDATE … SKIP LOCKED`, so overlapping runs exclude each other while a student's own writes (whose FK checks take KEY SHARE) are never blocked; the self-cancel re-check runs in the claim, moments before the server's send, not inside it; `sent_at` is the sweep's own clock, so a run a few seconds earlier than the slot three days before waits one more slot (late, never early); a permanent C14A.2 skip (e.g. a denylisted address) keeps the row `sent`, which also spends that student's cap, harmlessly, since every lifecycle email to them is skipped; `entitlements.created_at` is stable because the grant writers upsert the one row per student on `profile_id` and never delete and re-insert it (only account deletion removes it, with the profile); PR 1's reminder rows (payload `{}`) count toward the cap at their `created_at` and are never sent again.
*Violated if:* any of the three reaches Resend off its condition, threshold, window or cutover, for an entitled student (diagnostic and practising nudges aside, Pro needs the entitlement), under 13 or of unknown age, deleted, deletion-pending, a guardian or a denylisted address, a second time, outside a send slot, during quiet hours, within 3 days of another lifecycle email to the same student, ahead of a higher-priority one due in the same slot, or after the student met the condition's goal while it waited; or a `lifecycle_*` row has a message.

| Clause | Falsified by |
|---|---|
| C14A.1, C14A.2 | `tests/ci/lifecycle-email.pg.ci.test.ts` (real route, real Postgres), `tests/ci/lifecycle-email.contract.test.ts`, `tests/ci/lifecycle-entitled-webhook.contract.test.ts` |
| C14A.3 | the same suites: no address in any captured log line; a Resend rejection logs the status and the profile id only |
| C14A.4 | `tests/ci/lifecycle-reminder.pg.ci.test.ts` (real Postgres, as a service_role probe), `tests/ci/lifecycle-reminder.contract.test.ts` (the route and its two crons; the sweep sends none), `tests/ci/lifecycle-send-slots.contract.test.ts` (the slots, every hour of a week; inside the quiet-hours window on every day of 2026–2027), `tests/ci/vercel-cron-schedules.contract.test.ts`; plants in `scripts/ci/lifecycle-email.mutations.sh` (LR1–LR17, LS1–LS7) |
| C14A.5 | `tests/ci/lifecycle-triggers.pg.ci.test.ts` (real Postgres; the shared scenario `tests/ci/lifecycle.pg-harness.ts`); plants in `scripts/ci/lifecycle-email.mutations.sh` (LT1–LT22, LT17 withdrawn; LS6–LS7 for the cutovers) |
| C14A.3 (`waitUntil`) | `lifecycle-email.contract.test.ts` (the kept promise settles only after the send, and never rejects); `lifecycle-email.pg.ci.test.ts` O1 (registered while the response is open; with the response held open 300 ms, Resend hears nothing before it closes) |
| C14.2 (amended) | `tests/ci/marketing-email-sync.plan.test.ts`, `tests/ci/marketing-email-sync.pg.ci.test.ts` S5–S6 |

---

## 15. Email send gate

> Added 2026-11-02 (owner brief "Email send gate", Karl 2026-10-30, and its tracking addendum;
> rulings 2026-11-02 rounds 1 and 2; SCL-263). Every threshold below is a key in
> `notification_runtime_config`; the readers fail closed on a missing or malformed key.

**C15.1** FOUR CATEGORIES. (Amended 2026-11-22, SCL-282: the §0.4 direct sends never pass through the gate and are not kinds in `public.email_category`; each is transactional and sent in the requester's own action, which is the `always` category's meaning. The guardian → teen invite is `always` in that sense, like the student's guardian invite before it, and is listed here for that reason only.) Every email kind is exactly one of `always` (guardian linked/unlinked, the two post-exam billing notices, the welcome and entitled lifecycle events, `program_joined`, `program_seat_student`), `governed` (the QOTD reminder, study-plan and accountability emails, the full-length reminders, the guardian daily digest, the review ask, the four lifecycle nudges, manual campaigns, `program_seat_parent`), `milestone` (the three SAT-date emails) or `notice` (the two pause emails). The one map is `public.email_category` and `EMAIL_KIND_CATEGORY` (`packages/shared/src/email-gate.ts`); an unknown kind is an error.
*Violated if:* the two maps disagree on any kind, an unknown kind gets a category, or an `always` or `notice` email is ever refused.

**C15.2** STATES (students). active: activity within 7 days. cooling: 7+ days without activity; at most one governed email per 7 days, the QOTD reminder exempt. paused: 14+ days without activity AND 3+ governed emails since the last activity, click or Keep me posted whose 72-hour window has passed (clicks, never opens); no governed email. On a study plan (a planned day within 14 days): cooling at 2 consecutive missed planned days, paused at 3 AND 14+ days without activity AND the same 3 unengaged emails. A planned day is missed only if there was no activity of any kind that day (`email_gate_record_plan_days`); a day with no planned block never counts. Paused is sticky until a wake: any activity, or the signed Keep me posted link. Activity is an answered practice, QOTD or review item, a practice test started or answered, or a sign-in.
*Violated if:* a governed email reaches a paused student; a second capped governed email reaches a cooling student within 7 days; a QOTD reminder is refused for cooling; a paused student stays paused after activity or Keep me posted; or an open counts as engagement.

**C15.2a** WHO IS PAUSED AT LAUNCH (Karl's ruling, 2026-11-02, revised; `20261127000000`). (1) Every account, student or guardian, whose last activity (the C15.2 definition) was before 2026-09-27 (the live launch date, read as the start of that day in America/Chicago, config `email_gate_launch_date`), or which signed up before it and was never active, is paused, reason `pre_launch_inactive`; activity or Keep me posted after it wakes the account, and the normal rules apply from then. (2) Internal and test accounts ("test" in the address's local part, as the lifecycle lane's `isDenylisted`, or an address or domain in config `email_gate_internal_denylist`, seeded `lyceon.ai` and kept in step with `LIFECYCLE_EMAIL_DENYLIST`) are paused whatever their dates, reason `internal_account`; activity never wakes them, and they get no governed or milestone email. (3) Everyone else: unchanged. Neither group gets the pause note, and a guardian paused by (1) or (2) gets no parent pause email. The move is recorded as `backfill` (`email_gate_launch_backfill`, run by the migration; re-run after the internal list grows).

**C15.2b** SILENT BULK PAUSE (Karl, post-ALPHA brief 2026-11-11 item 4; SCL-281; `20261205000000`). `email_gate_pause_profiles(profile_ids, reason, dry_run DEFAULT true)`, service role only, pauses a named list of students: reason as given (`^[a-z][a-z0-9_]{2,63}$`), recorded as actor `bulk_pause`. The default is a dry run that writes nothing and lists `to_pause`, `already_paused`, `not_student` and `no_profile`. Silent: no pause note, and the parent's digest pause for that student opens with no event (the C15 parent-pause filters), so no parent pause email follows. Wake-up, the mirror (never an under-13; an existing contact only) and the parent-pause closing rules are unchanged; a second run writes nothing; guardians are never paused directly.
*Violated if:* an account covered by (1) or (2) is not paused, or is sent a pause note, a governed email, or (internal) a milestone; an internal account wakes on activity; or an account active on or after the launch date is moved.

**C15.3** THE GATE IS ASKED BEFORE EVERY GOVERNED OR MILESTONE SEND (`email_gate_decide`, through `emailGate` in `server/lib/notifications/email-gate.ts`): by the dispatcher at send time (a refusal fails the message at once, `email_gate:<reason>`, never retried; an unreadable gate defers it) and by the lifecycle rule (a refusal releases the claim). Milestones are allowed in every state; manual campaigns and milestones are 13+ only. The `email_gate_enabled` key off allows every governed email.
*Violated if:* a governed sender sends without asking, or sends on a refusal or an unreadable answer.

**C15.4** TRANSITIONS AND NOTICES. Every state change writes `email_gate_transitions` (who: `system`, `keep_me_posted` or `backfill`; from, to, reason, when) and queues `email_state` for Resend (`email_gate_resend_outbox`), never for an under-13. The mirror PATCHes the existing contact only (never creates one), retries with backoff, and never blocks a send. Entering paused sends the student pause note (13+), once per episode; it is withdrawn if the pause ended before it went. Parents: after 7 days without student activity (on a plan: 2 missed planned days AND 7 days), the guardian gets one pause email for that student and the digest stops reporting them; resumes on student activity, guardian sign-in, Keep me posted, or the link ending; a new episode needs student activity after the last pause.
*Violated if:* a change has no transition row; an under-13 is queued for Resend; a mirror failure stops a send; a pause note or parent email is sent twice in one episode, or after its pause ended; or a paused student appears in the digest.

**C15.5** SENDERS. Governed and milestone emails go out from `NOTIFICATION_TRACKED_FROM_EMAIL` (lyceon.ai, tracked); always and notice emails, and Supabase Auth mail, from send.lyceon.ai (untracked).
*Violated if:* a captured send of one category uses the other's sender (the fallback aside).

**C15.6** ENGAGEMENT AND CAMPAIGNS. `email.opened` and `email.clicked` are stored once per svix-id with the recipient's profile. Manual campaigns read `email_gate_status` (service role; `may_send_governed` excludes under-13s and pending deletions) and record each send with `record_campaign_send(email, campaign, variant, sent_at, resend_id)`, idempotent by Resend id, counted as a governed send.
*Violated if:* a replayed webhook or campaign record writes twice; or the view or the tables are readable by `anon` or `authenticated`.

**C15.7** MILESTONES (`email_milestones_notify`, in the 14:00 UTC sweep): a week before the test (days −7 to −5), the day after (days +1 to +3, with College Board's release date when published and still ahead) and on the score release day (release to +3; skipped when none is published). Email only, 13+ only, once per (student, test date, kind), each expiring with its window. The release-day email links `/score-report?date=`, which accepts any of the student's own past test dates within 45 days (score only); the day-18 post-exam email is renewal-only once a score is on file.
*Violated if:* a milestone goes twice for one test date, outside its window, to an under-13, or for a date with no published release (the release-day email).

> **Amended 2026-11-02 (Karl, "milestone send window and duplicate guard"; `20261128000000`):** each milestone fires only around its target day in the student's zone: a week before, target − 1 … target + 1 (target = test date − 7); the day after, the day after the test and the next day (never the test day itself); release day, the release date and the next day (never before). Past its window it is never sent: the skip is recorded once in `email_milestone_skips` (`window_missed`). No two different milestone emails to one student within `email_gate_milestone_spacing_days` (3): the later is skipped (`milestone_spacing`). Each milestone expires at the end of the day it was emitted; `sat_week_before` carries `days_until` and says "next {weekday}" only at 7 days ("in N days" otherwise). Before any governed or milestone send, an address that complained, or bounced with no delivery since, is refused (`suppressed`, C15.3); always email is unchanged. Delivery status events now carry the recipient (`link_email_delivery_recipient`), so bounces on lifecycle and campaign email count. Resend's own suppression list stays Resend's to enforce (§11A).
*Violated if:* a milestone is sent outside its window or after a recorded skip, two different milestones reach one student within the spacing days, the week-before line says "next" at any count but 7, or a governed or milestone email reaches a suppressed address.

| Clause | Falsified by |
|---|---|
| C15.1–C15.7, C15.2a | `tests/ci/email-gate.pg.ci.test.ts` (LP1–LP5 for C15.2a) (real Postgres, as a service_role probe), `tests/ci/email-gate.contract.test.ts`; plants in `scripts/ci/email-gate.mutations.sh` |

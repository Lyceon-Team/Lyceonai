#!/usr/bin/env bash
# The email send gate — mutation harness: one planted defect per rule.
#
# @spec [owner brief "Email send gate" (Karl, 2026-10-30) "Acceptance": "one planted defect per
#       rule"; owner rulings 2026-11-02 rounds 1 and 2; contracts/notifications.contract.md C15;
#       SCL-263] | @implemented [2026-11-02]
#
# Each plant breaks ONE rule and must turn a NAMED test red. The same three rules as the other
# *.mutations.sh harnesses:
#   RULE 1 — APPLIED. An anchor not found exactly once is STALE: a hard failure, never a pass.
#   RULE 2 — RED ON THE NAMED ASSERTION. A plant that reddens some other test is a failure.
#   RULE 3 — LAST DEFINER. A plant on a SQL function must edit the migration that LAST defines it
#            (need_last), or it edits a body the pipeline overwrites and proves nothing.
# Output is captured into a variable and matched with `case`, never piped to `grep -q`.
set -uo pipefail
export PGHOST="${PGHOST:-localhost}" PGPORT="${PGPORT:-5432}" PGUSER="${PGUSER:-postgres}" PGPASSWORD="${PGPASSWORD:-postgres}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
MIG="supabase/migrations/20261126000000_email_send_gate.sql"
# Re-pointed 2026-11-02 (Karl's launch ruling): 20261127000000 LAST defines email_gate_compute,
# email_gate_verdict, email_gate_refresh, email_gate_guardian_refresh and email_milestones_notify,
# so the plants on those functions (G03-G07, G11-G17, G22, G25-G28, G30, G31, G36, G39-G43) aim
# at MIG2. need_last checks each.
MIG2="supabase/migrations/20261127000000_email_gate_launch_pause.sql"
# Re-pointed 2026-11-02 (Karl, "milestone send window and duplicate guard"): 20261128000000 LAST
# defines email_milestones_notify and email_gate_verdict, so G04, G05, G11, G12, G36, G59 (the
# verdict) and G39-G43, G60 (the milestones) aim at MIG3; G39 and G41 were rewritten for the new
# body (once per test date in email_milestone_try; the ±1-day window).
MIG3="supabase/migrations/20261128000000_email_gate_milestone_window.sql"
# Added 2026-11-21 (post-ALPHA brief item 4, SCL-281): 20261205000000 defines
# email_gate_pause_profiles, the silent bulk pause; G76-G87 aim at MIG4.
MIG4="supabase/migrations/20261205000000_email_gate_pause_profiles.sql"
# Re-pointed 2026-12-30 (SCL-292, program notices): 20261230000000 LAST defines email_category, so
# G01 and G02 aim at MIG5.
MIG5="supabase/migrations/20261230000000_program_join.sql"
TEMPLATES="server/lib/notifications/templates/email-gate.ts"
DISPATCH="server/lib/notifications/dispatch.ts"
LIFECYCLE="server/lib/lifecycle-email.ts"
TRANSPORT="server/lib/notifications/transport.ts"
SEND_CTX="server/lib/notifications/email-gate-send-context.ts"
LINKS="server/services/qotd/qotd-email-links.ts"
WEBHOOK="server/routes/resend-webhook.ts"
SCORE_SVC="server/services/exam-score-renewal/service.ts"
SCORE_JOB="server/services/exam-score-renewal/job.ts"
PASS=0; FAIL=0
BACKUPS="$(mktemp -d /tmp/eg-mut.XXXX)"

FILES=("$MIG" "$MIG2" "$MIG3" "$MIG4" "$MIG5" "$TEMPLATES" "$DISPATCH" "$LIFECYCLE" "$TRANSPORT" "$SEND_CTX" "$LINKS" "$WEBHOOK" "$SCORE_SVC" "$SCORE_JOB")
for f in "${FILES[@]}"; do mkdir -p "$BACKUPS/$(dirname "$f")"; cp "$f" "$BACKUPS/$f"; done
restore() { for f in "${FILES[@]}"; do cp "$BACKUPS/$f" "$f"; done; }
trap 'restore; rm -rf "$BACKUPS"' EXIT

ok()  { echo "  PASS  $1"; PASS=$((PASS+1)); }
bad() { echo "  FAIL  $1"; FAIL=$((FAIL+1)); }

# plant <file> <old> <new> — exactly one occurrence, or STALE.
plant() {
  python3 - "$1" "$2" "$3" <<'PY'
import io, sys
p, old, new = sys.argv[1], sys.argv[2], sys.argv[3]
s = io.open(p, encoding="utf-8").read()
n = s.count(old)
if n != 1:
    sys.stderr.write("STALE: target found %d times in %s (expected exactly 1)\n" % (n, p))
    sys.exit(9)
io.open(p, "w", encoding="utf-8").write(s.replace(old, new))
PY
}

check() { pnpm exec vitest run "$@" 2>&1; }
PG_SUITE=tests/ci/email-gate.pg.ci.test.ts
CONTRACT=tests/ci/email-gate.contract.test.ts
NOTIF=tests/ci/notifications.pg.ci.test.ts
SCORE=tests/ci/exam-score-renewal.contract.test.ts

if ! pg_isready -q -h "$PGHOST" -p "$PGPORT" 2>/dev/null; then
  echo "EMAIL GATE MUTATIONS: no Postgres at $PGHOST:$PGPORT — the SQL plants need it (a skip is not a pass)"
  exit 1
fi

expect_red() {
  if [ "$4" = 0 ]; then bad "$1: check stayed GREEN (the plant was not caught)"; return; fi
  case "$3" in
    *"$2"*) ok "$1: red on \"$2\"" ;;
    *) bad "$1: red, but not on \"$2\""; echo "$3" | tail -25 ;;
  esac
}

last_definer() { grep -ln "FUNCTION public\.$1\b" supabase/migrations/*.sql | sort | tail -1; }
need_last() {
  [ "$(last_definer "$1")" = "$3" ] || { bad "$2 targets $3 but $1 is last defined in $(last_definer "$1")"; exit 1; }
}

run() {
  local name="$1" sub="$2"; shift 2
  local out rc
  out="$(check "$@")"; rc=$?
  expect_red "$name" "$sub" "$out" "$rc"
  restore
}

echo "=== (0) GREEN BASELINE ==="
OUT="$(check "$PG_SUITE" "$CONTRACT" "$NOTIF" "$SCORE")"; RC=$?
[ "$RC" = 0 ] && ok "suites green" || { bad "suites not green"; echo "$OUT" | tail -30; }
if [ "$FAIL" -gt 0 ]; then echo "EMAIL GATE MUTATIONS: BASELINE NOT GREEN"; exit 1; fi

# ── Categories ────────────────────────────────────────────────────────────────────────────
echo "=== G01 the SQL map drops a governed kind ==="
need_last email_category G01 "$MIG5"
plant "$MIG5" "                    'review_ask', 'lifecycle_reminder_due'," "                    'lifecycle_reminder_due'," || { bad "G01 STALE"; exit 1; }
run "G01 one category map" "C1: SQL email_category and the shared map agree" "$PG_SUITE"

echo "=== G02 an always kind is no longer always ==="
plant "$MIG5" "    WHEN p_kind IN ('guardian_linked', 'guardian_unlinked', 'exam_score_report_requested'," "    WHEN p_kind IN ('guardian_unlinked', 'exam_score_report_requested'," || { bad "G02 STALE"; exit 1; }
run "G02 always is never blocked" "S6: paused refuses governed" "$PG_SUITE"

# ── States and thresholds ─────────────────────────────────────────────────────────────────
echo "=== G03 no cooling after 7 days ==="
need_last email_gate_compute G03 "$MIG2"
plant "$MIG2" "    ELSIF v_idle_days >= public.email_gate_config_int('email_gate_active_days') THEN" "    ELSIF false THEN" || { bad "G03 STALE"; exit 1; }
run "G03 cooling at 7 days" "S2: cooling after 7 days" "$PG_SUITE"

echo "=== G04 the cooling cap is gone ==="
need_last email_gate_verdict G04 "$MIG3"
plant "$MIG3" "      RETURN jsonb_build_object('allow', false, 'reason', 'cooling_cap');" "      RETURN jsonb_build_object('allow', true, 'reason', 'cooling_cap');" || { bad "G04 STALE"; exit 1; }
run "G04 cooling cap" "S2: cooling after 7 days" "$PG_SUITE"

echo "=== G05 the QOTD is no longer exempt from the cap ==="
plant "$MIG3" "    IF p_kind = 'qotd_daily' THEN" "    IF false THEN" || { bad "G05 STALE"; exit 1; }
run "G05 QOTD exempt" "S2: cooling after 7 days" "$PG_SUITE"

echo "=== G06 paused without the 14-day floor ==="
plant "$MIG2" "    IF v_idle_days >= public.email_gate_config_int('email_gate_pause_inactive_days')" "    IF v_idle_days >= 0" || { bad "G06 STALE"; exit 1; }
run "G06 14 days to pause" "S3: paused needs 14+ days" "$PG_SUITE"

echo "=== G07 paused without 3 unengaged emails ==="
plant "$MIG2" $'       AND v_unengaged >= public.email_gate_config_int(\'email_gate_pause_unengaged_sends\') THEN\n      v_state := \'paused\'; v_reason := \'inactive_and_unengaged\';' $' THEN\n      v_state := \'paused\'; v_reason := \'inactive_and_unengaged\';' || { bad "G07 STALE"; exit 1; }
run "G07 3 unengaged to pause" "S3: paused needs 14+ days" "$PG_SUITE"

echo "=== G08 a click no longer resets the count ==="
need_last email_gate_unengaged_count G08 "$MIG"
plant "$MIG" $'             public.email_gate_last_click(p_profile_id, p_now),\n' "" || { bad "G08 STALE"; exit 1; }
run "G08 clicks reset" "S4: a click resets the unengaged count" "$PG_SUITE"

echo "=== G09 an open counts as a click ==="
need_last email_gate_last_click G09 "$MIG"
plant "$MIG" "     AND d.event_type = 'email.clicked'" "     AND d.event_type IN ('email.clicked', 'email.opened')" || { bad "G09 STALE"; exit 1; }
run "G09 clicks, never opens" "S4: a click resets the unengaged count" "$PG_SUITE"

echo "=== G10 no 72-hour window ==="
plant "$MIG" "     AND s.sent_at + make_interval(hours => public.email_gate_config_int('email_gate_engagement_window_hours')) <= p_now" "     AND s.sent_at <= p_now" || { bad "G10 STALE"; exit 1; }
run "G10 72-hour window" "S5: an email counts as unengaged only after its 72-hour window" "$PG_SUITE"

echo "=== G11 paused allows governed email ==="
plant "$MIG3" $'  IF p_state = \'paused\' THEN\n    RETURN jsonb_build_object(\'allow\', false, \'reason\', \'paused\');\n  END IF;\n' "" || { bad "G11 STALE"; exit 1; }
run "G11 paused refuses" "S6: paused refuses governed" "$PG_SUITE"

echo "=== G12 milestones are blocked while paused ==="
plant "$MIG3" $'  IF v_category = \'milestone\' THEN\n    RETURN jsonb_build_object(\'allow\', true, \'reason\', \'milestone\');\n  END IF;\n' "" || { bad "G12 STALE"; exit 1; }
run "G12 milestone while paused" "S6: paused refuses governed" "$PG_SUITE"

echo "=== G13 the pause note on every refresh ==="
need_last email_gate_refresh G13 "$MIG2"
plant "$MIG2" $'  IF v_row.state = v_state THEN\n    RETURN v_state;\n  END IF;\n  v_from' "  v_from" || { bad "G13 STALE"; exit 1; }
run "G13 sunset once" "S7: the pause note is emitted once per episode" "$PG_SUITE"

echo "=== G14 an under-13 gets the pause note ==="
plant "$MIG2" "    IF v_profile.role = 'student' AND v_profile.deleted_at IS NULL AND v_profile.of_age" "    IF v_profile.role = 'student' AND v_profile.deleted_at IS NULL" || { bad "G14 STALE"; exit 1; }
run "G14 note 13+ only" "S7: the pause note is emitted once per episode" "$PG_SUITE"

echo "=== G15 activity does not wake ==="
plant "$MIG2" "  IF v_row.state = 'paused' AND (v_wake IS NULL OR v_wake <= v_row.state_since) THEN" "  IF v_row.state = 'paused' THEN" || { bad "G15 STALE"; exit 1; }
run "G15 wake-up" "S8: wake-up" "$PG_SUITE"

echo "=== G16 paused is not sticky ==="
plant "$MIG2" "  IF v_row.state = 'paused' AND (v_wake IS NULL OR v_wake <= v_row.state_since) THEN" "  IF false THEN" || { bad "G16 STALE"; exit 1; }
run "G16 sticky" "S9: paused stays paused without a wake" "$PG_SUITE"

echo "=== G17 transitions are not recorded ==="
plant "$MIG2" $'  INSERT INTO public.email_gate_transitions (profile_id, from_state, to_state, reason, actor, occurred_at)\n  VALUES (p_profile_id, v_from, v_state, v_reason, p_actor, p_now);\n' "" || { bad "G17 STALE"; exit 1; }
run "G17 transitions" "S8: wake-up" "$PG_SUITE"

# ── Keep me posted ────────────────────────────────────────────────────────────────────────
echo "=== G18 a tampered Keep me posted link is accepted ==="
plant "$LINKS" "  return timingSafeEqual(given, expected) ? studentId : null;" "  return studentId;" || { bad "G18 STALE"; exit 1; }
run "G18 signed link" "K1: the signed Keep me posted link" "$PG_SUITE"

echo "=== G19 Keep me posted lifts nothing ==="
need_last email_gate_keep_posted G19 "$MIG"
plant "$MIG" $'  UPDATE public.email_gate_state SET resumed_at = p_now, updated_at = p_now\n   WHERE profile_id = p_profile_id;\n' "" || { bad "G19 STALE"; exit 1; }
run "G19 keep posted" "K1: the signed Keep me posted link" "$PG_SUITE"

# ── The Resend mirror ─────────────────────────────────────────────────────────────────────
echo "=== G20 an under-13 is mirrored to Resend ==="
need_last email_gate_enqueue_mirror G20 "$MIG"
plant "$MIG" "                         OR COALESCE(public.marketing_opt_in_age_eligible(p.date_of_birth), false))) THEN" "                         OR true)) THEN" || { bad "G20 STALE"; exit 1; }
run "G20 mirror never under-13" "M1: every change is queued for Resend" "$PG_SUITE"

echo "=== G21 a failed mirror retries at once (no backoff) ==="
need_last email_gate_outbox_mark G21 "$MIG"
plant "$MIG" "           next_attempt_at = p_now + make_interval(mins => LEAST(power(2, attempts + 1)::integer, 1440))," "           next_attempt_at = p_now," || { bad "G21 STALE"; exit 1; }
run "G21 mirror backoff" "M2: a failed mirror backs off" "$PG_SUITE"

# ── Plan-aware rules ──────────────────────────────────────────────────────────────────────
echo "=== G22 missed planned days never cool ==="
plant "$MIG2" "    ELSIF v_run >= public.email_gate_config_int('email_gate_plan_cooling_missed_days') THEN" "    ELSIF false THEN" || { bad "G22 STALE"; exit 1; }
run "G22 plan cooling" "P1: on a plan, 2 missed planned days" "$PG_SUITE"

echo "=== G23 a day with off-plan activity counts as missed ==="
need_last email_gate_record_plan_days G23 "$MIG"
plant "$MIG" "    IF d.outcome = 'missed' AND NOT public.email_gate_active_on(p_student_id, d.day, p_timezone) THEN" "    IF d.outcome = 'missed' THEN" || { bad "G23 STALE"; exit 1; }
run "G23 missed means no activity" "P2: a missed planned day with activity" "$PG_SUITE"

echo "=== G24 a rerun counts days twice ==="
plant "$MIG" $'    CONTINUE WHEN v_row.plan_last_evaluated_date IS NOT NULL AND d.day <= v_row.plan_last_evaluated_date;\n' "" || { bad "G24 STALE"; exit 1; }
run "G24 rerun idempotent" "P3: days without a planned block never count" "$PG_SUITE"

echo "=== G25 plan pause without the 14-day floor ==="
plant "$MIG2" $'       AND v_idle_days >= public.email_gate_config_int(\'email_gate_plan_pause_min_inactive_days\')\n' "" || { bad "G25 STALE"; exit 1; }
run "G25 plan pause floor" "P4: on a plan, paused needs 3 missed planned days" "$PG_SUITE"

echo "=== G26 off-plan activity no longer breaks the run ==="
plant "$MIG2" $'    IF v_row.plan_last_missed_date IS NULL\n       OR (v_wake IS NOT NULL' $'    IF v_row.plan_last_missed_date IS NULL\n       OR (false' || { bad "G26 STALE"; exit 1; }
run "G26 activity breaks the run" "P4: on a plan, paused needs 3 missed planned days" "$PG_SUITE"

# ── Parents ───────────────────────────────────────────────────────────────────────────────
echo "=== G27 the parent pause after 3 days, not 7 ==="
need_last email_gate_guardian_refresh G27 "$MIG2"
plant "$MIG2" "           AND v_idle >= public.email_gate_config_int('email_gate_guardian_inactive_days'))" "           AND v_idle >= 3)" || { bad "G27 STALE"; exit 1; }
run "G27 parent at 7 days" "G1: after 7 days without student activity" "$PG_SUITE"

echo "=== G28 a new parent pause without new student activity ==="
plant "$MIG2" "    IF v_episode IS NOT NULL AND (v_activity IS NULL OR v_activity <= (" "    IF false AND (v_activity IS NULL OR v_activity <= (" || { bad "G28 STALE"; exit 1; }
run "G28 once per episode" "G4: a guardian sign-in resumes it" "$PG_SUITE"

echo "=== G29 the digest reports a paused student ==="
need_last guardian_daily_digest_notify G29 "$MIG"
plant "$MIG" $'         AND NOT EXISTS (SELECT 1 FROM public.email_gate_guardian_pauses gp\n                          WHERE gp.guardian_id = v_guardian.id' $'         AND NOT EXISTS (SELECT 1 FROM public.email_gate_guardian_pauses gp\n                          WHERE false AND gp.guardian_id = v_guardian.id' || { bad "G29 STALE"; exit 1; }
run "G29 digest skips paused" "G2: the digest leaves a paused student out" "$PG_SUITE"

echo "=== G30 student activity does not resume the digest ==="
plant "$MIG2" "     AND public.email_gate_activity_between(gp.student_id, gp.paused_at, p_now) IS NOT NULL;" "     AND false;" || { bad "G30 STALE"; exit 1; }
run "G30 resume on activity" "G3: student activity resumes the digest" "$PG_SUITE"

echo "=== G31 a guardian sign-in does not resume ==="
plant "$MIG2" "     AND public.email_gate_last_sign_in(gp.guardian_id) > gp.paused_at" "     AND false AND public.email_gate_last_sign_in(gp.guardian_id) > gp.paused_at" || { bad "G31 STALE"; exit 1; }
run "G31 resume on login" "G4: a guardian sign-in resumes it" "$PG_SUITE"

# ── Engagement and campaigns ──────────────────────────────────────────────────────────────
echo "=== G32 a replayed engagement event is stored twice ==="
need_last record_email_engagement_event G32 "$MIG"
plant "$MIG" "  VALUES (p_provider_event_id, p_provider_message_id, p_event_type, p_occurred_at, v_message," "  VALUES (p_provider_event_id || gen_random_uuid()::text, p_provider_message_id, p_event_type, p_occurred_at, v_message," || { bad "G32 STALE"; exit 1; }
run "G32 engagement once" "E1: engagement events are stored once" "$PG_SUITE"

echo "=== G33 the webhook stops storing clicks ==="
plant "$WEBHOOK" "  if (isResendEngagementEvent(eventType)) {" "  if (false) {" || { bad "G33 STALE"; exit 1; }
run "G33 webhook engagement" "an open is recorded once" "$NOTIF"

echo "=== G34 a replayed campaign record counts twice ==="
need_last record_campaign_send G34 "$MIG"
plant "$MIG" "  VALUES (v_profile, p_campaign, p_variant, p_sent_at, p_resend_id)" "  VALUES (v_profile, p_campaign, p_variant, p_sent_at, p_resend_id || gen_random_uuid()::text)" || { bad "G34 STALE"; exit 1; }
run "G34 campaign idempotent" "R1: record_campaign_send counts" "$PG_SUITE"

echo "=== G35 campaign sends are not counted ==="
need_last email_gate_governed_sends G35 "$MIG"
plant "$MIG" "   WHERE c.profile_id = p_profile_id AND c.sent_at <= p_now;" "   WHERE false;" || { bad "G35 STALE"; exit 1; }
run "G35 campaigns count" "R1: record_campaign_send counts" "$PG_SUITE"

echo "=== G36 manual campaigns and milestones reach under-13s ==="
plant "$MIG3" "  IF (p_kind = 'manual_campaign' OR v_category = 'milestone') AND NOT v_profile.adult_or_13 THEN" "  IF false THEN" || { bad "G36 STALE"; exit 1; }
run "G36 view flags 13+" "V1: email_gate_status flags" "$PG_SUITE"

echo "=== G37 authenticated can read the status view ==="
plant "$MIG" $'  TO service_role;\n\nREVOKE ALL ON FUNCTION' $'  TO service_role, authenticated;\n\nREVOKE ALL ON FUNCTION' || { bad "G37 STALE"; exit 1; }
run "G37 grants" "A1: grants: service_role only" "$PG_SUITE"

echo "=== G38 a campaign row survives account deletion ==="
plant "$MIG" $'  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,\n  campaign' $'  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE NO ACTION,\n  campaign' || { bad "G38 STALE"; exit 1; }
run "G38 deletion cascade" "X1: deleting a profile removes every gate row" "$PG_SUITE"

# ── Milestones ────────────────────────────────────────────────────────────────────────────
echo "=== G39 a milestone sent twice for one test date ==="
need_last email_milestone_try G39 "$MIG3"
plant "$MIG3" $'  IF EXISTS (SELECT 1 FROM public.notification_events e WHERE e.event_id = v_event)\n     OR EXISTS' $'  IF false\n     OR EXISTS' || { bad "G39 STALE"; exit 1; }
run "G39 once per test date" "MW5: once per student per test date" "$PG_SUITE"

echo "=== G40 milestones to under-13s ==="
plant "$MIG3" $'       AND COALESCE(public.marketing_opt_in_age_eligible(p.date_of_birth), false)\n       AND NOT EXISTS (SELECT 1 FROM public.account_deletion_requests x' $'       AND NOT EXISTS (SELECT 1 FROM public.account_deletion_requests x' || { bad "G40 STALE"; exit 1; }
run "G40 milestones 13+" "T1: a week before" "$PG_SUITE"

echo "=== G41 the week-before window runs a day late ==="
need_last email_milestones_notify G41 "$MIG3"
plant "$MIG3" "      v_target, v_target - 1, v_target + 1, v_today, r.timezone," "      v_target, v_target - 1, v_target + 2, v_today, r.timezone," || { bad "G41 STALE"; exit 1; }
run "G41 week-before ±1 day" "MW1: the week-before email fires only on target" "$PG_SUITE"

echo "=== G42 the day-after email drops the release date ==="
plant "$MIG3" "                         'release_date', CASE WHEN v_release > v_today THEN v_release END)," "                         'release_date', NULL::date)," || { bad "G42 STALE"; exit 1; }
run "G42 release date line" "T2: the day after" "$PG_SUITE"

echo "=== G43 a release-day email without a published date ==="
plant "$MIG3" "    v_release := NULLIF(p_release_dates ->> r.test_date::text, '')::date;" "    v_release := COALESCE(NULLIF(p_release_dates ->> r.test_date::text, '')::date, r.test_date + 13);" || { bad "G43 STALE"; exit 1; }
run "G43 published dates only" "T3: release day" "$PG_SUITE"

# ── The senders ───────────────────────────────────────────────────────────────────────────
echo "=== G44 the dispatcher ignores the gate ==="
plant "$DISPATCH" "  if (!gate.value.allow) {" "  if (false) {" || { bad "G44 STALE"; exit 1; }
run "G44 dispatcher asks" "D1: a governed email to a paused student is refused" "$PG_SUITE"

echo "=== G45 governed email from the untracked sender ==="
plant "$DISPATCH" "    sender: emailSenderTrackingOf(eventRow.event_type)," "    sender: \"untracked\"," || { bad "G45 STALE"; exit 1; }
run "G45 tracked sender (dispatcher)" "D1: a governed email to a paused student is refused" "$PG_SUITE"

echo "=== G46 the transport ignores the tracked address ==="
plant "$TRANSPORT" "    const from = input.sender === \"tracked\" && tracked ? tracked : untracked;" "    const from = untracked;" || { bad "G46 STALE"; exit 1; }
run "G46 tracked sender (transport)" "G3: the transport sends" "$CONTRACT"

echo "=== G47 a pause note goes after the pause ended ==="
plant "$SEND_CTX" "      if (!row || row.state !== \"paused\" || row.pause_episode !== p.episode) {" "      if (!row) {" || { bad "G47 STALE"; exit 1; }
run "G47 note withdrawn" "D2: the pause note goes untracked" "$PG_SUITE"

echo "=== G48 the lifecycle rule sends on a refusal ==="
plant "$LIFECYCLE" "      if (!gate.ok || !gate.value.allow) {" "      if (!gate.ok) {" || { bad "G48 STALE"; exit 1; }
run "G48 lifecycle asks" "L1: the lifecycle rule asks the gate" "$PG_SUITE"

# ── The score form and the day-18 email ──────────────────────────────────────────────────
echo "=== G49 the score form takes any date ==="
plant "$SCORE_SVC" "    !dates.some((d) => String(d).slice(0, 10) === date)" "    false" || { bad "G49 STALE"; exit 1; }
run "G49 own dates only" "W1: the score form takes one of the student's own past test dates" "$SCORE"

echo "=== G50 the score form takes old or future dates ==="
plant "$SCORE_SVC" $'    date >= today ||\n    date < addDaysToLocalDate(today, -SCORE_FORM_WINDOW_DAYS)' "    false" || { bad "G50 STALE"; exit 1; }
run "G50 45-day window" "W1: the score form takes one of the student's own past test dates" "$SCORE"

echo "=== G51 the day-18 email asks for a score already on file ==="
plant "$SCORE_JOB" "  if (candidate.anchor !== \"exam_date\" || scoreOnFile) {" "  if (candidate.anchor !== \"exam_date\") {" || { bad "G51 STALE"; exit 1; }
run "G51 renewal-only" "D18: a score already on file" "$SCORE"

# ── Karl's launch ruling (2026-11-02, revised) ───────────────────────────────────────────
echo "=== G52 signed up before the launch, never active: not paused ==="
need_last email_gate_launch_pause_reason G52 "$MIG2"
plant "$MIG2" "    RETURN CASE WHEN v_created < v_launch THEN 'pre_launch_inactive' END;" "    RETURN NULL;" || { bad "G52 STALE"; exit 1; }
run "G52 never active since sign-up" "LP2: signed up before the launch and never active" "$PG_SUITE"

echo "=== G53 last activity before the launch: not paused ==="
plant "$MIG2" "  RETURN CASE WHEN v_wake < v_launch THEN 'pre_launch_inactive' END;" "  RETURN NULL;" || { bad "G53 STALE"; exit 1; }
run "G53 quiet since the launch" "LP1: last activity before the launch date" "$PG_SUITE"

echo "=== G54 the launch date read in UTC, not Chicago ==="
plant "$MIG2" "  v_launch := public.email_gate_config_date('email_gate_launch_date')::timestamp AT TIME ZONE 'America/Chicago';" "  v_launch := public.email_gate_config_date('email_gate_launch_date')::timestamp AT TIME ZONE 'UTC';" || { bad "G54 STALE"; exit 1; }
run "G54 Chicago launch day" "LP2: signed up before the launch and never active" "$PG_SUITE"

echo "=== G55 a test address is not internal ==="
need_last email_gate_is_internal G55 "$MIG2"
plant "$MIG2" "  IF position('test' IN v_local) > 0 THEN" "  IF false THEN" || { bad "G55 STALE"; exit 1; }
run "G55 test accounts" "LP5: internal and test accounts" "$PG_SUITE"

echo "=== G56 a listed domain's subdomains are not internal ==="
plant "$MIG2" "                 OR v_domain LIKE '%.' || ltrim(lower(btrim(e.entry)), '@'))));" "                 OR false)));" || { bad "G56 STALE"; exit 1; }
run "G56 internal subdomains" "LP5: internal and test accounts" "$PG_SUITE"

echo "=== G57 activity wakes an internal account ==="
plant "$MIG2" "  IF v_launch_reason IS NOT NULL THEN" "  IF v_launch_reason IS NOT NULL AND v_activity IS NULL THEN" || { bad "G57 STALE"; exit 1; }
run "G57 internal never wakes" "LP5: internal and test accounts" "$PG_SUITE"

echo "=== G58 the launch move sends the pause note ==="
plant "$MIG2" "       AND v_reason NOT IN ('pre_launch_inactive', 'internal_account') THEN" " THEN" || { bad "G58 STALE"; exit 1; }
run "G58 no note on the launch move" "LP1: last activity before the launch date" "$PG_SUITE"

echo "=== G59 an internal account may get a milestone ==="
plant "$MIG3" $'  IF public.email_gate_is_internal(p_profile_id) THEN\n    RETURN jsonb_build_object(\'allow\', false, \'reason\', \'internal_account\');' $'  IF false THEN\n    RETURN jsonb_build_object(\'allow\', false, \'reason\', \'internal_account\');' || { bad "G59 STALE"; exit 1; }
run "G59 internal refused" "LP5: internal and test accounts" "$PG_SUITE"

echo "=== G60 milestones emitted for internal accounts ==="
plant "$MIG3" $'       AND NOT public.email_gate_is_internal(p.id)\n' "" || { bad "G60 STALE"; exit 1; }
run "G60 no milestone for internal" "LP5: internal and test accounts" "$PG_SUITE"

echo "=== G61 a parent pause email to a guardian the ruling paused ==="
plant "$MIG2" $'       AND public.email_gate_launch_pause_reason(g.id, p_now) IS NULL\n' "" || { bad "G61 STALE"; exit 1; }
run "G61 no parent email to a paused guardian" "LP4: a guardian quiet since before the launch" "$PG_SUITE"

echo "=== G62 the backfill is recorded as the system ==="
need_last email_gate_launch_backfill G62 "$MIG2"
plant "$MIG2" "    PERFORM public.email_gate_refresh(r.id, p_now, 'backfill');" "    PERFORM public.email_gate_refresh(r.id, p_now, 'system');" || { bad "G62 STALE"; exit 1; }
run "G62 backfill actor" "LP3: the backfill moves them now" "$PG_SUITE"

# ── The send window and the duplicate guard (Karl, 2026-11-02) ──────────────────────────
echo "=== G63 a missed window is caught up ==="
plant "$MIG3" "  IF p_today > p_window_hi THEN" "  IF false THEN" || { bad "G63 STALE"; exit 1; }
run "G63 no late catch-up" "MW1: the week-before email fires only on target" "$PG_SUITE"

echo "=== G64 a missed window is not recorded ==="
plant "$MIG3" $'    INSERT INTO public.email_milestone_skips (student_id, test_date, kind, reason, recorded_at)\n    VALUES (p_student_id, p_test_date, p_kind, \'window_missed\', p_now)\n    ON CONFLICT DO NOTHING;\n' "" || { bad "G64 STALE"; exit 1; }
run "G64 window_missed recorded" "MW1: the week-before email fires only on target" "$PG_SUITE"

echo "=== G65 the day-after email on the test day ==="
plant "$MIG3" "      v_target, v_target, v_target + 1, v_today, r.timezone," "      v_target, v_target - 1, v_target + 1, v_today, r.timezone," || { bad "G65 STALE"; exit 1; }
run "G65 never on the test day" "MW2: the day-after email fires the day after" "$PG_SUITE"

echo "=== G66 the release-day email a day early ==="
plant "$MIG3" "        v_release, v_release, v_release + 1, v_today, r.timezone," "        v_release, v_release - 1, v_release + 1, v_today, r.timezone," || { bad "G66 STALE"; exit 1; }
run "G66 never before release" "MW3: the release-day email fires on the release date" "$PG_SUITE"

echo "=== G67 no spacing between milestones ==="
plant "$MIG3" "                AND e.created_at > p_now - make_interval(days => public.email_gate_config_int('email_gate_milestone_spacing_days'))" "                AND false" || { bad "G67 STALE"; exit 1; }
run "G67 3-day spacing" "MW4: never two different milestone emails within 3 days" "$PG_SUITE"

echo "=== G68 milestones not stamped with the rule's clock ==="
plant "$MIG3" $'  UPDATE public.notification_events SET created_at = p_now\n   WHERE event_id = v_event AND created_at IS DISTINCT FROM p_now;\n' "" || { bad "G68 STALE"; exit 1; }
run "G68 one clock for spacing" "MW4: never two different milestone emails within 3 days" "$PG_SUITE"

echo "=== G69 the day count is not the send day's ==="
plant "$MIG3" "                         'days_until', r.test_date - v_today)," "                         'days_until', 7)," || { bad "G69 STALE"; exit 1; }
run "G69 days_until" "MW1: the week-before email fires only on target" "$PG_SUITE"

echo "=== G70 the copy says next {weekday} at 6 or 8 days ==="
plant "$TEMPLATES" "  if (daysUntil === undefined || daysUntil === 7) {" "  if (true) {" || { bad "G70 STALE"; exit 1; }
run "G70 copy true in the window" "T4: the week-before line is true anywhere in its window" "$CONTRACT"

echo "=== G71 bounced or complained addresses are emailed ==="
need_last email_gate_verdict G71 "$MIG3"
plant "$MIG3" "  IF public.email_gate_suppressed(p_profile_id) THEN" "  IF false THEN" || { bad "G71 STALE"; exit 1; }
run "G71 suppressed" "MW6: a bounced or complained address" "$PG_SUITE"

echo "=== G72 a delivery since the bounce does not clear it ==="
need_last email_gate_suppressed G72 "$MIG3"
plant "$MIG3" "                  > COALESCE((SELECT max(at) FROM ev WHERE kind = 'delivered'), '-infinity'::timestamptz)," "                  > '-infinity'::timestamptz," || { bad "G72 STALE"; exit 1; }
run "G72 bounce cleared by delivery" "MW6: a bounced or complained address" "$PG_SUITE"

echo "=== G73 a complaint is forgotten ==="
plant "$MIG3" "  SELECT EXISTS (SELECT 1 FROM ev WHERE kind = 'complained')" "  SELECT false" || { bad "G73 STALE"; exit 1; }
run "G73 complaint permanent" "MW6: a bounced or complained address" "$PG_SUITE"

echo "=== G74 a bounce on a lifecycle or campaign email is not linked by address ==="
need_last link_email_delivery_recipient G74 "$MIG3"
plant "$MIG3" "      JOIN public.profiles p ON lower(p.email) = lower(btrim(t.addr)) AND p.deleted_at IS NULL" "      JOIN public.profiles p ON false" || { bad "G74 STALE"; exit 1; }
run "G74 link by address" "MW6: a bounced or complained address" "$PG_SUITE"

echo "=== G75 the webhook links nothing ==="
plant "$WEBHOOK" $'    p_provider_event_id: providerEventId,\n    p_recipients: linkRecipients,' $'    p_provider_event_id: "none",\n    p_recipients: linkRecipients,' || { bad "G75 STALE"; exit 1; }
run "G75 webhook links the recipient" "an open is recorded once" "$NOTIF"

# ── The silent bulk pause (post-ALPHA brief, Karl 2026-11-11, item 4; SCL-281) ─────────────
echo "=== G76 the default is a real run, not a dry run ==="
need_last email_gate_pause_profiles G76 "$MIG4"
plant "$MIG4" "  p_dry_run     boolean DEFAULT true," "  p_dry_run     boolean DEFAULT false," || { bad "G76 STALE"; exit 1; }
run "G76 dry run by default" "BP1: the default is a dry run" "$PG_SUITE"

echo "=== G77 a dry run writes ==="
plant "$MIG4" $'    IF p_dry_run THEN\n      CONTINUE;\n    END IF;\n' "" || { bad "G77 STALE"; exit 1; }
run "G77 dry run writes nothing" "BP1: the default is a dry run" "$PG_SUITE"

echo "=== G78 the bulk pause sends the student pause note ==="
plant "$MIG4" "    -- Never for an under-13; the worker only updates an existing Resend contact." $'    PERFORM public.emit_notification_event(public.notification_event_id(\'email_gate_paused_notice\', r.id::text || \':bp\'), \'email_gate_paused_notice\', r.id, jsonb_build_array(jsonb_build_object(\'profile_id\', r.id, \'channels\', jsonb_build_array(\'email\'))), \'{}\'::jsonb);' || { bad "G78 STALE"; exit 1; }
run "G78 no pause note" "BP2: the real run pauses silently" "$PG_SUITE"

echo "=== G79 the parent digest pause is not opened (the nightly pass emails the parent) ==="
plant "$MIG4" $'        INSERT INTO public.email_gate_guardian_pauses (guardian_id, student_id, episode, paused_at)\n        VALUES (g.guardian_id, r.id, v_episode, p_now);' "        NULL;" || { bad "G79 STALE"; exit 1; }
run "G79 no parent pause email" "BP2: the real run pauses silently" "$PG_SUITE"

echo "=== G80 the reason is not recorded ==="
plant "$MIG4" "    VALUES (r.id, v_row.state, 'paused', p_reason, 'bulk_pause', p_now);" "    VALUES (r.id, v_row.state, 'paused', 'bulk', 'bulk_pause', p_now);" || { bad "G80 STALE"; exit 1; }
run "G80 transition carries the reason" "BP2: the real run pauses silently" "$PG_SUITE"

echo "=== G81 an already-paused student is paused again ==="
plant "$MIG4" "    IF v_found AND v_row.state = 'paused' THEN" "    IF false THEN" || { bad "G81 STALE"; exit 1; }
run "G81 idempotent" "BP3: idempotent" "$PG_SUITE"

echo "=== G82 the Resend mirror is not queued ==="
plant "$MIG4" "    PERFORM public.email_gate_enqueue_mirror(r.id, 'paused', p_now);" "    NULL;" || { bad "G82 STALE"; exit 1; }
run "G82 mirror queued" "BP4: the Resend mirror is queued" "$PG_SUITE"

echo "=== G83 the mirror is queued for an under-13 ==="
plant "$MIG4" "    PERFORM public.email_gate_enqueue_mirror(r.id, 'paused', p_now);" "    INSERT INTO public.email_gate_resend_outbox (profile_id, email_state, enqueued_at, attempts, next_attempt_at) VALUES (r.id, 'paused', p_now, 0, p_now) ON CONFLICT (profile_id) DO UPDATE SET email_state = 'paused';" || { bad "G83 STALE"; exit 1; }
run "G83 never an under-13" "BP4: the Resend mirror is queued" "$PG_SUITE"

echo "=== G84 the pause can never be woken ==="
plant "$MIG4" $'           state_since = p_now,\n           pause_episode = pause_episode + 1,' $'           state_since = \'infinity\',\n           pause_episode = pause_episode + 1,' || { bad "G84 STALE"; exit 1; }
run "G84 wake-up unchanged" "BP5: wake-up is unchanged" "$PG_SUITE"

echo "=== G85 a guardian is paused directly ==="
plant "$MIG4" "    IF r.role <> 'student' THEN" "    IF false THEN" || { bad "G85 STALE"; exit 1; }
run "G85 students only" "BP1: the default is a dry run" "$PG_SUITE"

echo "=== G86 anyone may call it ==="
plant "$MIG4" $'REVOKE ALL ON FUNCTION public.email_gate_pause_profiles(uuid[], text, boolean, timestamptz)\n  FROM PUBLIC, anon, authenticated;\n' "" || { bad "G86 STALE"; exit 1; }
run "G86 service role only" "A1: grants: service_role only" "$PG_SUITE"

echo "=== G87 any reason is accepted ==="
plant "$MIG4" "  IF p_reason IS NULL OR p_reason !~ '^[a-z][a-z0-9_]{2,63}\$' THEN" "  IF p_reason IS NULL THEN" || { bad "G87 STALE"; exit 1; }
run "G87 reason format" "BP6: a bad reason" "$PG_SUITE"

echo
echo "EMAIL GATE MUTATIONS: $PASS passed, $FAIL failed"
[ "$FAIL" = 0 ]

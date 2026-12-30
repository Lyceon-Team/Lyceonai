-- ---------------------------------------------------------------------------
-- LYCEON-MIGRATION-REVIEWED
--
-- Joining and leaving a program, and telling the people a seat concerns.
--
-- @spec [Doc-01_V8 §16, §35, §38.3; SCL-292; docs/plans/Program_View_Plan.md Step 2;
--        contracts/notifications.contract.md §2, §5, §8, §15; Karl, 2026-12-24, 2026-12-27 and
--        2026-12-30] | @implemented [2026-12-30]
--
-- plain English:
--   * claim_program_seat: the one way a student joins. It holds the student's row and the
--     program's row, so two students cannot share the last seat, and refuses before the start
--     date, after the end date, under 13, with no birth date, when full, or while another
--     program is running. A retry by the same student gets the same answer and writes nothing.
--   * A program code looked up on /join has its own limit, 300 an hour per IP address (Karl,
--     2026-12-27, change 2: a school's students share one address). The guardian invite limit
--     stays at 60.
--   * emit_program_notices: a linked parent is told when their student joins, in the same
--     transaction, once.
--
-- OWNER-RUN. Karl applies to prod, after 20261227000000 and before the code that calls these
-- functions is deployed. DO NOT auto-apply.
--
-- rollback:
--   DROP FUNCTION IF EXISTS public.claim_program_seat(text, uuid, text, text);
--   UPDATE public.rate_limit_runtime_config SET value = value - 'program_code_lookup_ip'
--    WHERE key = 'bucket_definitions';
--   DROP FUNCTION IF EXISTS public.emit_program_notices(uuid, text, uuid);
--   (then re-run the CHECK and email_category of 20261126000000)
-- ---------------------------------------------------------------------------

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. P2-2: claiming a seat
-- ---------------------------------------------------------------------------
-- Returns {outcome}, and for 'claimed' also {seat_id, created}.
CREATE FUNCTION public.claim_program_seat(
  p_code           text,
  p_student_id     uuid,
  p_notice_version text,
  p_request_id     text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_student public.profiles;
  v_program public.programs;
  v_seat    record;
  v_seat_id uuid;
BEGIN
  -- Always the student first, then the program, so two claims never wait on each other.
  SELECT * INTO v_student FROM public.profiles
   WHERE id = p_student_id AND role = 'student' AND deleted_at IS NULL
   FOR NO KEY UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'claimant is not a student' USING ERRCODE = 'LY006';
  END IF;
  SELECT * INTO v_program FROM public.programs WHERE code = p_code FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('outcome', 'not_found');
  END IF;
  IF v_program.ends_at <= now() THEN
    RETURN jsonb_build_object('outcome', 'ended');
  END IF;
  -- G-8: a seat is written only when access begins, so the LISA history trigger sees it.
  IF v_program.starts_at > now() THEN
    RETURN jsonb_build_object('outcome', 'not_started');
  END IF;

  SELECT m.id, m.program_id, p.ends_at INTO v_seat
    FROM public.program_members m JOIN public.programs p ON p.id = m.program_id
   WHERE m.profile_id = p_student_id AND m.member_type = 'student' AND m.status = 'active';
  IF v_seat.program_id = v_program.id THEN
    RETURN jsonb_build_object('outcome', 'claimed', 'seat_id', v_seat.id, 'created', false);
  END IF;

  IF v_student.date_of_birth IS NULL THEN
    RETURN jsonb_build_object('outcome', 'birth_date_missing');
  END IF;
  -- The database's one "13 or older" rule.
  IF NOT public.marketing_opt_in_age_eligible(v_student.date_of_birth) THEN
    RETURN jsonb_build_object('outcome', 'under_13');
  END IF;
  IF v_seat.ends_at > now() THEN
    RETURN jsonb_build_object('outcome', 'other_program');
  END IF;
  IF (SELECT count(*) FROM public.program_members
       WHERE program_id = v_program.id AND member_type = 'student' AND status = 'active')
     >= v_program.seat_limit THEN
    RETURN jsonb_build_object('outcome', 'full');
  END IF;

  -- A seat whose program has ended, which the daily job has not reached yet.
  UPDATE public.program_members SET status = 'ended', ended_at = now() WHERE id = v_seat.id;
  INSERT INTO public.program_members (program_id, profile_id, member_type, notice_version)
  VALUES (v_program.id, p_student_id, 'student', p_notice_version)
  RETURNING id INTO v_seat_id;

  INSERT INTO public.audit_logs (actor_profile_id, target_profile_id, action, changes, context)
  VALUES (p_student_id, p_student_id, 'program_seat_joined',
          jsonb_build_object('program_id', v_program.id, 'seat_id', v_seat_id,
                             'notice_version', p_notice_version),
          jsonb_build_object('request_id', p_request_id));
  PERFORM public.emit_program_notices(v_program.id, 'joined', v_seat_id);

  RETURN jsonb_build_object('outcome', 'claimed', 'seat_id', v_seat_id, 'created', true);
END;
$fn$;
REVOKE ALL ON FUNCTION public.claim_program_seat(text, uuid, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_program_seat(text, uuid, text, text) TO service_role;

-- ---------------------------------------------------------------------------
-- 2. P2-1: the program code's own lookup limit
-- ---------------------------------------------------------------------------
UPDATE public.rate_limit_runtime_config
   SET value = value || jsonb_build_object(
         'program_code_lookup_ip', jsonb_build_object('limit', 300, 'window_seconds', 3600)),
       updated_at = now()
 WHERE key = 'bucket_definitions';
DO $rl$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.rate_limit_runtime_config
                  WHERE key = 'bucket_definitions' AND value ? 'program_code_lookup_ip') THEN
    RAISE EXCEPTION 'program join migration: bucket_definitions row missing; program_code_lookup_ip was not seeded';
  END IF;
END
$rl$;

-- ---------------------------------------------------------------------------
-- 3. P2-4: the program notices
-- ---------------------------------------------------------------------------
-- Event types (contract C1.1; list otherwise identical to 20261126000000).
ALTER TABLE public.notification_events
  DROP CONSTRAINT IF EXISTS notification_events_type_check;
ALTER TABLE public.notification_events
  ADD CONSTRAINT notification_events_type_check
  CHECK (event_type IN ('guardian_linked',
                        'guardian_unlinked',
                        'full_length_week',
                        'full_length_tomorrow',
                        'exam_score_report_requested',
                        'renewal_decision_requested',
                        'qotd_daily',
                        'study_plan_changed',
                        'missed_plan_alert',
                        'back_on_track',
                        'guardian_daily_digest',
                        'review_ask',
                        'lifecycle_reminder_due',
                        'lifecycle_diagnostic_unfinished',
                        'lifecycle_pro_no_plan',
                        'lifecycle_practising_free',
                        'sat_week_before',
                        'sat_day_after',
                        'sat_scores_released',
                        'email_gate_paused_notice',
                        'email_gate_guardian_paused',
                        'program_joined'));

-- The category of every email kind (body otherwise identical to 20261126000000; G01 and G02 in
-- scripts/ci/email-gate.mutations.sh aim here).
CREATE OR REPLACE FUNCTION public.email_category(p_kind text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public, pg_temp
AS $fn$
BEGIN
  RETURN CASE
    WHEN p_kind IN ('guardian_linked', 'guardian_unlinked', 'exam_score_report_requested',
                    'renewal_decision_requested', 'welcome', 'entitled', 'program_joined')
      THEN 'always'
    WHEN p_kind IN ('qotd_daily', 'study_plan_changed', 'missed_plan_alert', 'back_on_track',
                    'full_length_week', 'full_length_tomorrow', 'guardian_daily_digest',
                    'review_ask', 'lifecycle_reminder_due', 'lifecycle_diagnostic_unfinished',
                    'lifecycle_pro_no_plan', 'lifecycle_practising_free', 'manual_campaign')
      THEN 'governed'
    WHEN p_kind IN ('sat_week_before', 'sat_day_after', 'sat_scores_released')
      THEN 'milestone'
    WHEN p_kind IN ('email_gate_paused_notice', 'email_gate_guardian_paused')
      THEN 'notice'
    ELSE public.email_category_unknown(p_kind)
  END;
END;
$fn$;

-- The one writer of a program's notices, in the caller's transaction. Source id = seat + stage, so
-- a repeat writes nothing. Parents are read from guardian_links itself, not from the access gate.
CREATE FUNCTION public.emit_program_notices(
  p_program_id uuid,
  p_stage      text,
  p_seat_id    uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_seat record;
BEGIN
  FOR v_seat IN
    SELECT m.id, m.profile_id, p.name, s.display_name,
           (SELECT COALESCE(jsonb_agg(DISTINCT l.guardian_profile_id), '[]'::jsonb)
              FROM public.guardian_links l
              JOIN public.profiles g ON g.id = l.guardian_profile_id AND g.deleted_at IS NULL
             WHERE l.student_profile_id = m.profile_id AND l.status = 'active') AS parents
      FROM public.program_members m
      JOIN public.programs p ON p.id = m.program_id
      JOIN public.profiles s ON s.id = m.profile_id AND s.deleted_at IS NULL
     WHERE m.program_id = p_program_id AND m.member_type = 'student' AND m.id = p_seat_id
  LOOP
    PERFORM public.emit_notification_event(
      public.notification_event_id('program_joined', v_seat.id::text),
      'program_joined',
      v_seat.profile_id,
      (SELECT COALESCE(jsonb_agg(jsonb_build_object(
                'profile_id', parent, 'channels', jsonb_build_array('in_app', 'email'))), '[]'::jsonb)
         FROM jsonb_array_elements(v_seat.parents) parent),
      jsonb_build_object('student_display_name', COALESCE(v_seat.display_name, ''),
                         'program_name', v_seat.name));
  END LOOP;
END;
$fn$;
REVOKE ALL ON FUNCTION public.emit_program_notices(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.emit_program_notices(uuid, text, uuid) TO service_role;

COMMIT;

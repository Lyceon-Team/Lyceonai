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
--
-- OWNER-RUN. Karl applies to prod, after 20261227000000 and before the code that calls these
-- functions is deployed. DO NOT auto-apply.
--
-- rollback:
--   DROP FUNCTION IF EXISTS public.claim_program_seat(text, uuid, text, text);
--   UPDATE public.rate_limit_runtime_config SET value = value - 'program_code_lookup_ip'
--    WHERE key = 'bucket_definitions';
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

COMMIT;

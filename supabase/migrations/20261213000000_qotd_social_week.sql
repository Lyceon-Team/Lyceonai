-- QOTD social: the weekly #social post reads next week's scheduled days ahead of time.
--
-- @spec [Owner brief "QOTD social output" (Karl, 2026-12-01): "Replace the nightly #social QOTD
--   post with one weekly post, sent Thursday, covering next Mon-Sun ... If any day in that week
--   has no qotd_schedule row yet, post nothing and send an ops alert"; Karl's ruling 2026-12-01
--   (in session): "Approve DB read + Slack" (next week's slides, answer slide included, are read
--   with the service role and uploaded to #social before those days go live), superseding for
--   this job the 2026-10-07 "public payload only, no question content to any third party"]
--   | @implemented [2026-12-01]
--
-- plain English:
--   1. qotd_social_week(p_start, p_end): the scheduled days in [p_start, p_end], in the SAME row
--      shape as qotd_question_for (so the one projection, toArchiveResponse, serves it), but with
--      no "not after today" guard: it exists to read days that have not gone live. It carries
--      their answers, so it is service_role only, and it refuses a span wider than 14 days so it
--      can never serve as a bulk export of the schedule. A scheduled day whose question is no
--      longer published (or is flagged) is left out, exactly as qotd_question_for leaves it out;
--      the weekly job treats a left-out day as missing and alerts.
--   2. The ops-alert ledger accepts one more condition, qotd_social_week_incomplete. It is NOT
--      added to qotd_recovery_due's list: the weekly post has no recovery message.
-- Grants: EXECUTE to service_role only (Coding Standards §6.1).
-- Mutations: none target an existing function body; qotd_social_week is new.
--
-- OWNER-RUN. Karl applies to prod. DO NOT auto-apply. LYCEON-MIGRATION-REVIEWED
--
-- rollback (in this order):
--   DROP FUNCTION IF EXISTS public.qotd_social_week(date, date);
--   DELETE FROM public.ops_alert_deliveries WHERE condition = 'qotd_social_week_incomplete';
--   ALTER TABLE public.ops_alert_deliveries DROP CONSTRAINT ops_alert_deliveries_condition_check;
--   ALTER TABLE public.ops_alert_deliveries ADD CONSTRAINT ops_alert_deliveries_condition_check
--     CHECK (condition IN ('qotd_schedule_failed', 'qotd_horizon_low', 'qotd_no_question_today',
--       'qotd_recovered', 'ops_test', 'ops_slack_unconfigured', 'ops_email_unconfigured'));
-- ============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.qotd_social_week(p_start date, p_end date)
RETURNS TABLE (
  qotd_date date,
  question_id text,
  section text,
  domain text,
  skill_codes text[],
  difficulty integer,
  item_type text,
  stem text,
  passage text,
  options jsonb,
  correct_answer text,
  correct_variants text[],
  explanation text,
  attempts integer,
  correct integer,
  option_order text[],
  correct_display_letter text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
BEGIN
  IF p_start IS NULL OR p_end IS NULL OR p_end < p_start OR p_end - p_start > 13 THEN
    RAISE EXCEPTION 'qotd_social_week: span must be 1 to 14 days (got % to %)', p_start, p_end
      USING ERRCODE = '22023';
  END IF;
  RETURN QUERY
  SELECT s.qotd_date, q.id, q.section, q.domain, q.skill_codes, q.difficulty, q.item_type,
         q.stem, q.passage, q.options, q.correct_answer, q.correct_variants, q.explanation,
         0, 0,
         s.option_order, s.correct_display_letter
    FROM public.qotd_schedule s
    JOIN public.questions q ON q.id = s.question_id
   WHERE s.qotd_date BETWEEN p_start AND p_end
     AND q.status = 'published'
     AND (q.issue_flags IS NULL OR array_length(q.issue_flags, 1) IS NULL)
   ORDER BY s.qotd_date;
END;
$fn$;

REVOKE ALL ON FUNCTION public.qotd_social_week(date, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.qotd_social_week(date, date) TO service_role;

ALTER TABLE public.ops_alert_deliveries
  DROP CONSTRAINT IF EXISTS ops_alert_deliveries_condition_check;
ALTER TABLE public.ops_alert_deliveries
  ADD CONSTRAINT ops_alert_deliveries_condition_check CHECK (condition IN (
    'qotd_schedule_failed',
    'qotd_horizon_low',
    'qotd_no_question_today',
    'qotd_recovered',
    'qotd_social_week_incomplete',
    'ops_test',
    'ops_slack_unconfigured',
    'ops_email_unconfigured'
  ));

COMMIT;

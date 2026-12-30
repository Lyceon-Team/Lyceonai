-- ---------------------------------------------------------------------------
-- LYCEON-MIGRATION-REVIEWED
--
-- Program seats: advisors, tutors and teachers see their own students through the guardian gate.
--
-- @spec [Doc-01_V8 §16, §19, §20, §35, §38; SCL-292; docs/plans/Program_View_Plan.md Step 1;
--        Karl, 2026-12-24 (spec) and 2026-12-27 (plan)] | @implemented [2026-12-27]
--
-- plain English:
--   * public.programs: one row per program, with its join code, seat limit, dates and LISA switch.
--     Written only by the owner's SQL file (scripts/ops/program-create.sql).
--   * public.program_members: a student's seat, or a staff membership, in one program. An advisor,
--     a tutor and a teacher are all 'staff'. A person holds at most one active student seat.
--   * own_plan_active: today's entitlement_active body, unchanged, under a new name: does the
--     student's own plan row (paid by them or a parent) grant access?
--   * program_seat_active: does the student hold an active seat in a program that has started and
--     not ended? The one definition of a live seat.
--   * entitlement_active: own plan, or a live seat. Every existing caller follows with no change.
--     A seat is never written into `entitlements`, which Stripe's webhook owns.
--   * guardian_view_decision: where it answered 'not_linked', it now answers 'allow_program' when
--     the caller is active staff in the program that holds the student's live seat. An active
--     parent link is still decided first, by the same lines as before. 'allow_program' is its own
--     answer, not 'allow', because the parent alerts, digests, email pauses and review ask compare
--     the answer to 'allow', and program staff are none of those.
--   * program_members_sync_tutor_conversations: a seat starting or ending runs the function a plan
--     change runs, so LISA history leaves or joins the 7-day deletion clock. An end date passing
--     is not a write; the daily billing-lapse job ends those seats (billing-lapse.ts).
--   * exam_score_renewal_candidates, exam_renewal_no_answer_candidates: the two questions about
--     renewing a plan after an exam ask own_plan_active, because a seat renews nothing (plan G-10;
--     Karl, 2026-12-30).
--
-- OWNER-RUN. Karl applies to prod, before the code that reads these functions is deployed.
-- DO NOT auto-apply.
--
-- rollback (in this order; seats and memberships are lost):
--   re-run the CREATE OR REPLACE FUNCTION public.exam_score_renewal_candidates block of
--     20261029000000_test_dates_and_consent_guard.sql, and the
--     public.exam_renewal_no_answer_candidates block of 20261015000000_exam_score_renewal_decision.sql;
--   re-run the CREATE OR REPLACE FUNCTION public.entitlement_active block and grants of
--     20261211000000_billing_lapse.sql;
--   re-run the CREATE OR REPLACE FUNCTION public.guardian_view_decision block and its COMMENT from
--     20260827000000_guardian_view_decision.sql;
--   DROP FUNCTION IF EXISTS public.program_seat_active(uuid);
--   DROP FUNCTION IF EXISTS public.own_plan_active(uuid);
--   DROP TABLE IF EXISTS public.program_members;
--   DROP TABLE IF EXISTS public.programs;
-- ---------------------------------------------------------------------------

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. P1-1: the program and its members
-- ---------------------------------------------------------------------------
CREATE TABLE public.programs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL CHECK (btrim(name) <> ''),
  code          text NOT NULL,
  seat_limit    integer NOT NULL CHECK (seat_limit > 0),
  starts_at     timestamptz NOT NULL,
  ends_at       timestamptz NOT NULL,
  -- Covers seats the program provides, never a plan the student or a parent pays for (R7).
  lisa_enabled  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT programs_code_key UNIQUE (code),
  -- STUDENT_LINK_CODE_ALPHABET and _LENGTH (packages/shared/src/student-link-code-schema.ts).
  CONSTRAINT programs_code_format CHECK (code ~ '^[2-9A-HJKMNP-Z]{6}$'),
  CONSTRAINT programs_ends_after_start CHECK (ends_at > starts_at)
);

CREATE TABLE public.program_members (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- RESTRICT: a program is ended, not deleted, while anyone was ever in it.
  program_id      uuid NOT NULL REFERENCES public.programs(id) ON DELETE RESTRICT,
  -- CASCADE: a membership is personal data and goes with the account.
  profile_id      uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  member_type     text NOT NULL CHECK (member_type IN ('student', 'staff')),
  status          text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  -- The version of the "what staff can see" notice the student was shown. Staff have none.
  notice_version  text,
  joined_at       timestamptz NOT NULL DEFAULT now(),
  ended_at        timestamptz,
  CONSTRAINT program_members_student_saw_notice
    CHECK ((member_type = 'student') = (notice_version IS NOT NULL)),
  CONSTRAINT program_members_ended_has_time
    CHECK ((status = 'ended') = (ended_at IS NOT NULL))
);

-- One program at a time for a student (R8).
CREATE UNIQUE INDEX program_members_one_active_seat
  ON public.program_members (profile_id)
  WHERE member_type = 'student' AND status = 'active';
CREATE UNIQUE INDEX program_members_one_active_staff
  ON public.program_members (program_id, profile_id)
  WHERE member_type = 'staff' AND status = 'active';
-- The seat count and the staff list read by program; account deletion reads by profile.
CREATE INDEX idx_program_members_program ON public.program_members (program_id, status);
CREATE INDEX idx_program_members_profile ON public.program_members (profile_id);

ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.programs, public.program_members FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.programs, public.program_members TO service_role;

-- ---------------------------------------------------------------------------
-- 2. P1-2: a live seat is access
-- ---------------------------------------------------------------------------
-- The body of entitlement_active from 20261211000000_billing_lapse.sql, unchanged.
CREATE OR REPLACE FUNCTION public.own_plan_active(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.entitlements e
     WHERE e.profile_id = p_profile_id
       AND (e.status IN ('active', 'trialing')
            OR (e.status = 'past_due'
                AND (e.grace_period_ends_at IS NULL OR e.grace_period_ends_at > now())))
  );
$$;
REVOKE ALL ON FUNCTION public.own_plan_active(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.own_plan_active(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.program_seat_active(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.program_members m
      JOIN public.programs p ON p.id = m.program_id
     WHERE m.profile_id = p_profile_id
       AND m.member_type = 'student'
       AND m.status = 'active'
       AND p.starts_at <= now()
       AND p.ends_at > now()
  );
$$;
REVOKE ALL ON FUNCTION public.program_seat_active(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.program_seat_active(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.entitlement_active(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT public.own_plan_active(p_profile_id) OR public.program_seat_active(p_profile_id);
$$;
REVOKE ALL ON FUNCTION public.entitlement_active(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.entitlement_active(uuid) TO service_role;

-- ---------------------------------------------------------------------------
-- 3. P1-3: the gate's program answer
-- ---------------------------------------------------------------------------
-- A student holds at most one active seat (program_members_one_active_seat), so the seat joined
-- here and the one program_seat_active finds live are the same row.
CREATE OR REPLACE FUNCTION public.guardian_view_decision(
    p_guardian_id uuid,
    p_student_id  uuid
) RETURNS text
    LANGUAGE sql
    STABLE
    SECURITY DEFINER
    SET search_path TO 'public', 'pg_temp'
    AS $$
  SELECT CASE
    WHEN NOT EXISTS (
      SELECT 1 FROM public.guardian_links gl
      WHERE gl.guardian_profile_id = p_guardian_id
        AND gl.student_profile_id  = p_student_id
        AND gl.status              = 'active'
    ) THEN CASE
      WHEN EXISTS (
        SELECT 1 FROM public.program_members staff
          JOIN public.program_members seat ON seat.program_id = staff.program_id
        WHERE staff.profile_id  = p_guardian_id
          AND staff.member_type = 'staff'
          AND staff.status      = 'active'
          AND seat.profile_id   = p_student_id
          AND seat.member_type  = 'student'
          AND seat.status       = 'active'
      ) AND public.program_seat_active(p_student_id) THEN 'allow_program'
      ELSE 'not_linked'
    END
    WHEN NOT public.entitlement_active(p_student_id) THEN 'student_unentitled'
    ELSE 'allow'
  END;
$$;
REVOKE ALL ON FUNCTION public.guardian_view_decision(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.guardian_view_decision(uuid, uuid) TO service_role;

COMMENT ON FUNCTION public.guardian_view_decision(uuid, uuid) IS
  'THE guardian-visibility derivation (Doc 01 V8 §35 + §38.1, Doc 05B §10.1/§10.3; SCL-292). '
  'Returns allow | allow_program | not_linked | student_unentitled. Service-role only: the '
  'guardian id is an argument, so direct callers could otherwise probe arbitrary link pairs.';

-- ---------------------------------------------------------------------------
-- 4. P1-7: LISA history follows the seat
-- ---------------------------------------------------------------------------
-- The function `entitlements` already runs (20260922010000), unchanged: it reads only profile_id.
CREATE TRIGGER program_members_sync_tutor_conversations
  AFTER INSERT OR UPDATE OF status ON public.program_members
  FOR EACH ROW
  WHEN (NEW.member_type = 'student')
  EXECUTE FUNCTION public.sync_tutor_conversations_on_entitlement_change();

-- ---------------------------------------------------------------------------
-- 5. G-10: only a running plan has a renewal to decide
-- ---------------------------------------------------------------------------
-- Both bodies restated from their last definitions (20261029000000 and 20261015000000) with one
-- change each: they ask own_plan_active, not entitlement_active. A seat gives access but renews
-- nothing, so a student with a seat and an ended plan is not asked about that plan.
CREATE OR REPLACE FUNCTION public.exam_score_renewal_candidates(
  p_offset_days        integer,
  p_max_exam_age_days  integer,
  p_lead_days          integer,
  p_limit              integer     DEFAULT 500,
  p_now                timestamptz DEFAULT now()
) RETURNS TABLE (
  student_id        uuid,
  payer_profile_id  uuid,
  timezone          text,
  anchor            text,
  occasion_key      date,
  outcome           text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  WITH resolved AS (
    SELECT e.profile_id                          AS student_id,
           e.payer_profile_id,
           e.cancel_at_period_end,
           e.current_period_end,
           COALESCE(sp.timezone, 'UTC')          AS timezone,
           -- SCL-223: the occasion among the student's dates, chosen so that one stored date
           -- behaves exactly as the single column did (see study_profile_occasion_exam_date).
           public.study_profile_occasion_exam_date(
             COALESCE(sp.target_exam_dates, '{}'::date[]),
             (p_now AT TIME ZONE COALESCE(sp.timezone, 'UTC'))::date,
             p_max_exam_age_days
           )                                     AS target_exam_date,
           (p_now AT TIME ZONE COALESCE(sp.timezone, 'UTC'))::date AS today_local
      FROM public.entitlements e
      LEFT JOIN public.student_study_profile sp ON sp.student_id = e.profile_id
  ),
  due AS (
    SELECT r.student_id, r.payer_profile_id, r.timezone, r.cancel_at_period_end,
           'exam_date'::text  AS anchor,
           r.target_exam_date AS occasion_key
      FROM resolved r
     WHERE r.target_exam_date IS NOT NULL
       AND r.target_exam_date <= r.today_local - p_offset_days
       AND r.target_exam_date >= r.today_local - p_max_exam_age_days
    UNION ALL
    SELECT r.student_id, r.payer_profile_id, r.timezone, r.cancel_at_period_end,
           'billing_cycle'::text,
           (r.current_period_end AT TIME ZONE r.timezone)::date
      FROM resolved r
     WHERE r.current_period_end IS NOT NULL
       AND (r.target_exam_date IS NULL
            OR r.target_exam_date < r.today_local - p_max_exam_age_days)
       AND (r.current_period_end AT TIME ZONE r.timezone)::date >  r.today_local
       AND (r.current_period_end AT TIME ZONE r.timezone)::date - p_lead_days <= r.today_local
  )
  SELECT d.student_id, d.payer_profile_id, d.timezone, d.anchor, d.occasion_key,
         CASE
           WHEN NOT public.own_plan_active(d.student_id) THEN 'skipped_no_entitlement'
           -- Edge case 8: the subscription is already ending. Asking somebody to decide
           -- something they have already decided is worse than saying nothing.
           WHEN d.cancel_at_period_end IS TRUE             THEN 'skipped_cancel_pending'
           -- Edge case 6, at the prompt as well as at the sweep: a student who answered is not
           -- asked again.
           WHEN EXISTS (SELECT 1 FROM public.exam_renewal_decisions x
                         WHERE x.student_id   = d.student_id
                           AND x.occasion_key = d.occasion_key) THEN 'skipped_answered'
           ELSE NULL
         END AS outcome
    FROM due d
   ORDER BY d.student_id, d.anchor, d.occasion_key
   LIMIT p_limit;
$$;
REVOKE ALL ON FUNCTION public.exam_score_renewal_candidates(integer, integer, integer, integer, timestamptz)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.exam_score_renewal_candidates(integer, integer, integer, integer, timestamptz)
  TO service_role;

CREATE OR REPLACE FUNCTION public.exam_renewal_no_answer_candidates(
  p_window_days integer,
  p_limit       integer     DEFAULT 500,
  p_now         timestamptz DEFAULT now()
) RETURNS TABLE (
  student_id             uuid,
  anchor                 text,
  occasion_key           date,
  stripe_subscription_id text,
  outcome                text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  WITH prompts AS (
    SELECT ne.subject_profile_id                     AS student_id,
           ne.payload ->> 'anchor'                   AS anchor,
           (ne.payload ->> 'occasion_key')::date     AS occasion_key,
           MIN(ne.created_at)                        AS prompted_at
      FROM public.notification_events ne
     WHERE ne.event_type IN ('exam_score_report_requested', 'renewal_decision_requested')
     GROUP BY 1, 2, 3
  )
  SELECT p.student_id,
         p.anchor,
         p.occasion_key,
         e.stripe_subscription_id,
         CASE
           WHEN NOT public.own_plan_active(p.student_id) THEN 'skipped_no_entitlement'
           WHEN e.cancel_at_period_end IS TRUE             THEN 'skipped_cancel_pending'
           WHEN sp.target_exam_date IS NOT NULL
            AND sp.target_exam_date >
                (p_now AT TIME ZONE COALESCE(sp.timezone, 'UTC'))::date
                                                            THEN 'skipped_new_exam_date'
           WHEN EXISTS (SELECT 1 FROM public.exam_renewal_decisions x
                         WHERE x.student_id   = p.student_id
                           AND x.occasion_key = p.occasion_key
                           AND x.decision     = 'retaking')  THEN 'skipped_answered'
           ELSE NULL
         END AS outcome
    FROM prompts p
    JOIN public.entitlements e ON e.profile_id = p.student_id
    LEFT JOIN public.student_study_profile sp ON sp.student_id = p.student_id
   WHERE p.prompted_at <= p_now - make_interval(days => p_window_days)
   ORDER BY p.student_id, p.occasion_key
   LIMIT p_limit;
$$;
REVOKE ALL ON FUNCTION public.exam_renewal_no_answer_candidates(integer, integer, timestamptz)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.exam_renewal_no_answer_candidates(integer, integer, timestamptz)
  TO service_role;

COMMIT;

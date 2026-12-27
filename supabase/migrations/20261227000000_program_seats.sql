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
--
-- OWNER-RUN. Karl applies to prod, before the code that reads these functions is deployed.
-- DO NOT auto-apply.
--
-- rollback (in this order; seats and memberships are lost):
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

COMMIT;

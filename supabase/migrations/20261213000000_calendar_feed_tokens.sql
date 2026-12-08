-- ---------------------------------------------------------------------------
-- LYCEON-MIGRATION-REVIEWED
--
-- Study calendar subscription feed: the secret links a student pastes into Google Calendar,
-- Apple Calendar or Outlook.
--
-- @spec [owner brief "Study Calendar Export (iCal / Google Calendar / Outlook)" (2026-12-08);
--        owner rulings of 2026-12-08 on that brief, recorded in SCL-291: the secret-URL
--        feed is an allowed calendar read (Doc 05F §7.12, Doc 01 §7), students 13+ only;
--        Doc 05F §4 / §18 (account deletion: declarative ON DELETE CASCADE)]
--        | @implemented [2026-12-08]
--
-- plain English:
--   * public.calendar_feed_tokens: one row per link a student has made. Only the SHA-256 (hex)
--     of the token is stored, never the token. A link is live while revoked_at is NULL, and a
--     student has at most one live link (partial unique index). Rows are never updated except
--     to revoke; a reset revokes the live row and inserts a new one, so the old URL stops
--     working in the same transaction the new one starts.
--   * calendar_feed_issue: make a new link for a student, revoking any live one. Returns the
--     new row's id (the feed id, a random value that appears in event UIDs instead of the
--     student id) and its created_at.
--   * calendar_feed_revoke: turn the student's live link off. Returns whether one was live.
--   * calendar_feed_status: the live link's created_at, or NULL. Never the hash.
--   * calendar_feed_lookup: the feed id and student id for a live token hash, or no row. The
--     feed route decides everything else (role, age, deletion, entitlement) on every fetch.
--   * Issue and revoke write an audit_logs row (calendar_feed_issued / _reissued / _revoked).
--   * Rate limits: calendar_feed_fetch, keyed on the feed's student, 60 an hour. Calendar apps
--     poll every few hours; Google, Apple and Microsoft fetch from shared IPs, so a per-IP
--     bucket would throttle every student behind the same fetcher. calendar_feed_issue, keyed
--     on the signed-in student, 10 a day: making or resetting a link.
--
-- Security: every function is SECURITY DEFINER with EXECUTE granted to service_role only. The
--   table has RLS on, no policies, and grants to service_role only (the guardian_invites
--   pattern, 20261206000000).
--
-- Deletion: student_id references profiles ON DELETE CASCADE, so the account-deletion
--   executor's DELETE FROM profiles removes every link (scripts/ci/fk-delete-action-guard.sql).
--
-- OWNER-RUN. Karl applies to prod. DO NOT auto-apply.
--
-- Rollback:
--   DROP FUNCTION IF EXISTS public.calendar_feed_lookup(text);
--   DROP FUNCTION IF EXISTS public.calendar_feed_status(uuid);
--   DROP FUNCTION IF EXISTS public.calendar_feed_revoke(uuid, text);
--   DROP FUNCTION IF EXISTS public.calendar_feed_issue(uuid, text, text);
--   DROP FUNCTION IF EXISTS public.calendar_feed_audit(text, uuid, uuid, text);
--   DROP TABLE IF EXISTS public.calendar_feed_tokens;
--   UPDATE public.rate_limit_runtime_config
--      SET value = value - 'calendar_feed_fetch' - 'calendar_feed_issue'
--    WHERE key = 'bucket_definitions';
-- ---------------------------------------------------------------------------

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. The table
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.calendar_feed_tokens (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token_hash  text        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  revoked_at  timestamptz,
  CONSTRAINT calendar_feed_tokens_token_hash_key UNIQUE (token_hash),
  CONSTRAINT calendar_feed_tokens_token_is_sha256_hex CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  CONSTRAINT calendar_feed_tokens_revoked_after_created CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);

COMMENT ON TABLE public.calendar_feed_tokens IS
  'Secret calendar-subscription links (owner brief 2026-12-08). SHA-256 of the token only; at most one live link per student; service_role only.';

CREATE UNIQUE INDEX IF NOT EXISTS calendar_feed_tokens_one_live_per_student
  ON public.calendar_feed_tokens (student_id) WHERE revoked_at IS NULL;

ALTER TABLE public.calendar_feed_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.calendar_feed_tokens FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.calendar_feed_tokens TO service_role;

-- ---------------------------------------------------------------------------
-- 2. Audit
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.calendar_feed_audit(
  p_action     text,
  p_student_id uuid,
  p_feed_id    uuid,
  p_request_id text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
BEGIN
  IF p_action NOT IN ('calendar_feed_issued', 'calendar_feed_reissued', 'calendar_feed_revoked') THEN
    RAISE EXCEPTION 'unknown calendar feed audit action %', p_action USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.audit_logs (actor_profile_id, target_profile_id, action, changes, context)
  VALUES (
    p_student_id, p_student_id, p_action, '{}'::jsonb,
    jsonb_build_object('request_id', p_request_id, 'feed_id', p_feed_id)
  );
END;
$fn$;

-- ---------------------------------------------------------------------------
-- 3. Issue (and reset), revoke, status, lookup
-- ---------------------------------------------------------------------------
-- A reset is an issue while a link is live: the live row is revoked and the new one inserted
-- in one transaction, under a per-student advisory lock so two concurrent resets cannot both
-- see "no live link" and collide on the partial unique index.
CREATE OR REPLACE FUNCTION public.calendar_feed_issue(
  p_student_id uuid,
  p_token_hash text,
  p_request_id text DEFAULT NULL
) RETURNS TABLE (feed_id uuid, created_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_revoked integer;
  v_id      uuid;
  v_created timestamptz;
BEGIN
  IF p_student_id IS NULL OR p_token_hash IS NULL THEN
    RAISE EXCEPTION 'calendar_feed_issue: student and token hash are required' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('calendar_feed:' || p_student_id::text, 0));

  UPDATE public.calendar_feed_tokens t
     SET revoked_at = now()
   WHERE t.student_id = p_student_id AND t.revoked_at IS NULL;
  GET DIAGNOSTICS v_revoked = ROW_COUNT;

  INSERT INTO public.calendar_feed_tokens (student_id, token_hash)
  VALUES (p_student_id, p_token_hash)
  RETURNING id, calendar_feed_tokens.created_at INTO v_id, v_created;

  PERFORM public.calendar_feed_audit(
    CASE WHEN v_revoked > 0 THEN 'calendar_feed_reissued' ELSE 'calendar_feed_issued' END,
    p_student_id, v_id, p_request_id
  );
  RETURN QUERY SELECT v_id, v_created;
END;
$fn$;

CREATE OR REPLACE FUNCTION public.calendar_feed_revoke(
  p_student_id uuid,
  p_request_id text DEFAULT NULL
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_id uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('calendar_feed:' || p_student_id::text, 0));
  UPDATE public.calendar_feed_tokens t
     SET revoked_at = now()
   WHERE t.student_id = p_student_id AND t.revoked_at IS NULL
  RETURNING t.id INTO v_id;
  IF v_id IS NULL THEN
    RETURN false;
  END IF;
  PERFORM public.calendar_feed_audit('calendar_feed_revoked', p_student_id, v_id, p_request_id);
  RETURN true;
END;
$fn$;

CREATE OR REPLACE FUNCTION public.calendar_feed_status(
  p_student_id uuid
) RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
  SELECT t.created_at
    FROM public.calendar_feed_tokens t
   WHERE t.student_id = p_student_id AND t.revoked_at IS NULL;
$fn$;

CREATE OR REPLACE FUNCTION public.calendar_feed_lookup(
  p_token_hash text
) RETURNS TABLE (feed_id uuid, student_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
  SELECT t.id, t.student_id
    FROM public.calendar_feed_tokens t
   WHERE t.token_hash = p_token_hash AND t.revoked_at IS NULL;
$fn$;

REVOKE ALL ON FUNCTION public.calendar_feed_audit(text, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.calendar_feed_issue(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.calendar_feed_revoke(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.calendar_feed_status(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.calendar_feed_lookup(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calendar_feed_issue(uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.calendar_feed_revoke(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.calendar_feed_status(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.calendar_feed_lookup(text) TO service_role;

-- ---------------------------------------------------------------------------
-- 4. Rate limit
-- ---------------------------------------------------------------------------
UPDATE public.rate_limit_runtime_config
SET value = value || jsonb_build_object(
      'calendar_feed_fetch', jsonb_build_object('limit', 60, 'window_seconds', 3600),
      'calendar_feed_issue', jsonb_build_object('limit', 10, 'window_seconds', 86400)
    ),
    updated_at = now()
WHERE key = 'bucket_definitions';

DO $rl$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.rate_limit_runtime_config
     WHERE key = 'bucket_definitions'
       AND value ? 'calendar_feed_fetch'
       AND value ? 'calendar_feed_issue'
  ) THEN
    RAISE EXCEPTION 'calendar feed migration: bucket_definitions row missing; calendar feed buckets were not seeded';
  END IF;
END
$rl$;

COMMIT;

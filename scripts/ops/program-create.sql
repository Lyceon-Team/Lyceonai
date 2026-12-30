-- ===========================================================================
-- OWNER TOOL: create a program and add its staff, or end a program early
-- ===========================================================================
-- @spec [SCL-292; docs/plans/Program_View_Plan.md P1-6, P1-7; Doc 01 V8 §16 (a guardian-type
--        account is an adult's)] | @implemented [2026-12-27]
--
-- plain English: CREATE adds one program (name, join code, seat limit, dates, LISA on or off) and
-- makes each email in the list its staff. Every person must already have a parent-type account
-- with a date of birth that makes them 18 or older. One refusal rolls the whole run back.
-- END stops a program today: it closes the dates and ends every seat and staff membership in it.
-- (A program that reaches its own end date needs no run: access stops on that date, and the daily
-- billing-lapse job ends the seats.)
--
-- Idempotent: running CREATE again with the same code and name adds only the staff who are
-- missing and changes nothing else. A code that another program has is refused.
--
-- OWNER-RUN. Karl applies to production. DO NOT auto-apply.
-- Print a code:
--   node --import tsx -e 'import("./server/lib/student-link-code.ts").then((m) => console.log(m.generateStudentLinkCode()))'
-- Create: psql "$DATABASE_URL" -v name='Program name' -v code=ABC234 -v seat_limit=30 \
--           -v starts_at='2027-01-04 00:00 America/Chicago' \
--           -v ends_at='2027-06-05 23:59 America/Chicago' -v lisa_enabled=true \
--           -v staff_emails='one@example.org, two@example.org' -f scripts/ops/program-create.sql
--         Give both dates a time and a zone: a bare date is midnight in the database's zone, which
--         is the evening before in Chicago. Add -v parent_emails_enabled=false to tell parents a
--         seat is ending in the app only (default: true).
-- End:    psql "$DATABASE_URL" -v end_code=ABC234 -f scripts/ops/program-create.sql
-- ===========================================================================
\set ON_ERROR_STOP on

BEGIN;

\if :{?end_code}

-- psql variables do not reach inside DO $$ … $$; carry them in transaction-local settings.
SELECT set_config('program.code', :'end_code', true) \g /dev/null

DO $$
DECLARE
  v_program uuid;
BEGIN
  -- A program that has not started is closed too: its start moves back with its end.
  UPDATE public.programs
     SET starts_at = LEAST(starts_at, now() - interval '1 second'),
         ends_at   = LEAST(ends_at, now())
   WHERE code = current_setting('program.code')
  RETURNING id INTO v_program;
  IF v_program IS NULL THEN
    RAISE EXCEPTION 'program-create: no program has the code %', current_setting('program.code');
  END IF;
  UPDATE public.program_members
     SET status = 'ended', ended_at = now()
   WHERE program_id = v_program AND status = 'active';
END $$;

\else

\if :{?parent_emails_enabled}
\else
\set parent_emails_enabled true
\endif

SELECT set_config('program.code', :'code', true),
       set_config('program.name', :'name', true),
       set_config('program.staff_emails', :'staff_emails', true) \g /dev/null

INSERT INTO public.programs (name, code, seat_limit, starts_at, ends_at, lisa_enabled,
                             parent_emails_enabled)
VALUES (:'name', :'code', :'seat_limit'::integer, :'starts_at'::timestamptz,
        :'ends_at'::timestamptz, :'lisa_enabled'::boolean, :'parent_emails_enabled'::boolean)
ON CONFLICT (code) DO NOTHING;

DO $$
DECLARE
  v_program uuid;
  v_email   text;
  v_person  record;
BEGIN
  SELECT id INTO v_program FROM public.programs
   WHERE code = current_setting('program.code') AND name = current_setting('program.name');
  IF v_program IS NULL THEN
    RAISE EXCEPTION 'program-create: the code % already belongs to another program',
      current_setting('program.code');
  END IF;

  FOR v_email IN
    SELECT lower(btrim(e)) FROM unnest(string_to_array(current_setting('program.staff_emails'), ',')) e
     WHERE btrim(e) <> ''
  LOOP
    SELECT id, role, date_of_birth INTO v_person
      FROM public.profiles WHERE lower(email) = v_email AND deleted_at IS NULL;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'program-create: % has no account', v_email;
    ELSIF v_person.role <> 'guardian' THEN
      RAISE EXCEPTION 'program-create: % is not a parent-type account', v_email;
    ELSIF v_person.date_of_birth IS NULL THEN
      RAISE EXCEPTION 'program-create: % has no date of birth on file', v_email;
    ELSIF v_person.date_of_birth > current_date - interval '18 years' THEN
      RAISE EXCEPTION 'program-create: % is under 18', v_email;
    END IF;
    INSERT INTO public.program_members (program_id, profile_id, member_type)
    VALUES (v_program, v_person.id, 'staff')
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;

\endif

-- What is there now, for the owner to read before closing the window.
SELECT p.name, p.code, p.seat_limit, p.starts_at, p.ends_at, p.lisa_enabled,
       p.parent_emails_enabled,
       count(m.id) FILTER (WHERE m.status = 'active' AND m.member_type = 'staff')   AS staff,
       count(m.id) FILTER (WHERE m.status = 'active' AND m.member_type = 'student') AS students
  FROM public.programs p
  LEFT JOIN public.program_members m ON m.program_id = p.id
 WHERE p.code = current_setting('program.code')
 GROUP BY p.id;

COMMIT;

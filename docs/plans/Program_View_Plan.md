# Program View (advisors, tutors, teachers): Build Plan

**Status: APPROVED by Karl, 2026-12-27, with three changes (Q2, Q4, Q6).** This PR is docs only. Step 1 starts after Karl merges it. Steps 2 to 5 each wait for the merge before them.

**What it is.** Program staff see their own students through the guardian gate Lyceon already has. An advisor, a tutor and a teacher are the same thing in code: `program` staff, one access path.

**Location in repo:** `docs/plans/Program_View_Plan.md`. Same format as `docs/plans/Guardian_Closure_Plan.md`.
**Source:** the Claude Doc "Advisor dashboard: pilot spec" (Karl), read in full at revision 7. Called "the spec" below. `docs/Spec` is always written out.
**Branch:** `cleanup`. One draft PR per step, one commit per row.
**Read at:** `cleanup` `e01c1f8f`. Every `file:line` below is at that commit and was opened for this plan. Nothing was run: no build, test or gate. Deployment state is unverified from here.

## Rules

- **When a row closes.** Only when its named proof has been observed in production, reported by Karl. Merged is not done.
- **Status values.** OPEN, IN PROGRESS, CLOSED.
- **Steps run in order.** A step starts after Karl has merged the one before it.
- **Each row.** Cite the `docs/Spec` section, show the test failing, make the smallest change, plant a break and show it red, restore. New routes and writes get denial, replay and leak tests on real Postgres.
- **New findings become rows.** They are not fixed in passing.
- **The spec's "What gets built" is a ceiling:** 2 tables, 3 API routes, 1 page, 1 changed gate, 0 new roles, settings screens or dependencies.
- **Migrations are files.** Karl applies them. Each step's migration must be applied **before** its code is deployed, because the code calls the new SQL functions.
- **The repo is public.** No partner, staff or student names anywhere.

## Karl's answers (2026-12-27)

All recommendations and defaults are approved. The last column is the decision as it stands. **Changed** marks the three Karl altered.

**Added by Karl, 2026-12-30:** rows P2-6, P2-7 and P2-8 in Step 2. G-9 is closed with no change to the parent side, and G-10 is fixed in Step 1. The ceiling holds: 2 tables, 3 routes, 1 page.

| # | Question | What I found | Decision |
|---|---|---|---|
| Q1 | May I edit three existing tests? | The spec says every existing entitlement test passes unedited (P1-2). That can't hold. `tests/ci/entitlement.status-parity.contract.test.ts:87-95` pins the file that last defines `entitlement_active` and the rule inside it. `tests/ci/tutor-lapse-severance.pg.ci.test.ts:190-207` requires that function's body to name `status` and `grace_period_ends_at`. P1-2 moves that body. P2-4 also adds an event type, and `packages/shared/src/__tests__/notifications-schema.test.ts:33-56` pins the exact list of 21. | **Approved: these three only.** The first two are pointed at `own_plan_active` with the same assertions. The third gains three lines and its count: one for P2-4 and two for P2-6 (Karl, 2026-12-30). The first was already re-pointed once this way (`:55-58`). |
| Q2 | What happens to a student's LISA history when a seat starts or ends? | History is put on the 7-day deletion clock, or taken off it, by a trigger on `entitlements` (`20261211000000_billing_lapse.sql:69-72`). A seat never writes there, so a lapsed student who joins could lose history while entitled, and a student who leaves would keep it. No spec row covers this. | **Changed.** Attach the same trigger function to `program_members` (it reads only `profile_id`, `20260922010000_tutor_lapse_severance.sql:67-98`). An end date passing is not a write, so the existing daily billing-lapse job also ends seats whose program end date has passed, the way `touchExpiredDeadline` does for plans (`server/lib/stripe/billing-lapse.ts:302`). The owner SQL file keeps an "end program" block for ending early. Row P1-7. |
| Q3 | Is it fine that a seat also changes things for the student's parent and their billing? | A seat makes the student entitled, so (a) a linked parent whose view was locked for non-payment sees the student again, and alerts to them start; (b) nobody can buy that student a plan while the seat is live, because `server/lib/stripe/purchase-eligibility.ts:101-107` refuses an already-entitled student, including a parent's saved-card invite. | **Approved, both, for the pilot.** (b) matches "buying your own plan while on a seat" in Moved to later. |
| Q4 | How do we stop the join limit blocking a classroom? | `POST /api/join/lookup` allows 60 an hour per IP address (`20261206000000_guardian_invites.sql:546`). Students on one school network share an address, and each may open the link more than once. | **Changed.** `guardian_invite_lookup_ip` stays at 60, because `tests/ci/guardian-invites.pg.ci.test.ts:1005` pins it. Program codes get their own entry in the same setting, 300 an hour per IP address. Guardian tokens keep using the old one. A 6-character code has about 887 million values. |
| Q5 | What limits apply to a pasted list? | The existing sender allows 10 invites a day (`server/middleware/guardian-link-rate-limit.ts:146-208`), so a list of 30 would stop at 10. | **Approved.** Two new entries in the existing limits setting: 100 addresses a day per staff member and 3 a day per address. At most 50 addresses per paste. |
| Q6 | May two existing answers carry a new value? | *Settings → Billing:* a seat student has no Stripe plan, so today's code shows "Manage billing" and "Cancel" (`client/src/components/settings/BillingSection.tsx:57-66`). *LISA off:* the only lock reasons are `plan` and `age` (`client/src/components/layout/app-shell.tsx:219-222`), so a seat student would be sold a plan they can't buy. | **Approved, billing part changed.** `managedBy` gains `"program"`, shown as "Your program provides your plan", **only when the student has no other plan running**. If they or a parent still pay for one, today's billing screen stays. A plan with a payment problem counts as running, so nobody loses the button that fixes or cancels it. The lock reasons gain `program`, which hides LISA. Neither appears for anyone without a seat. |
| Q7 | How does Settings learn which program the student is in? | The spec gives the student one new route, for leaving. Nothing returns the program's name. | **Approved.** `GET /api/students/:studentId/links` gains an optional `program`, present only with a live seat. Without one the answer is unchanged, which `tests/ci/guardian-unlinked.pg.ci.test.ts:561` already pins. |
| Q8 | How many weakest skills, and what is a "LISA session"? | The spec says "weakest skills" with no number. There is no session record, only conversations and messages. | **Approved.** The five lowest-level skills, leaving out skills with too few answers. Sessions = LISA conversations still stored; last used = the student's latest message. The count drops when old conversations are deleted. |
| Q9 | Who reviews the privacy policy change? | Still yours in the spec. The wording must be live before the first student joins. | **Karl will name the reviewer before the first student joins.** It blocks the first student, not Steps 1 to 5. Draft below. |

**Approved defaults.**
- Students join by link, `/join/<CODE>`. There is no box for typing a code, so no extra screen or route.
- `/program` is registered in the guardian route table (`client/src/features/guardian/routes.tsx:28-36`), so it gets that shell, its role check and its 16px minimum text (R12 in the guardian plan).
- Karl's SQL file takes the code as an input, and the database checks its format. The existing generator is TypeScript (`server/lib/student-link-code.ts:69-76`), and copying it into SQL would make a second one. The P1-6 PR gives the one-line command that prints a code.
- The staff list's answer is empty, not an error, for a guardian who is not program staff. This matches the guardian list with no students (`server/routes/guardian-routes.ts:173-180`).

## Karl's rulings (copied from the spec)

| # | Ruling | Effect |
|---|---|---|
| R1 | Smallest build: reuse what exists and add only what's missing (December 24). | The reuse table below. |
| R2 | One path: the same build serves advisors, tutors and teachers (December 24). | No per-type branch anywhere. |
| R3 | Calendars: staff view them and can't change them, until pilot feedback says otherwise. | P1-3. Existing calendar writes are self-only. |
| R4 | Weak skills: staff see skill names and levels only. Parents still see no skills. | P3-4. |
| R5 | LISA: staff see usage only, never the chats. | P3-1. |
| R6 | Joining at 13 or older: a clear notice of what staff see is enough, and any linked parent is told. Under 13 needs a parent. | P2-3, P2-4. The pilot is stricter: under-13s are turned away. |
| R7 | LISA off switch: covers seats the program provides, not plans a family pays for. | P4-1. |
| R8 | Ways to join: a code, an email invite or a pasted list. A student is in one program at a time. | P1-1, P2-1, P5-1. |
| R9 | Staff access: comes from belonging to the program, not from a new role. | P1-3. |
| R10 | Paperwork: the data agreement and security overview wait. The partner is asked in January. | None here. Partner name left out: this repo is public. |

## Spec claims, checked against the code

| Claim | Verdict | Evidence |
|---|---|---|
| `guardian_view_decision` was last defined in `20260827000000` | Confirmed | `supabase/migrations/20260827000000_guardian_view_decision.sql:91-110`, the only definition |
| Five other SQL functions compare it to `'allow'` | Confirmed. Each lists `guardian_links` rows first, so staff can't enter through them. | `20261101000000_guardian_accountability.sql:224`, `20261107000000_review_ask.sql:371`, `20261126000000_email_send_gate.sql:1470`, `20261127000000_email_gate_launch_pause.sql:456`, `20261205000000_email_gate_pause_profiles.sql:132` |
| Its body is pinned; the pin is re-recorded and mutation M1 re-pointed | Confirmed. M2 must keep matching too. | `scripts/ci/guardian-view-decision-gate.sql:47`, `scripts/ci/guardian-view-decision-gate.mutations.sh:97-114` |
| GATE 10 must still count exactly one | Confirmed. It counts any function naming both `guardian_links` and `entitlement_active`, **comments included**, so no new function may mention both. | `scripts/ci/guardian-view-decision-gate.sql:154-166` |
| `entitlement_active` was last defined in `20261211000000` | Confirmed | `supabase/migrations/20261211000000_billing_lapse.sql:42-58` |
| Mutations aimed at its body need re-pointing | None found that edit its body. Three harnesses edit its callers, which don't move. | Search of `scripts/ci/*.mutations.sh` |
| Every existing entitlement test passes unedited | **Wrong** | Q1 |
| `entitlement_active` is called from the server only by `EntitlementService` | Confirmed, and pinned | `server/services/entitlement-service.ts:91`, `tests/ci/entitlement.single-evaluator.contract.test.ts:107-115` |
| Three KPI reads ask "is this a guardian?" | Confirmed. Unchanged, staff would get the **student's** answer, with accuracy and counts. | `server/routes/student-resources.ts:439`, `:446`, `:460` |
| The exam report already sends the guardian shape to anyone who isn't the student | Confirmed | `server/routes/student-resources.ts:704` |
| Calendar and domain reads send everyone the same body | Confirmed | `server/routes/student-resources.ts:262-358` |
| `/mastery/skills` refuses guardians by role before the resolver | Confirmed | `server/routes/student-resources.ts:380-384`, `server/middleware/supabase-auth.ts:1243` |
| The denial sweep needs the new check added to its list | Confirmed. It also needs the `/api/program/` prefix, which the spec doesn't mention. | `tests/ci/guardian-denial-sweep.pg.ci.test.ts:120-126`, `:132-162` |
| `recordSubjectAccess` writes `via: "guardian"` as a fixed value | Confirmed | `server/services/subject-access-audit.ts:44` |
| LISA access is decided in two places | Confirmed: one function with seven callers, and one for the client's map | `server/routes/tutor-runtime.ts:284-296`, `server/lib/feature-access.ts:44-51` |
| `resolveEntitlementDisplay` needs the seat | Confirmed. It requires a premium row, so a seat student reads as free. | `server/lib/entitlement-display.ts:114-118` |
| `/join` can also accept a program code | Confirmed, with a schema change: the request accepts only 43-character tokens. A 6-character code can't be mistaken for one. | `packages/shared/src/guardian-invite-schema.ts:24`, `:120-122` |
| Inactivity uses the streak's source | Confirmed, one student per call. The list read calls it once per seat inside one SQL function. | `supabase/migrations/20261117100000_qotd_day_04utc.sql:245-271` |
| Missed plan days come from `accountability_state` | Confirmed. It has a row only for entitled students who finished calendar setup, so the list needs a "No plan yet" state. | `supabase/migrations/20261101000000_guardian_accountability.sql:568-583`, `:590-610` |
| `guardian_links` can't hold staff | Confirmed as a design choice: a row there means `allow`, the parent path | `20260827000000_guardian_view_decision.sql:101-108` |
| New tables go in the deletion cascade (build instructions) | **Wrong.** A foreign key with `ON DELETE CASCADE` is enough, and adding a handler as well fails the guard. | `scripts/ci/fk-delete-action-guard.sql:96-193`; same as `20261206000000_guardian_invites.sql:87` |
| New tables go in the retention registry (build instructions) | **Can't be done yet.** A registry row must cite a period in the published policy. | `tests/ci/retention-policy-registry.contract.test.ts:23-28`; see G-3 |
| `.claude/settings.json` pre-approves every `gh pr` command | Confirmed. Not touched. | `.claude/settings.json:27` |

## Reuse table

"Search" is what was looked for before deciding. "None" rests on searches, not on reading every file.

| Need | Existing thing | Use | Why, and the search |
|---|---|---|---|
| Who may see a student | `guardian_view_decision`, `server/services/guardian-subject.ts:49`, `server/middleware/subject-resolver.ts:115-161` | Extended | One extra answer, `allow_program`. A CI gate allows only that one file to call it (`scripts/ci/subject-resolver-chokepoint-gate.mjs:226`). |
| Type of access | `SUBJECT_VIA`, `packages/shared/src/guardian-subject.ts:29-44` | Extended | Gains `program`. |
| Recording who looked | `recordSubjectAccess`, `server/services/subject-access-audit.ts:28-47` | Extended | `via` becomes an argument. |
| Recording a list view | `recordDashboardView`, `server/routes/guardian-routes.ts:87-110` | Extended | Same writer and table. |
| Is the student entitled | `entitlement_active` | Extended | Its name and callers stay. Its body moves to `own_plan_active`. |
| Is there a live seat | None (searched `program`, `seat`, `cohort`, `organization` in migrations, `server`, `packages/shared`) | **New SQL function** | One function, `program_seat_active(profile, needs_lisa)`, used by entitlement, billing display and LISA, so the rule exists once. |
| Program and membership records | None (same search). `guardian_links` means parent. | **New: 2 tables** | In the ceiling. Table conventions copied from `20261206000000_guardian_invites.sql:83-123`. |
| Join code | `generateStudentLinkCode`, alphabet and length, `packages/shared/src/student-link-code-schema.ts:34-37`; `studentLinkCodeEntrySchema` `:60` for cleaning up typed input | Reused as is | A second generator would be a fork. |
| Join routes and page | `server/routes/join-routes.ts:73`, `:126`; `client/src/pages/join.tsx` | Extended | Program codes branch off before any guardian or Stripe code runs. |
| Claiming a seat | `claimGuardianInvite` creates a parent link | **New SQL function** | It would write the wrong table. Same transaction pattern. |
| Notice version | `/join` records none. `MARKETING_CONSENT_VERSION` is the pattern. | **New constant** | Beside the notice text in `packages/shared`. |
| Telling parents | `emit_notification_event`, `20261031000000_notification_quiet_hours_expiry.sql:122-175` | Reused as is | |
| The parent message | 21 event types, `packages/shared/src/notifications-schema.ts:62-84` | **New event type** | `guardian_linked` says a guardian was linked, which would be untrue here. |
| Leaving a program | `DELETE /:studentId/links/:linkId`, `server/routes/student-resources.ts:1199` | **New route**, same pattern | It is keyed to a guardian link. In the ceiling. |
| Settings row and confirm box | `client/src/components/student/StudentGuardiansPanel.tsx:51` | Extended | Same list and `Modal`. |
| Staff list | `GET /api/guardian/students`, `server/routes/guardian-routes.ts:162-316` | **New route** | That answer includes email and only reads parent links. In the ceiling. |
| Staff role check | `requireGuardianRole`, `server/middleware/guardian-role.ts:18-35` | Reused as is | Staff use a parent-type account. |
| Client access check | `StudentGate`, `client/src/features/guardian/GuardianStudentLayout.tsx:91-147` | Extended | Looks in the program list only when the student isn't in the parent list. |
| Student switcher and landing | `client/src/features/guardian/StudentSwitcher.tsx:26-82`, `client/src/features/guardian/GuardianHome.tsx:97-146` | Extended | |
| Dashboard, calendar, exams pages | `client/src/features/guardian/routes.tsx:28-36` | Reused as is | |
| Skills read | `fetchMasterySkills`, `client/src/lib/masteryApi.ts`; schema `packages/shared/src/mastery-levels.ts:125-165` | Reused as is | The answer has names and levels, no counts. |
| Weakest-first order | `suggestedDomains`, `client/src/components/practice/practice-landing-model.ts:107-117` | Extended | Same rule, domains only, fixed at two. It takes any row with a `level`, and a count. |
| Skill row | `MasteryRow`, `client/src/components/mastery/MasteryRow.tsx:56-70` | Reused as is | It has no way to draw a score or count. |
| Billing display | `resolveEntitlementDisplay` | Extended | One optional input, so its tests stand. |
| Invite email | `server/lib/notifications/direct-sends.ts:294-369` | Extended | New wording in the same file. A CI test limits which files may send (`tests/ci/email-gate.contract.test.ts`). |
| Send limits | `applyDailyAndPerEmailLimit`, `server/middleware/guardian-link-rate-limit.ts:146-208` | Extended | One more wrapper, like the teen-invite one above it. |

**SQL functions this adds** (the ceiling counts tables, routes and pages, so they are listed for you to see): `own_plan_active`, `program_seat_active`, `program_student_list`, `claim_program_seat`, `leave_program_seat`, and for P2-6 one that writes the notice and one trigger function that calls it. All are closed to `anon` and `authenticated`.

**Routes this adds:** `GET /api/program/students`, `POST /api/program/invites`, `DELETE /api/students/:studentId/program`.

## Step 1: seats and gate

Every migration below also refreshes `scripts/ci/genesis-schema.expected.sql`. Every new Postgres test is seated in both lists in `.github/workflows/ci.yml` (`:1213` and `:1307`). Neither is repeated per row.

| ID | Work | Files | Named proof | Status |
|---|---|---|---|---|
| P1-1 | Add `programs` (name, code, seat limit, start, end, `lisa_enabled`) and `program_members` (program, profile, `student` or `staff`, status, notice version, joined, ended). At most one active student seat per person. | New `supabase/migrations/<ts>_program_seats.sql`; new `tests/ci/program-access.pg.ci.test.ts` | A second active seat is refused by the database. Both tables are closed to `anon` and `authenticated`. | IN PROGRESS |
| P1-2 | Move today's `entitlement_active` body, unchanged, into `own_plan_active`. `entitlement_active` = own plan or a live seat. Never write a seat into `entitlements`. | P1 migration; the first two test files in Q1; `contracts/auth-entitlement-sp25.contract.md` | A seat student with no plan row is entitled, and stops the moment the program ends. Every existing entitlement test passes, with only the Q1 edits. | IN PROGRESS |
| P1-3 | Where the gate answers `not_linked`, it answers `allow_program` if the caller is active staff and the student has a live seat in the same program. A parent link always wins. The resolver turns it into `via: "program"`, and the access record carries it. | P1 migration; `packages/shared/src/guardian-subject.ts`; `server/middleware/subject-resolver.ts`; `server/services/subject-access-audit.ts`; `scripts/ci/guardian-view-decision-gate.sql` (pin); `scripts/ci/guardian-view-decision-gate.mutations.sh` (M1) | Staff see their own student, get "not found" for anyone else's, and lose access when the seat, the staff membership or the program ends. A plant dropping the same-program check goes red. | IN PROGRESS |
| P1-4 | The three KPI reads ask "is this not the student?". Ships in the same PR as P1-3, never without it. | `server/routes/student-resources.ts:439`, `:446`, `:460` | Staff get the streak only. No accuracy or count field is in the body. | IN PROGRESS |
| P1-5 | A seat student shows as having the paid plan. | `server/lib/entitlement-display.ts`; `server/services/entitlement-service.ts`; `server/routes/billing-routes.ts:946-1012`; `server/routes/guardian-routes.ts:274`; `server/lib/account.ts:907`, `:1107`; `packages/shared/src/billing-schema.ts:317`; `client/src/components/settings/BillingSection.tsx` | Billing status shows access, with no checkout prompt and no lapsed message, including for a student whose old plan was canceled. A seat student with their own running plan, or one a parent pays for, still gets today's billing screen. | IN PROGRESS |
| P1-6 | An owner-run SQL file creates a program and adds staff by email. It refuses anyone under 18 or without a parent-type account. | New `scripts/ops/program-create.sql` | It runs on the test database, and both refusals raise. | IN PROGRESS |
| P1-7 | **Added here (Q2).** LISA history follows the seat. The daily billing-lapse job ends seats whose program end date has passed. It does this first, before the site-address check and every Stripe call (`server/lib/stripe/billing-lapse.ts:669-698`), so neither can stop it. A failure is counted like the job's others. The owner file gains an "end program" block for ending early. | P1 migration (one trigger, existing function); `server/lib/stripe/billing-lapse.ts`; `docs/runbooks/billing-lapse.md`; `scripts/ops/program-create.sql`; `tests/ci/program-access.pg.ci.test.ts` | The program ends, the job runs, and the deletion clock starts. A second run moves nothing. Joining takes a lapsed student's history off the clock. A student with their own plan is never put on it. | IN PROGRESS |

## Step 2: joining and leaving

| ID | Work | Files | Named proof | Status |
|---|---|---|---|---|
| P2-1 | The two `/api/join` routes and the `/join` page also accept a program code. Guardian invites work exactly as before. | `packages/shared/src/guardian-invite-schema.ts`; `server/routes/join-routes.ts`; new `server/services/program-service.ts`; `client/src/pages/join.tsx`; P2 migration (the new limit, Q4) | Every existing invite and join test passes unedited. A program code counts against its own limit and a guardian token against the old one. | IN PROGRESS |
| P2-2 | One database function claims a seat: locks the program, checks the start date (G-8), the end date and the seat limit, writes the seat and notice version, and records it. | New `supabase/migrations/<ts>_program_join.sql`; `server/services/program-service.ts`; new `tests/ci/program-join.pg.ci.test.ts` | Two students race for the last seat and one gets it. The same student retrying gets the same answer and one row. | IN PROGRESS |
| P2-3 | The notice shows before anything is shared. Under-13s are refused with a clear message. A missing birth date is also refused. | `client/src/pages/join.tsx`; `packages/shared/src/guardian-invite-schema.ts`; `claim_program_seat` | No seat exists before Join is pressed. A 12-year-old is refused and no row is written. | IN PROGRESS |
| P2-4 | A linked parent is told in the app and by email, in the same transaction. | P2 migration (event CHECK and `email_category`); `packages/shared/src/notifications-schema.ts`; `packages/shared/src/email-gate.ts`; `server/lib/notifications/templates/index.ts` and one new template; `contracts/notifications.contract.md`; `scripts/ci/email-gate.mutations.sh:106-113` (re-point G01 and G02); the third test in Q1 | One event per seat. A replay sends nothing. | IN PROGRESS |
| P2-5 | The student leaves from Settings through one new route. | `server/routes/student-resources.ts`; `packages/shared/src/student-resources.ts:121-133`; `client/src/components/settings/LinkSection.tsx`; `client/src/components/student/StudentGuardiansPanel.tsx` | Staff access and free access both stop on the next request. The student keeps their account and work. | IN PROGRESS |
| P2-6 | **Added by Karl, 2026-12-30.** Seat-ending notices to the student and every actively linked parent, in the app and by email. **Before the end:** at 14, 7 and 2 days, sent by the daily billing-lapse job right after `endExpiredProgramSeats`, and skipped when `own_plan_active` is true. **Ended:** one trigger on `program_members` (student seat, `active` to `ended`) writes the notice in the same transaction, however the seat ends. If the student's own plan runs, the notice says it continues. One new SQL function writes both kinds through `emit_notification_event`; the job then calls `dispatchQueuedMessages`. Event source id = seat + stage. A warning expires at the program's `ends_at`. Two event types: the student's is `always`, the parent's is `governed`, so an inactive parent gets no email. The text gives the program, the last day (Chicago date), that the account and work stay, and to ask the program. No price and no payment link. P2-4 is unchanged. | P2 migration (function, trigger, event CHECK, `email_category`); `server/lib/stripe/billing-lapse.ts` (reuses `CARD_NEEDED_MILESTONES`, `milestoneFor`, `daysUntil`); `packages/shared/src/notifications-schema.ts`; `packages/shared/src/email-gate.ts`; `server/lib/notifications/templates/index.ts` and one new template; `contracts/notifications.contract.md`; `docs/runbooks/billing-lapse.md` (a query that confirms sends); the third test in Q1; new `tests/ci/program-seat-notices.pg.ci.test.ts` | Through the real job on real PostgreSQL: each notice once, a rerun sends nothing, a missed day is caught by the next run, a failed send is retried, and billing emails are unaffected. GATE 10 still counts one. | IN PROGRESS |
| P2-7 | **Added by Karl, 2026-12-30.** `programs.parent_emails_enabled`, default true. Off means a parent gets P2-6 in the app only. It does not touch P2-4 or the student's emails. No screen. The same edit fixes the file's date example (G-13). | P2 migration (one column); `scripts/ops/program-create.sql`; `tests/ci/program-seat-notices.pg.ci.test.ts` | Off: the parent has an in-app row and no email row, and the student has both. | IN PROGRESS |
| P2-8 | **Added by Karl, 2026-12-30.** Staff can end a seat. The P2-5 route, `DELETE /api/students/:studentId/program`, also accepts a caller the gate answers `allow_program`. A parent never can, including staff who are also that student's linked parent, because the parent link wins. `leave_program_seat` records who ended it in `audit_logs`, in the same transaction. The button is part of P3-2. | `server/routes/student-resources.ts`; P2 migration (`leave_program_seat`); `tests/ci/program-join.pg.ci.test.ts` | Staff end their own student's seat and nobody else's. A linked parent gets the same 404 as a stranger. The record names the person who ended it. | IN PROGRESS |
| P2-9 | **Added by Karl, 2026-12-30 (G-14).** A purchase refused because of a seat says "This student already has access." The email to a parent whose saved card was not charged says the same. | `server/lib/stripe/purchase-eligibility.ts`; `server/lib/notifications/templates/guardian-invite-charge.ts`; `tests/ci/program-join.pg.ci.test.ts` | With a live seat and no plan, the refusal and the email say access and never "subscription". Red first. | IN PROGRESS |

**What the code says about P2-6 (read 2026-12-30):**
- The function reads `guardian_links` directly. `accountability_guardian_recipients` keeps only parents the gate answers `allow` (`20261101000000_guardian_accountability.sql:224`), so it drops them once the seat ends. The new function asks `own_plan_active` and must not name `entitlement_active`, even in a comment, or GATE 10 counts two.
- The send step doesn't ask the gate about the parent's view again (`server/lib/notifications/dispatch.ts`), so an ended notice still reaches a parent whose access ended with the seat.
- "Inactive parent" is the email gate's own rule: paused while every linked student's digest is paused for them (`20261126000000_email_send_gate.sql:574-586`).
- `daysUntil` counts UTC days. The bands are 8 to 14, 3 to 7 and 1 to 2 days, so a missed day is caught inside its band.

## Step 3: staff view

| ID | Work | Files | Named proof | Status |
|---|---|---|---|---|
| P3-1 | `GET /api/program/students` returns the list from one SQL read and records the view. The SQL lists seats, then keeps only students the gate allows. | New `supabase/migrations/<ts>_program_list.sql`; new `server/routes/program-routes.ts`; `server/index.ts`; new `packages/shared/src/program-schema.ts`; `tests/ci/guardian-denial-sweep.pg.ci.test.ts` (one prefix); new `tests/ci/program-list.pg.ci.test.ts` | Only that staff member's students. No email, birth date, score or chat text in the body. | OPEN |
| P3-2 | The `/program` page: seats used, then students needing attention first, with the reason in words. Each student has an "End seat" button with a confirm step (P2-8). Staff with no linked child land there. | New `client/src/features/guardian/ProgramPage.tsx`; new `client/src/hooks/useProgramStudents.ts`; `client/src/features/guardian/routes.tsx`, `paths.ts`, `GuardianHome.tsx`; `infra/route-surface-classification.yaml`; `docs/route-registry.md`; `vercel.json` (generated) | `DESIGN.md` §5 checklist, with screenshots at 1440 and 390. | OPEN |
| P3-3 | The guardian student pages accept a program student. | `client/src/features/guardian/GuardianStudentLayout.tsx`, `StudentSwitcher.tsx`, `GuardianStates.tsx` (a removed program student must not be told to send a link code, `:219-220`) | Every existing guardian page test passes unedited. | OPEN |
| P3-4 | Skills, on that one route: a caller the gate answers `allow_program` passes. Everyone else meets today's check unchanged. | `server/middleware/subject-resolver.ts` (the new check); `server/routes/student-resources.ts:380-384`; `client/src/features/guardian/GuardianDashboardTab.tsx` and one new card, shown only for a program student; `client/src/components/practice/practice-landing-model.ts:107-117`; `tests/ci/guardian-denial-sweep.pg.ci.test.ts` (one name) | Parents still get the same 403, linked or not. Staff get names and levels only. `client/src/features/guardian/no-skills.test.tsx` passes unedited. | OPEN |

## Step 4: LISA switch

| ID | Work | Files | Named proof | Status |
|---|---|---|---|---|
| P4-1 | LISA asks one question in both places it is decided: own plan, or a live seat with `lisa_enabled`. The switch is a column set by SQL. | `server/services/entitlement-service.ts`; `server/routes/tutor-runtime.ts:288-289`; `server/lib/feature-access.ts:48`; `packages/shared/src/feature-access.ts`; the client places that read the lock (`app-shell.tsx`, `ChatDock.tsx`, `chat.tsx`, `upgrade-modal.ts`, `LisaUpgradeCard.tsx`); new `tests/ci/program-lisa.pg.ci.test.ts` | Off: a seat student is refused by the server and LISA is hidden. A student with their own plan keeps it. Under 13 stays closed. | OPEN |

## Step 5: invite emails

| ID | Work | Files | Named proof | Status |
|---|---|---|---|---|
| P5-1 | Staff paste one or many addresses. Each gets the join link through the existing sender. Addresses are never stored in our database. | `server/routes/program-routes.ts`; `packages/shared/src/program-schema.ts`; `server/lib/notifications/direct-sends.ts`; `server/middleware/guardian-link-rate-limit.ts`; new `supabase/migrations/<ts>_program_invite_limits.sql`; `client/src/features/guardian/ProgramPage.tsx`; new `tests/ci/program-invites.pg.ci.test.ts` | Repeats send once. A bad address is named back. The limit holds. No address is in a log. | OPEN |

## Findings

| ID | Found | Finding | Route | Status |
|---|---|---|---|---|
| G-1 | Step 0 | After P1-3, any read that treats "not a guardian" as "the student" leaks to staff. The three KPI reads are the only such checks on the shared student routes; the rest use `=== "self"` or `!== "self"`. | P1-3 and P1-4 ship in one PR | OPEN |
| G-2 | Step 0 | The skills page calls the API client with a comment saying guardians get an empty list. The server sends a 403. | Comment only. Handed off, not touched here. | NOTE |
| G-3 | Step 0 | No published retention period covers ended seats. | Counsel, with the privacy wording | OPEN |
| G-4 | Step 0 | `GuardianHome` reads no error state, so a failed list load shows "Add your first student". For staff this would hide `/program`. | P3-2 handles the program list's own failure. The parent case is handed off. | OPEN |
| G-5 | Step 0 | The guardian shell shows "Add student" and parent billing links to staff. | Left as is for the pilot | NOTE |
| G-6 | Karl, 2026-12-27 | The global limiter allows 1,000 requests per 15 minutes per IP address (`server/index.ts:217`). A class on one network may reach it. | Recorded only. No code change. | NOTE |
| G-7 | P1-5 | A student whose own plan is paused over a card dispute (`active` on the free tier, `server/lib/stripe/webhook-handler.ts:812-814`) keeps today's billing screen, as Q6 says, and their seat gives them access. The first version of P1-5 did not read the seat there; the Step 1 audit caught it. | Fixed and tested in Step 1. Karl approved one stub line in `tests/ci/identity-entitlement.contract.test.ts` and one in `tests/ci/guardian-premium-fold.contract.test.ts` (2026-12-30). | CLOSED |
| G-8 | P1-7, P2-2 | A student who joins before the program's start date has no access yet, and the start date passing writes nothing. If their old plan had lapsed, their LISA history would stay on the 7-day deletion clock after the program starts. Only SQL can add a student seat in Step 1, so no student can reach this yet. | P2-2 refuses a join before the start date, so the seat is always written when access begins. | IN PROGRESS, built in P2-2 |
| G-9 | P1-2 | A parent with two linked students, where the older link has a seat and no paid plan and the other's plan is `past_due`, stops seeing the payment warning. `resolveConferringLink` (`server/lib/account.ts`) picks the first entitled student, and a seat now makes the older one entitled. Reproduced on real PostgreSQL: `needsPaymentUpdate` goes from true to false. | Accepted by Karl, 2026-12-30: no change to the parent side. | CLOSED |
| G-10 | P1-2 | The post-exam renewal job asks `entitlement_active` (`exam_score_renewal_candidates`, `exam_renewal_no_answer_candidates`), so a student with a seat and an old ended plan would be asked about renewing that ended plan. Reproduced on real PostgreSQL for both: each answer goes from `skipped_no_entitlement` to due. | Fixed and tested in Step 1 (Karl, 2026-12-30): both functions ask `own_plan_active`. | CLOSED |
| G-11 | P2-6 | Source id = seat + stage means each warning goes out once per seat. If a program's end date is moved later after a warning went out, that warning isn't sent again for the new date. The ended notice is unaffected. | As ruled. Known limit, stated in the runbook. | NOTE |
| G-12 | P2-6 | If a warning's email failed and is waiting for its retry when the seat ends early, it would arrive after the ended notice with the old date. | P2-6: the ended trigger also expires that seat's unsent warnings, by setting `expires_at` on their events. Tested there. | IN PROGRESS, built in P2-6 |
| G-13 | P1-6, P2-6 | An `ends_at` given as a bare date is midnight UTC (when the database runs in UTC), which is the evening before in Chicago. Access stops then, and P2-6 would name that earlier day as the last one. | P2-7 changes the example in `scripts/ops/program-create.sql` to a time with a zone, such as `'2027-06-05 23:59 America/Chicago'`. Until then, type it that way. | IN PROGRESS, built in P2-7 |
| G-14 | Step 1 audit | A seat makes three purchase refusals say something untrue. Q3 approved the refusal, not the words: "This student already has an active subscription." (`server/lib/stripe/purchase-eligibility.ts:105`, for self-pay and parent checkout) and, to a parent whose saved card wasn't charged, "Your teen already has Pro through an existing subscription" (`server/lib/notifications/templates/guardian-invite-charge.ts:83`). Not reachable until a student has a seat. | Karl, 2026-12-30: yes, in Step 2. The message is now "This student already has access." and the parent email says "Your teen already has access". | IN PROGRESS, built in P2-9 (Karl, 2026-12-30) |
| G-15 | Step 1 audit | `announceIfNewlyEntitled` (`server/lib/stripe/webhook-handler.ts:657`) compares `entitlement_active` before and after, so a paid plan that starts while the student holds a seat sends no `upgraded` count and no `lyceon.entitled` email. Rare: checkout refuses a seat student, so it takes a checkout opened before the seat, or a lapsed plan that recovers. | Karl, 2026-12-30: leave it for the pilot. No code change. | CLOSED |
| G-16 | Step 1 audit | A seat student whose own plan ends unpaid still gets the billing "access ended" email, though the seat keeps their access. The wording is in Resend and was not read. | Karl to check the Resend template before joining ships. | OPEN, needs Karl |

## Spec changes needed

Each step's PR carries its own entry, numbered only by `pnpm scl:new`. `docs/Spec` is never edited.

| Step | Locked sections |
|---|---|
| 1 | Doc 01 §19, §20, §35, plus §16 (tutor and teacher have no linked-student access) and §38; and the reads the gate opens to staff: Doc 05B §10.3 and §10.4, Doc 05C INV-05C-P3, Doc 04C §12, Doc 05F INV-08-12 |
| 2 | Doc 01 §35, plus §16 and §38.3 (P2-8: staff can end a seat, their one write), and the notifications contract |
| 3 | Doc 05B §10.3 and §10.4 (SCL-188, SCL-194); Doc 05C INV-05C-P3; Doc 04C §12; Doc 05F INV-08-12; Doc 05 Parent §11.1 and §15.2 |
| 4 | Doc 03 §12.5; Doc 03B §3 |
| 5 | None found |

The spec's list leaves out Doc 01 §16 and §38 and Doc 05 Parent. The last matters most: §15.2 rules out reading several students' mastery together without admin authority (`docs/Spec`, "Reading multiple students' mastery in aggregate without explicit admin-tier authorization"). The staff list shows no mastery, scores or averages, so it stays inside that rule.

## Existing files with special permission

Under the build rules these edits need naming in the PR: the GATE 0 pin, mutations M1, G01 and G02, the denial sweep's gate list and prefix list, `ci.yml` seating, and the three tests in Q1. Any other existing test that goes red stops the work.

## Draft privacy wording: NEEDS REVIEW, UNPUBLISHED

Not legal text. For whoever Karl names (Q9). It extends Privacy Policy v7 §5.1, which today lists only a connected guardian.

> **Programs you join.** If you join a program run by a school, tutoring group or similar organization, staff in that program can see your name, your progress by subject area and skill, your study calendar, your projected and target scores and test date, your full-length practice test section results, the last day you answered a question, planned study days you missed, and how often you use LISA. They can't see your answers, your accuracy, your conversations with LISA, or your email address, birth date or billing details on these pages. We show you this before you join. You can leave at any time in Settings, and staff lose access when you do. If a parent or guardian is linked to your account, we tell them when you join, when your place in the program is about to end, and when it has ended. Program staff can end your place in the program. You must be 13 or older to join a program.

**Draft join notice (same review):**

> **Join {program}?** Staff in this program will see your progress by subject and skill, your study calendar, your scores and test dates, when you last practiced, planned days you missed, and how often you use LISA. They won't see your answers or your conversations with LISA. If a parent is linked to your account, we'll tell them you joined, and when your place is ending or has ended. You can leave any time in Settings, and program staff can end your place.

## Not in this build (from the spec)

A home page with totals and averages; CSV export, sorting and filtering; manager and viewer levels; adding staff in the app; score-drop flags; under-13 students; buying a plan while on a seat; calendar editing; parents turning LISA off; paid seats through Stripe; groups; reports; grade, gender or ethnicity fields; school sign-on.

## Not read

Question bank, blog and media folders (out of scope). `tests/ci/sensitive-route-denial.ci.test.ts`, `tests/ci/role-fail-closed.pg.ci.test.ts` and `tests/ci/csrf-runtime.contract.test.ts`. Whether the send pipeline keeps a recipient address anywhere: P5-1 must establish that before it is built.

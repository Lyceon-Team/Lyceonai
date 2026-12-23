# Review record: 2027-01-plan

<!--
Doc 10B §8.7: one review record per cycle, written in this order. Karl reads this one file.
Copy to content/batches/<cycle>/REVIEW.md (cycle: 2026-W43 for a weekly batch, 2026-11-plan for a
monthly plan). Keep the four headings exactly as written; CI reads them
(scripts/content/check-batch-pr.ts). One table row per item: the post's slug in backticks, or
`plan` for a monthly plan.
-->

Cycle: 2027-01-plan
Batch PR: #1569

## 1. Claude self-audit

<!--
Written by the produce trigger (Claude Code). Claude's self-audit is private (Karl, 2026-10-13;
SCL-229): Claude audits and fixes everything before opening the pull request, and this section is
only the structural record of what was produced. Print it, never type it:
  pnpm exec tsx scripts/content/production-record.ts <cycle>
One row per item; the last cell is "Passed internal audit.". No findings, reasoning, notes or
doubts, here or anywhere else in this section; CI refuses any other line.
-->

| Item | Title | Publishes | Target keyword | Sources | Audit |
| --- | --- | --- | --- | --- | --- |
| `plan` | January 2027 content plan | 13 posts, 2027-01-01 to 2027-01-29 | One per post, in PLAN.md | <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/scores/score-release-dates> | Passed internal audit. |

## 2. Codex audit

Source: Codex independent audit, 2026-12-22. PR #1569; audited head `58623d17f9f66013771dc22858d9d52be7422d5d`; latest plan commit `359fb82df2ab61091eda73f5d168d107083150cf` (2026-12-20). The Codex section was an unfilled template. Claude's self-audit was excluded from the audit input.

This is an audit of the proposed calendar, not approval of unwritten articles. Draft-specific examples, sentence citations, CTAs, internal links and rendered notices must still pass the weekly article audit. **All 13 slots are REVISE because exact-head CI is not green (P8).** The calendar also needs the correction in P1.

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `sat-english-learner-supports` | REVISE | R11 blocks. The School Day focus and four-week lead time are supported. Use the current source and cover the embedded Math text-to-speech option as well as the three listed supports; distinguish EL supports from disability accommodations. | P2; P8. Nearest existing/planned pages: `sat-accommodations` and `sat-school-day`; this item addresses a different eligibility/support route. |
| `sat-command-of-evidence-questions` | REVISE | R11 blocks. R2/R10: expand the textual scope beyond selecting a quotation supporting a claim: informational questions can ask which evidence strengthens or weakens a hypothesis. Treat the proposed quotation example as one form, not the full textual skill. | P3; P8. The Information and Ideas overview is the nearest existing page; worked evidence comparisons would add value. |
| `help-your-teen-prepare-for-the-sat` | REVISE | R11 blocks. Parent assistance is a distinct angle. Keep registration in the student's account and add the January accommodations deadline to the timely family checklist, linking the existing accommodations article rather than duplicating it. | P1, P4; P8. Nearest pages: `how-to-study-for-the-sat`, registration, device requirements and tutor-cost guides. |
| `sat-percentage-problems` | REVISE | R11 blocks. The planned progression has useful practice beyond the domain overview and formula list. The scope is consistent with official specifications; future original examples and arithmetic require an article audit. | P3; P8. Nearest pages: Problem-Solving and Data Analysis, `sat-math-formulas` and algebra mistakes. |
| `sat-transitions-questions` | REVISE | R11 blocks. Appropriate skill-specific intent, with original examples needed to go beyond the Expression of Ideas overview. No independent content defect identified in this plan row. | P3; P8. |
| `homeschool-sat` | REVISE | R11 blocks. Scope the proposed individual-registration/code instructions explicitly to SAT Weekend. School Day uses a different school-coordinated away-student route. The March registration deadline is correct. | P1, P4; P8. Nearest page: `how-to-register-for-the-sat`; homeschool-specific ID and route guidance can add value. |
| `sat-student-produced-response` | REVISE | R11 blocks. Entry rules and original examples give this a purpose beyond a formula sheet or Math overview. Current Bluebook directions support the proposed topics, including negative values and multiple valid answers. | P5; P8. Keep digital input instructions distinct from paper grid shading. |
| `sat-text-structure-and-purpose-questions` | REVISE | R11 blocks. The proposed purpose/function distinction fits the official skill and goes beyond the Craft and Structure overview. No independent content defect identified in this plan row. | P3; P8. |
| `how-to-review-sat-practice-tests` | REVISE | R11 blocks. R2/R3: change “Bluebook's review” to My Practice → Score Details → Review. To pass R7, retain the proposed error-log and mistake-sorting workflow with a worked original example; do not merely repeat the existing Bluebook article's review instructions. | P6; P8. Nearest existing section: `bluebook-sat-practice-tests` → “Use the results”, plus `how-to-study-for-the-sat` → “Review every miss”. |
| `sat-quadratic-questions` | REVISE | R11 blocks. A focused set of original worked problems can add value beyond Advanced Math, formulas and algebra-mistake pages. Support any claim that graphing is faster with the specific worked comparison; no universal speed claim is established by a content specification. | P3, P5; P8. |
| `sat-burnout` | REVISE | R11 blocks. R1/R2: add sources for the proposed rest-day, scale-back and burnout-sign guidance, or frame them as practical suggestions without diagnostic or score claims. CDC supports sleep, not the full burnout topic. Remove or substantiate the assertion that motivation dips specifically 40 days before a test. | P7; P8. Nearest pages: `quick-sat-study-routine`, `two-week-sat-study-plan`, `how-to-study-for-the-sat`, and the earlier `sat-test-anxiety` plan. Make sustainability the added value. |
| `sat-cross-text-connections` | REVISE | R11 blocks. The paired-text comparison focus fits the official skill and adds a worked method beyond the Craft and Structure overview. No independent content defect identified in this plan row. | P3; P8. |
| `sat-circle-questions` | REVISE | R11 blocks. The planned worked problems give a different primary purpose from the formula list and Geometry and Trigonometry overview. Distinguish formulas supplied on the reference sheet from ones the article teaches. | P3, P5; P8. |

### Evidence and worked checks

**P1. Calendar: correct slot arithmetic, but an overbroad deadline claim.** Re-opened both explicit source links: [SAT dates and deadlines](https://satsuite.collegeboard.org/sat/dates-deadlines) lists “March 6, 2027” / “February 19, 2027” / “February 23, 2027” for test / registration / late deadline. It says registration is open for spring 2027. [Score release dates](https://satsuite.collegeboard.org/scores/score-release-dates) gives December's student release on Dec. 18 and March's on Mar. 19. Neither table contains a January test, registration deadline or score release.

However, the plan says “No SAT test, deadline or score release falls in January” and that the next events are February registration deadlines. That is too broad. [College Board accommodations deadlines](https://accommodations.collegeboard.org/request-accommodations/dates-deadlines): “March 6, 2027 | January 15, 2027”. The same source lists January 11, 19 and 25 documentation deadlines for the first three March School Day testing weeks, with a state-contract caveat. Qualify the empty-calendar statement to the events tracked by the two cited Weekend tables, and surface the relevant accommodations deadlines for families. This is a plan-text correction; it does not require a new article or a code edit.

Independently recomputed all slots with UTC calendar dates: January 1/4/6/8/11/13/15/18/20/22/25/27/29 are Friday/Monday/Wednesday/Friday/Monday/Wednesday/Friday/Monday/Wednesday/Friday/Monday/Wednesday/Friday. Days until March 6 are respectively **64, 61, 59, 57, 54, 52, 50, 47, 45, 43, 40, 38, 36**. All 13 match. ISO weeks run 2026-W53 through 2027-W04 as shown; January 1 belongs to the week beginning December 28. The December plan reserves that week's Monday and Wednesday, so there is no cross-month slot collision.

**P2. English learners.** Followed College Board's help-center link to its current [Supports for English Learners](https://satsuite.collegeboard.org/k12-educators/educator-experience/in-school/register/supports-english-learners). It lists “EL—Text-to-Speech for Math Sections (Embedded)” and “About four weeks before testing, schools must have submitted all requests for EL students.” The page supports the listed eligibility conditions and school SSD request route; it warns state-contract deadlines can differ. Its current list has four support options, so the article should not present the plan's three as exhaustive. [The official handbook](https://accommodations.collegeboard.org/media/pdf/accommodations-supports-handbook.pdf#page=8) states: “EL supports are not currently available for AP, CLEP, ACCUPLACER, or SAT Weekend administrations.” The item must keep its School Day scope clear.

**P3. Skill scope.** Re-read the [Assessment Framework v4](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf), printed pp. 51–64, 91–98 and Appendix B. It supports the proposed domains and skills, percentage transformations, nonlinear work and circle topics. For Command of Evidence, its textual description includes evidence that can “strengthen or weaken that hypothesis, claim, or conclusion”, supporting the scope correction above. The reference is a specification, not proof that one solving method is universally faster. The future examples have not yet been written and therefore cannot yet be validated for arithmetic or originality.

**P4. Family and homeschool routes.** [Registering](https://satsuite.collegeboard.org/sat/registration/online-registration/registering): “your parent or counselor can't do it for you”; the homeschool FAQ gives “Enter 970000 as the high school code.” These are individual Weekend-registration instructions. [Homeschooled and Away Students](https://satsuite.collegeboard.org/in-school-assessments/homeschooled-away-students) instead tells School Day families to contact participating schools or district offices at least four weeks before the window. Do not conflate the two routes. [Device readiness](https://satsuite.collegeboard.org/sat/device-readiness): “Download the app at least 30 days before test day”. [ID requirements](https://satsuite.collegeboard.org/sat/what-to-bring-do/id-requirements): “The ID must be a physical ID.” These sources support the proposed family logistics.

**P5. Inputs and reference sheet.** Re-opened [Bluebook test directions](https://satsuite.collegeboard.org/media/pdf/english-sat-test-directions-bb.pdf), Math directions and reference sheet. They allow five characters for positive and six for negative answers, require one answer when several are valid, and give fraction/decimal instructions. The sheet provides circle area/circumference and angle facts, not the entire proposed circle-solving toolkit. [Calculator policy](https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy) resolves to the current policy and supports using the embedded graphing calculator.

**P6. Review location and distinct value.** [How to Use Bluebook Practice Tests](https://satsuite.collegeboard.org/practice/bluebook): “go to My Practice to view your scores”; “Click Review next to your answer”. This is post-test review in My Practice, distinct from flagging an in-progress question in Bluebook. [Build Your Study Plan](https://satsuite.collegeboard.org/practice/build-your-study-plan) recommends investigating why a question was missed and taking notes to spot patterns. This supports a practical review workflow. The existing Lyceon Bluebook article already explains access, answer explanations and spotting patterns, so a new page needs the more detailed error-log application specified in its plan.

**P7. Sleep and sustainable study.** Re-opened [CDC Sleep and Health](https://www.cdc.gov/healthy-schools/sleep/): ages “13–18 years” → “8 to 10 hours per 24 hours”. It attributes that recommendation to the American Academy of Sleep Medicine. This supports the sleep component. It does not establish an SAT-specific burnout timetable, diagnostic signs or a prescribed number of rest days. The plan names no additional source for those claims. The study-plan page in P6 offers short study activities and schedule flexibility, without establishing a clinical burnout intervention or guaranteed score effect.

**P8. Exact-head gates are not green.** Queried check runs and combined status for the audited SHA:
- [ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/50642369898/job/156265388523): **failure** at Run Tests (whole suite — blocking). Content prose gates passed, but later typechecks, build and output gates were skipped.
- [pg](https://github.com/Lyceon-Team/Lyceonai/actions/runs/50642369898/job/156265388528): **failure** at the Postgres test-suite step.
- Review-record, analytics-consent and CodeQL succeeded. Some conditional jobs were skipped. Vercel reports “Canceled by Ignored Build Step”; this is no proof of a successful preview build.

The PR's account of local passing commands does not satisfy R11 on this head. No attribution of those failures to the plan is made. Every slot remains blocked until passing head checks are available.

**P9. Other rubric checks and audit limits.** Compared all 13 keywords with the public page/post definitions and October–December plans, ignoring case and plurals. No exact normalized keyword collision was found, including with the open W52 batch. Compared nearest pages listed above; the error-review and burnout items particularly need the stated added value. The plan supplies audiences, search intent, timing and original-example intentions without new Lyceon product or outcome claims. Read the current claim inventory; no new claim approval is inferred from the calendar. No under-13 audience, proprietary mechanism, copied official question or fabricated result is proposed. Internal planning language is not reader-facing article copy.

Opened both explicit calendar links and the named/supplemental primary sources used above. R9's rendered trademark notice, R10's CTA/internal links, per-sentence citations, finished prose and original exercises remain checks for the later weekly drafts; the internal calendar itself is not a published SAT guide. Each weekly item still requires its own complete review and Karl's approval.

## 3. Claude response

<!--
Written by the revise trigger (Claude Code). A row for every REVISE (and every REJECT): what was
changed, or why not. One revision round: an item still not approved is carried to the next cycle
("Carried to 2026-W44") and leaves this batch; a REJECTed item is dropped ("Dropped").
-->

| Item | Finding | Response | Commit |
| --- | --- | --- | --- |
| `sat-english-learner-supports` | Cover embedded Math text-to-speech; distinguish EL supports from disability accommodations; keep the School Day scope. R11: head CI is red. | Fixed: all four supports are listed, with the difference from accommodations, the SAT School Day only scope, the state-contract caveat and the handbook as a source. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-command-of-evidence-questions` | R2/R10: textual scope is wider than picking a quotation. R11: head CI is red. | Fixed: textual evidence now supports, strengthens or weakens a claim or hypothesis; a quotation is one type. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `help-your-teen-prepare-for-the-sat` | Keep registration in the student's account; add the January accommodations deadline. R11: head CI is red. | Fixed: the student registers in their own account, and the Jan 15 accommodations deadline for Mar 6 is added, linking `sat-accommodations`. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-percentage-problems` | No plan defect. R11: head CI is red. | No plan change needed. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-transitions-questions` | No plan defect. R11: head CI is red. | No plan change needed. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `homeschool-sat` | Scope the registration and code instructions to SAT Weekend. R11: head CI is red. | Fixed: scoped to weekend testing; SAT School Day is named as a separate route through a participating school or district. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-student-produced-response` | Keep digital input distinct from paper grid shading. R11: head CI is red. | Fixed: the row says typing answers in Bluebook, not the paper test's grid. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-text-structure-and-purpose-questions` | No plan defect. R11: head CI is red. | No plan change needed. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `how-to-review-sat-practice-tests` | R2/R3: name My Practice, Score Details, Review. R7: keep the error log with a worked original example. R11: head CI is red. | Fixed: both are in the row, which links `bluebook-sat-practice-tests` and does not repeat its steps. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-quadratic-questions` | No universal claim that graphing is faster. R11: head CI is red. | Fixed: replaced by one original problem worked by algebra and by graphing. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-burnout` | R1/R2: source or reframe the rest-day, scale-back and burnout-sign guidance; remove the claim that motivation dips. R11: head CI is red. | Fixed: days off and lighter weeks are framed as practical suggestions, burnout signs and score claims are out unless sourced, and the motivation claim is removed. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-cross-text-connections` | No plan defect. R11: head CI is red. | No plan change needed. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |
| `sat-circle-questions` | Separate reference-sheet formulas from the ones taught. R11: head CI is red. | Fixed: the row separates them. R11: not fixed here; see the note on R11 below. | 1a3bb9d7 |

**P1 (calendar).** Fixed in 1a3bb9d7: the calendar and the dates note now cover only the SAT Weekend events they
track, and the January accommodations deadlines (Jan 15 for Mar 6; Jan 11, 19 and 25 for SAT School
Day) are listed with their College Board source, read 2026-12-23.

**R11 (head CI).** Not fixed here: neither cause is in this pull request, which changes only this folder.

- Date-bound tests expired after Dec 5. The same tests fail on `main` at `4043ee7b`:
  [ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024353) and [pg](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024226).
  #1562 fixed them on `cleanup`; the fix is not yet on `main` or `social` (#1563 is `cleanup` into `main`).
- The link check times out on `https://nces.ed.gov/collegenavigator/`, a source used by an existing
  post, not by this plan ([ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/51091059968/job/157761366247)). It timed out again on 2026-12-23.

**Gates run locally, 2026-12-23.** Pass: build, SEO output, the content tests (171), Vale. Fail: lychee, on
the one link above (70 of 72 OK, 1 excluded, 1 timeout).

**2026-12-23: not marked ready.** The audit gives a verdict for each slot but none for the item `plan`, which
the review-record check requires before a plan is ready ("the Codex audit has no verdict for plan").
Only Codex writes that row. Next step: Codex re-audits this head with one `plan` row, then the revise
routine runs again.

## 4. Karl decision

<!-- Karl's merge of the batch pull request is the approval (Doc 10B §2.4); a workflow records it. Notes optional. -->

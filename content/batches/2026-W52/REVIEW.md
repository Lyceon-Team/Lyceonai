# Review record: 2026-W52

<!--
Doc 10B §8.7: one review record per cycle, written in this order. Karl reads this one file.
Copy to content/batches/<cycle>/REVIEW.md (cycle: 2026-W43 for a weekly batch, 2026-11-plan for a
monthly plan). Keep the four headings exactly as written; CI reads them
(scripts/content/check-batch-pr.ts). One table row per item: the post's slug in backticks, or
`plan` for a monthly plan.
-->

Cycle: 2026-W52
Batch PR: #1568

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
| `sat-rhetorical-synthesis-questions` | SAT Rhetorical Synthesis Questions: How to Answer \| Lyceon | 2026-12-21 07:00 CT | sat rhetorical synthesis questions | <https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/practice/student-question-bank> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing> | Passed internal audit. |
| `hardest-sat-math-problems` | Hardest SAT Math Problems: What Makes Them Hard \| Lyceon | 2026-12-23 07:00 CT | hardest sat math problems | <https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/media/pdf/english-sat-test-directions-bb.pdf> <https://satsuite.collegeboard.org/media/pdf/skills-insight-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/practice/student-question-bank> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy> <https://satsuite.collegeboard.org/scores/score-release-dates> | Passed internal audit. |
| `do-colleges-require-the-sat` | Do Colleges Require the SAT? Testing Policies \| Lyceon | 2026-12-25 07:00 CT | do colleges require the sat | <https://bigfuture.collegeboard.org/colleges/purdue-university/admissions> <https://bigfuture.collegeboard.org/colleges/university-of-vermont/admissions> <https://bigfuture.collegeboard.org/plan-for-college/apply-to-college/what-is-test-optional> <https://bigfuture.collegeboard.org/plan-for-college/find-your-fit/what-colleges-require-SAT> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/scores/score-release-dates> <https://satsuite.collegeboard.org/scores/sending-sat-scores/weekend> | Passed internal audit. |

## 2. Codex audit

Source: Codex independent audit, 2026-12-22. PR #1568; audited head `3c2abdb1f418b89843dd1a9d1e84ab382fe6ff10`; latest article commit `608961b459e16fef35bcae8577ee9a47b8626eb0` (2026-12-18). This replaces the older audit after that content revision. Claude's self-audit and response were excluded from the audit input.

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `sat-rhetorical-synthesis-questions` | REVISE | R11 remains blocked: the exact head has failing CI. Content checks pass: source support, original exercise, arithmetic, brief fit and distinct purpose. No article edit identified in this re-audit. | E1, E2, E4–E7. |
| `hardest-sat-math-problems` | REVISE | R11 remains blocked. The revised introduction now limits the practice advice to readers already getting easier questions right, resolving the earlier overbroad advice. All five worked answers check out. No further article edit identified. | E1–E7. |
| `do-colleges-require-the-sat` | REVISE | R11 remains blocked. The revised profile paragraph now gives Purdue and Vermont as specific examples, resolving the earlier exhaustive wording. Both profile values are supported. The middle-50% link now resolves. No further article edit identified. | E3–E7. |

### Evidence and worked checks

**E1. Format and source fidelity, re-opened on 2026-12-22.** [College Board Assessment Framework, v4, September 2026](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf), printed pp. 64–66, 70 and 126: “all answer choices are grammatical”; “questions are arranged from easiest to hardest”. The notes-and-goal description, domain share (about 20%, 8–12 operational questions), distractor discussion, two-module Math design, approximately 25% typed responses, approximately 30% contextual Math questions and flag-and-return advice match these passages. The article describes the Tubbs example without reproducing its question and choices.

[Reading and Writing](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing): “questions that test similar skills and knowledge are grouped together and arranged from easiest to hardest.” Supports the grouping paragraph. [Student Question Bank](https://satsuite.collegeboard.org/practice/student-question-bank): “filter the question bank by assessment, test (Reading and Writing or Math), domain, skill, and difficulty level”. Supports both practice-filter instructions.

**E2. Math sources.** [Skills Insight, July 2026](https://satsuite.collegeboard.org/media/pdf/skills-insight-digital-sat-suite.pdf), printed pp. 4 and 27–28: bands 6 and 7 are 610–670 and 680–800; “Solve a complex equation or formula for a variable of interest”. The remaining listed skills match the tables: symbolic linear representations, unknown nonlinear constants, changes to summary statistics, circles, complementary-angle trigonometry, multistep percentages and solution counts. The article labels its exercises original; it does not claim College Board empirically ranked these five questions.

[Bluebook directions](https://satsuite.collegeboard.org/media/pdf/english-sat-test-directions-bb.pdf), Math directions: “If you find more than one correct answer, enter only one answer.” The positive/negative character limits, fraction-to-decimal instruction and prohibited symbols also match. [Calculator policy](https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy) resolves by redirect to the current SAT Suite policy: “Students can toggle between scientific and graphing options at any point in the Math section.” This supports the embedded Desmos and calculator-access statements.

**E3. Admissions sources.** All five cited policy/profile pages were re-opened:
- [Test optional](https://bigfuture.collegeboard.org/plan-for-college/apply-to-college/what-is-test-optional): “most applicants can choose whether to submit their SAT or ACT scores”; “If your score is comparable or higher, you should send it.” The definitions, GPA/rank and applicant/program exceptions, other uses, enrollment requests, counselor advice and instruction to check current institutional policies match the page. Submission advice is attributed, with no admissions guarantee.
- [Colleges requiring scores](https://bigfuture.collegeboard.org/plan-for-college/find-your-fit/what-colleges-require-SAT): “This list changes frequently”. Supports the changing-policy warning; no fixed count is asserted.
- [Purdue](https://bigfuture.collegeboard.org/colleges/purdue-university/admissions): “SAT/ACT Scores Required”. [Vermont](https://bigfuture.collegeboard.org/colleges/university-of-vermont/admissions): “SAT/ACT Scores Considered if submitted”. These support the revised examples.
- [Sending weekend scores](https://satsuite.collegeboard.org/scores/sending-sat-scores/weekend): “You can choose which scores to send by test date.” Supports selection by date. The source also warns that a college may require all scores; readers are directed to check its policy.

**E4. Dates and arithmetic.** [SAT dates](https://satsuite.collegeboard.org/sat/dates-deadlines) lists “March 6, 2027”, “February 19, 2027” and “February 23, 2027” as test, registration and late deadlines. [Score release](https://satsuite.collegeboard.org/scores/score-release-dates) lists “Dec. 5, 2026” → “Dec. 18, 2026”; the current site banner confirms most December scores are available. The past-tense release wording fits the scheduled articles. Date subtraction: Dec. 21 → Mar. 6 = 75 days; Dec. 23 → Mar. 6 = 73; Dec. 25 → Mar. 6 = 71. These are publication-date counts, not counts from this audit date.

Recomputed every original exercise:
- Lakes: 3 × 12 = 36 < 40; 40/12 = 10/3. B uniquely compares the two depths; A gives a similarity, C and D only one depth each.
- Quadratic: 36 − 4c = 0 gives c = 9; (x − 3)² has one distinct real root.
- System: twice the first equation is 6x + 2ky = 24; 2k = 10 gives k = 5, making the lines coincide.
- Data: sum 9 × 20 = 180; replacing 40 by 85 adds 45; 225/9 = 25. The fifth ordered value remains unchanged, so the median stays fixed.
- Circle: (x − 4)² + (y + 3)² = 11 + 16 + 9 = 36; radius = 6.
- Triangle: B = 90° − A, so cos B = sin A = 0.6.

**E5. Claims, originality and brief fit.** Read the current head's claim inventory and December plan. The articles add no Lyceon capability/outcome claim. The standard CTA in `ContentArticle.tsx` maps to approved W15/H43. `blog-post.tsx` uses `PublicLayout.tsx`, which includes `Footer.tsx` and its SAT trademark/non-affiliation notice. Those files are unchanged between the two audited heads. The notice was also present on all ten checked public content destinations.

Compared the article registry and nearest content: Expression of Ideas and Advanced Math domain overviews, math formulas, Desmos, algebra mistakes, good-score, middle-50%, score-sending and superscore pages. The drafts supply different primary tasks: solving one notes-based skill; original Math applications; and interpreting admissions policies. No duplicate target keyword, copied official problem, undisclosed mechanism, invented result, under-13 targeting or reader-facing production language was found. The invented lakes and original Math examples are labelled. Metadata, heading sequence, audiences, planned keywords and relevant internal links fit their briefs.

**E6. Every link checked.** Re-opened all 13 distinct external source URLs listed in E1–E4, including the calculator redirect. Direct GETs returned HTTP 200 with the expected H1 for all ten distinct explicit internal destinations: Expression of Ideas, grammar, free practice test, Advanced Math, formulas, Desmos, middle-50%, sending scores, superscore and good-score. In particular, [middle-50-sat-scores](https://lyceon.ai/blog/middle-50-sat-scores) is now live. The standard diagnostic signup destination also returned 200. These checks do not establish that the unapproved drafts have published.

**E7. Exact-head CI fails R11.** Queried check runs and commit status for the audited SHA.
- [ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/50324070582/job/155234433286): **failure** at Content prose gates. The log shows Vale passed with zero findings; lychee timed out on `https://nces.ed.gov/collegenavigator/` in the wider post corpus, exiting 2. This is not evidence of a broken citation in these three articles. Whole-suite tests, typechecks, build and SEO output gates were subsequently skipped.
- [pg](https://github.com/Lyceon-Team/Lyceonai/actions/runs/50324070582/job/155234433364): **failure** at the Postgres test-suite step.
- Review-record, analytics-consent and CodeQL checks succeeded. The Vercel status says “Canceled by Ignored Build Step”, so it proves no successful preview build.

No claim is made that these article edits caused the failures. Passing local commands or a transient link timeout do not make the recorded head green. R11 blocks all three items until passing checks are available. This was the post-revision audit: under Doc 10B §8.7, items still not approved are carried to the next cycle; only Karl can decide publication.

## 3. Claude response

<!--
Written by the revise trigger (Claude Code). A row for every REVISE (and every REJECT): what was
changed, or why not. One revision round: an item still not approved is carried to the next cycle
("Carried to 2026-W44") and leaves this batch; a REJECTed item is dropped ("Dropped").
-->

| Item | Finding | Response | Commit |
| --- | --- | --- | --- |
| `sat-rhetorical-synthesis-questions` | R11: head CI is red. | Not changed, with evidence: the batch diff against `main` touches only `content/`, `docs/compliance/claim-inventory.md`, `shared/content/posts/` and `shared/seo/sources.ts`. The same jobs fail on `main`'s head `4043ee7b`: [ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024353) fails the same two `client/src/pages/settings.test.tsx` cases ("expected 'Not sure yet' to be 'Sat, Dec 5, 2026'", a test date now past), and [pg](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024226) fails its Postgres suites too. Outside the content pipeline, so left for Karl. Every content gate passes on 2026-12-18: build, `gate:seo-output`, the four content vitest files (86 passed), Vale (0 errors) and lychee (76 OK, 0 errors). | — |
| `hardest-sat-math-problems` | R1/R2: qualify or remove the blanket advice "If your Math score is the one you want to move, the hardest questions are where to look." R11: head CI is red. | Fixed: the sentence now reads "If you already get the easier Math questions right, the hardest ones are the next set to practice." R11: Not changed, with evidence: the batch diff against `main` touches only `content/`, `docs/compliance/claim-inventory.md`, `shared/content/posts/` and `shared/seo/sources.ts`. The same jobs fail on `main`'s head `4043ee7b`: [ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024353) fails the same two `client/src/pages/settings.test.tsx` cases ("expected 'Not sure yet' to be 'Sat, Dec 5, 2026'", a test date now past), and [pg](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024226) fails its Postgres suites too. Outside the content pipeline, so left for Karl. Every content gate passes on 2026-12-18: build, `gate:seo-output`, the four content vitest files (86 passed), Vale (0 errors) and lychee (76 OK, 0 errors). | 608961b4 |
| `do-colleges-require-the-sat` | R2: "shows SAT/ACT Scores as either Required or Considered if submitted" reads as exhaustive. R11: head CI is red; verify the middle-50 link is live before publishing. | Fixed: now "the Application Requirements list shows how the college treats SAT/ACT scores. Purdue's list says Required. The University of Vermont's says Considered if submitted.", the two cited profiles as examples. `/blog/middle-50-sat-scores` published on its date and returned 200 with its H1 on 2026-12-18. R11: Not changed, with evidence: the batch diff against `main` touches only `content/`, `docs/compliance/claim-inventory.md`, `shared/content/posts/` and `shared/seo/sources.ts`. The same jobs fail on `main`'s head `4043ee7b`: [ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024353) fails the same two `client/src/pages/settings.test.tsx` cases ("expected 'Not sure yet' to be 'Sat, Dec 5, 2026'", a test date now past), and [pg](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49780087618/job/153361024226) fails its Postgres suites too. Outside the content pipeline, so left for Karl. Every content gate passes on 2026-12-18: build, `gate:seo-output`, the four content vitest files (86 passed), Vale (0 errors) and lychee (76 OK, 0 errors). | 608961b4 |

## 4. Karl decision

<!-- Karl's merge of the batch pull request is the approval (Doc 10B §2.4); a workflow records it. Notes optional. -->

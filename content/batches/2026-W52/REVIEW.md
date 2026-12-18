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

Source: Codex independent audit, 2026-12-17. PR #1568; audited head `91bbb5de0b26b1807751a2d8ed42e01f8967024a`; latest content commit `18383666a0e10286263d41e1f49d08e47eec3600` (2026-12-16). The existing Codex section was an unfilled template. Claude's self-audit was excluded from the audit input.

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `sat-rhetorical-synthesis-questions` | REVISE | R11 fails: head CI is red; approval must wait for passing checks and a fresh audit of any content changes. Independent content checks otherwise pass: cited format, domain and question-bank facts are supported; the invented lakes exercise has one answer and correct arithmetic; the article adds a skill-specific method beyond the existing domain overview. | Source checks E1–E4; worked check E5; claims, originality and structure E8; CI E9; links E10. |
| `hardest-sat-math-problems` | REVISE | R11 fails: head CI is red. R1/R2: qualify or remove the blanket advice “If your Math score is the one you want to move, the hardest questions are where to look.” The cited Skills Insight describes skills associated with score bands; it does not establish that a student seeking improvement should prioritize the hardest questions regardless of their current gaps. Frame this as practice for readers already secure on easier material, or supply evidence for the broader advice. The five answers and stated SAT format facts check out. | Source checks E1–E4 and E6; all five calculations E5; CI E9; links E10. |
| `do-colleges-require-the-sat` | REVISE | R11 fails: head CI is red. R2: change the exhaustive-sounding “shows SAT/ACT Scores as either Required or Considered if submitted” to describe those as examples of values: two profiles establish those two examples, not every possible profile classification. The policy definitions, exceptions and attributed submission advice otherwise match the cited pages. The middle-50 link is currently withheld on its schedule, so verify it is live before this article publishes. | Policy and profile checks E7; dates E4; claims and distinct intent E8; CI E9; link dependency E10. |

### Evidence and worked checks

**E1. Assessment Framework, re-opened independently.** [College Board, version 4, September 2026](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf), printed pp. 64–66, 70 and 126. Expression of Ideas lists Rhetorical Synthesis and Transitions, jointly about 20% of operational questions (8–12). Rhetorical Synthesis uses bullet notes and a specified goal; “all answer choices are grammatical”. The Tubbs sample confirms the article's description of true-but-off-goal distractors; its question and choices are not reproduced in the post, apart from a short attributed stem quotation. Math specifications support two adaptive modules, roughly 25% student-produced responses and 30% contextual questions. They say “questions are arranged from easiest to hardest”, with embedded pretests at differing positions; free navigation within a module supports the flag-and-return advice. These facts do not prove the broad study-priority advice identified above.

**E2. Reading and Writing and question-bank sources.** [Reading and Writing](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing): “questions that test similar skills and knowledge are grouped together and arranged from easiest to hardest.” This supports the grouping paragraph. [Student Question Bank](https://satsuite.collegeboard.org/practice/student-question-bank): “filter the question bank by assessment, test (Reading and Writing or Math), domain, skill, and difficulty level”. Together with E1's skill names, this supports both articles' practice-filter instructions.

**E3. Math directions and calculator.** [Bluebook directions, printed pp. 6–7](https://satsuite.collegeboard.org/media/pdf/english-sat-test-directions-bb.pdf): “Use of a calculator is permitted for all questions”; “If you find more than one correct answer, enter only one answer.” The directions also confirm positive/negative entry limits of 5/6 characters, decimal equivalents for oversized fractions, and exclusion of percent/comma/dollar symbols. [Calculator policy](https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy), which redirects to the current SAT Suite calculator policy: “Students can toggle between scientific and graphing options at any point in the Math section.” This supports the built-in Desmos description. Both cited links resolved.

**E4. Dates, checked for each article's intended publication date.** [SAT dates](https://satsuite.collegeboard.org/sat/dates-deadlines): “March 6, 2027” / “February 19, 2027” / “February 23, 2027” (test / registration / late deadline). [Score releases](https://satsuite.collegeboard.org/scores/score-release-dates): “Dec. 5, 2026” / “Dec. 18, 2026” (test / student release). December scores are not yet released on this audit date; the past-tense wording fits the scheduled Dec. 23 and Dec. 25 articles if the release occurs as listed. Date subtraction independently gives Dec. 21 → Mar. 6 = 75 days, Dec. 23 → Mar. 6 = 73, and Dec. 25 → Mar. 6 = 71.

**E5. Recomputed original exercises.**
- Lakes: 3 × 12 = 36 < 40, and 40/12 = 10/3. B compares both depths; A is a similarity; C and D each state only one depth. B is uniquely responsive.
- Quadratic: discriminant 36 − 4c = 0 gives c = 9; (x − 3)² = 0 has exactly one distinct real root.
- System: doubling 3x + ky = 12 gives 6x + 2ky = 24; matching 10y requires k = 5, producing coincident lines.
- Data: original sum 9 × 20 = 180; replacement adds 85 − 40 = 45; new mean 225/9 = 25. Raising one largest value leaves the fifth ordered value, the median, unchanged.
- Circle: completing squares gives (x − 4)² + (y + 3)² = 11 + 16 + 9 = 36; radius = 6.
- Triangle: B = 90° − A; cos B = sin A = 0.6.

**E6. Skills Insight.** [July 2026 edition](https://satsuite.collegeboard.org/media/pdf/skills-insight-digital-sat-suite.pdf), printed pp. 27–28 and score-band tables: bands 6 and 7 are 610–670 and 680–800. It includes “Determine how the mean, median, and range of data sets are affected by changes in the data set”. The other paraphrased band-7 capabilities (symbolic linear representations, rearranging complex formulas, unknown nonlinear constants, circles and complementary-angle trig) and band-6 multistep rates/percentages and solution counts match. This is a skill description, not validation that these five original exercises are empirically the hardest SAT items.

**E7. Admissions sources, all re-opened.**
- [Test optional](https://bigfuture.collegeboard.org/plan-for-college/apply-to-college/what-is-test-optional): “most applicants can choose whether to submit their SAT or ACT scores”; “If your score is comparable or higher, you should send it.” The page also supports the stated GPA/rank, applicant-group, program and enrollment exceptions; flexible and blind definitions; other uses of scores; counselor advice; and checking the institution's current policy. The article attributes this advice rather than promising admission.
- [Colleges requiring SAT/ACT](https://bigfuture.collegeboard.org/plan-for-college/find-your-fit/what-colleges-require-SAT): “This list changes frequently”. It supports the existence of score-required institutions, not a permanent list. The article appropriately gives no institution count.
- [Purdue profile](https://bigfuture.collegeboard.org/colleges/purdue-university/admissions): “SAT/ACT Scores Required”. [Vermont profile](https://bigfuture.collegeboard.org/colleges/university-of-vermont/admissions): “SAT/ACT Scores Considered if submitted”. These validate examples under Application Requirements; neither establishes an exhaustive set of values across all colleges.
- [Sending weekend scores](https://satsuite.collegeboard.org/scores/sending-sat-scores/weekend): “You can choose which scores to send by test date.” Supports selection by test date; the page also warns that an institution can require all scores.

**E8. Other rubric checks.** Compared with the December plan, the existing post registry and the nearest pages: the [Expression of Ideas overview](https://lyceon.ai/sat-practice-questions/reading-and-writing/expression-of-ideas), [Advanced Math overview](https://lyceon.ai/sat-practice-questions/math/advanced-math), math-formula and algebra-mistake posts, and the good-score/middle-50/sending-scores material. The three drafts have distinct primary purposes and matching planned keywords. The lakes are explicitly fictional; the five Math exercises are labelled original and do not reproduce the consulted official examples. No proprietary mechanisms, invented results, under-13 targeting, or production/AI-process language appears in their reader-facing bodies. Titles, descriptions, one H1 and heading order fit the schema. No new Lyceon capability/outcome claim is made in article text. The rendered standard diagnostic CTA matches approved claim W15 (H43); the shared footer slogan is approved in the inventory. `blog-post.tsx` → `PublicLayout.tsx` → `Footer.tsx` supplies “SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.” The notice was also found in the checked live content pages.

**E9. Head CI is not green.** Queried check runs and commit status for the exact audited head. [ci](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49831131198/job/153539411806) concluded **failure** at “Run Tests (whole suite — blocking)”; typechecks, build and subsequent output gates were skipped. “Content prose gates (Vale, lychee)” passed, which is not a substitute for the remaining gates. [pg](https://github.com/Lyceon-Team/Lyceonai/actions/runs/49831131198/job/153539413143) concluded **failure** at “Postgres test suites — real PG proofs (anti-leak, idempotency replay, denial)”. Review-record, analytics-consent and CodeQL checks succeeded; several other checks were skipped. Vercel's successful status says “Canceled by Ignored Build Step”, so it does not establish a successful preview build. No assertion is made that content changes caused the test failures. All three items remain blocked by R11.

**E10. Link checks on 2026-12-17.** Opened all 13 distinct cited source URLs; all yielded the relevant source, including the calculator-policy redirect. Direct HTTP GETs of the ten distinct explicit internal destinations returned 200 with the expected H1 for nine: the two domain pages, grammar, formulas, Desmos, free practice, good score, sending scores and superscore. The tenth, [middle-50-sat-scores](https://lyceon.ai/blog/middle-50-sat-scores), returned 404. Its source declares `publishAt: "2026-12-18T07:00"`, before this article's Dec. 25 date, so this is a scheduled dependency rather than proof of a bad URL; require a successful prepublication check. The standard diagnostic CTA's derived `/login?mode=signup&next=%2Fpractice%2Fdiagnostic` returned 200. The draft articles themselves are not expected to be publicly accessible before approval and their publication dates.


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

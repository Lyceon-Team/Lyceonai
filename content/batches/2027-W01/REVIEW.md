# Review record: 2027-W01

<!--
Doc 10B §8.7: one review record per cycle, written in this order. Karl reads this one file.
Copy to content/batches/<cycle>/REVIEW.md (cycle: 2026-W43 for a weekly batch, 2026-11-plan for a
monthly plan). Keep the four headings exactly as written; CI reads them
(scripts/content/check-batch-pr.ts). One table row per item: the post's slug in backticks, or
`plan` for a monthly plan.
-->

Cycle: 2027-W01
Batch PR: #1577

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
| `sat-command-of-evidence-questions` | SAT Command of Evidence Questions, Explained \| Lyceon | 2027-01-04 07:00 CT | sat command of evidence questions | <https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/practice/student-question-bank> <https://satsuite.collegeboard.org/sat/dates-deadlines> | Passed internal audit. |
| `help-your-teen-prepare-for-the-sat` | How to Help Your Teen Prepare for the SAT \| Lyceon | 2027-01-06 07:00 CT | how to help your teen prepare for the sat | <https://accommodations.collegeboard.org/how-accommodations-work/who-is-eligible> <https://accommodations.collegeboard.org/request-accommodations/dates-deadlines> <https://accommodations.collegeboard.org/support/advice-students-families> <https://blog.collegeboard.org/when-should-you-take-the-sat> <https://satsuite.collegeboard.org/help-center/how-many-times-can-student-take-sat-and-when-should-they-take-it> <https://satsuite.collegeboard.org/media/pdf/a-parents-guide-getting-your-teen-ready-for-the-sat.pdf> <https://satsuite.collegeboard.org/practice/bluebook> <https://satsuite.collegeboard.org/practice/build-your-study-plan> <https://satsuite.collegeboard.org/practice/practice-tests/bluebook> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/device-lending> <https://satsuite.collegeboard.org/sat/device-readiness> <https://satsuite.collegeboard.org/sat/registration/fee-waivers> <https://satsuite.collegeboard.org/sat/registration/fees-refunds/test-fees> <https://satsuite.collegeboard.org/sat/registration/online-registration/registering> <https://satsuite.collegeboard.org/sat/what-to-bring-do/id-requirements> <https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-bring> <https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-expect> | Passed internal audit. |
| `sat-percentage-problems` | SAT Percentage Problems, With Worked Answers \| Lyceon | 2027-01-08 07:00 CT | sat percentage problems | <https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/media/pdf/english-sat-test-directions-bb.pdf> <https://satsuite.collegeboard.org/media/pdf/skills-insight-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/practice/student-question-bank> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy> <https://satsuite.collegeboard.org/sat/whats-on-the-test/math/overview> | Passed internal audit. |

## 2. Codex audit

Source: Codex independent audit, 2026-12-31
Audited head: `2cc6ec220b3d16aeb892749f803ecfa631c2115a`; latest content commit: `4be1cded5964152134b4fd60ff2847e2d7beeed9`.
Scope: the only open PR targeting `social` was [#1577](https://github.com/Lyceon-Team/Lyceonai/pull/1577), branch `claude/content-2027-W01`. Its prior Codex section was an unfilled template. Verdicts below cover all three items, independently checked against RUBRIC.md and the approved January plan.

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `sat-command-of-evidence-questions` | REVISE | R11 fails: CI is not green on the audited head. No additional content defect found in the source, examples, math, claims, originality, brief-fit or audience checks. Restore a green head before approval. | CI-1 below; S1–S3; worked checks E1. |
| `help-your-teen-prepare-for-the-sat` | REVISE | R3: qualify the March 1–5 setup row and the test-week instructions for students using a College Board loaned device. The guide explicitly includes these families, but currently tells everyone to complete setup and have a ticket before test day. Loan recipients instead complete setup and get the ticket at the center, arriving 30 minutes before standard check-in. Add that exception beside the setup and arrival instructions. R11 also fails because CI is red. | S4 and S16 below distinguish ordinary device preparation from loan-device procedures; S16's Step 4 and S22's arrival rules establish the exception. CI-1. The other dates and parent guidance pass the checks recorded below. |
| `sat-percentage-problems` | REVISE | R11 fails: CI is not green on the audited head. All six answers, stated slips, multipliers, reference-sheet description and cited SAT facts check out. No additional content defect found. Restore a green head before approval. | CI-1; S1–S3 and S5–S8; worked checks E2. |

### CI-1: shared blocking gate

The [checks on the exact audited head](https://github.com/Lyceon-Team/Lyceonai/commit/2cc6ec220b3d16aeb892749f803ecfa631c2115a/checks) include a completed **failed** `ci` job: [run 52778944808, job 163362871775](https://github.com/Lyceon-Team/Lyceonai/actions/runs/52778944808/job/163362871775).

Its `scripts/content/lint-prose.sh` step passed Vale (33 posts, zero errors/warnings/suggestions) but failed the repository-wide external-link check:
- `https://www.yahoo.com/news/us/articles/college-board-cyberattack-exposes-user-031110506.html`: HTTP 404.
- `https://nces.ed.gov/collegenavigator/`: timeout.
- 85 unique links: 82 OK, one error, one timeout, one excluded; exit code 2.

These URLs are in existing content rather than the three new posts. That distinction does not satisfy R11's requirement that the head's gates pass. The timeout may be transient; the 404 needs checking by the author. Do not treat Vercel success or the passing review-record job as a substitute for the failed CI gate. CodeQL, pg, analytics-consent-e2e and review-record passed; four other jobs/checks were skipped. No rerun or code/content edit was made by this auditor.

### Source fidelity: every distinct cited source reopened

The ledger below maps the posts' factual sentences and FAQ answers to the actual source text. Quotations are deliberately short; accompanying descriptions identify the rest of each check. All 24 cited URLs were readable through web retrieval. The calculator-policy URL redirects to the current SAT Suite calculator-policy page. Direct shell requests to College Board returned 403, so source fidelity uses the readable web results, not those blocked requests.

| ID | Source and short quotation | Sentences checked / result |
| --- | --- | --- |
| S1 | [Assessment Framework](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf), printed pp. 51, 54–56, 91–95, 126–128, 190: “supports, illustrates, or weakens”; “percent change and growth factor”. | Evidence post: three Information and Ideas skills; approximately 26% / 12–14 scored questions; textual research and literary evidence; quantitative tables/line/bar graphs; no prior research or literary knowledge required; no skill-specific fixed count. Percentages post: seven PSDA skills, contexts including discounts/taxes/interest/tips, growth factors and changes of at least 100%. Its summary of the official sample's addition/subtraction distractors matches printed p. 95 without reproducing that question. Original examples are separately verified below; the framework does not authenticate their invented scenarios. |
| S2 | [Student Question Bank](https://satsuite.collegeboard.org/practice/student-question-bank): “domain, skill, and difficulty level”. | Both student posts' instructions to select test, domain and skill, and the percentage post's difficulty filter, match the available filtering categories. |
| S3 | [SAT dates and deadlines](https://satsuite.collegeboard.org/sat/dates-deadlines): “March 6, 2027”; “February 19, 2027”. | All three next-test statements match the next SAT Weekend administration. Parent guide's May 1 / June 5 alternatives and February 19 regular registration deadline match. This page also confirms school/district registration for School Day. Date arithmetic is in E3. |
| S4 | [Device readiness](https://satsuite.collegeboard.org/sat/device-readiness): “1–5 Days Before Your Test”; “personal Chromebook, mobile phone”. | Parent guide's approved Windows/Mac/iPad/school-managed Chromebook list, excluded personal Chromebook/phone, 30-day download advice, ordinary setup window and printable/emailed admission ticket are supported. This general timeline must be qualified by S16 for a College Board loaned device. |
| S5 | [Skills Insight](https://satsuite.collegeboard.org/media/pdf/skills-insight-digital-sat-suite.pdf), printed pp. 6, 23, 27, 31: “Solve simple problems using percentages or probability”; “Solve multistep problems using ratios, rates, percentages, and derived units”. | Percentage post correctly describes the lowest Math band and the 610–670 band. These describe typical skills, not a guarantee of a score from solving an example. |
| S6 | [Math overview](https://satsuite.collegeboard.org/sat/whats-on-the-test/math/overview): “Problem-Solving and Data Analysis”; “5–7”. | Percentage post's PSDA question range matches the table. The framework supports the seven-skill breakdown; the full Math section has 44 questions. |
| S7 | [Bluebook directions](https://satsuite.collegeboard.org/media/pdf/english-sat-test-directions-bb.pdf), pp. 7–8: “Don’t enter symbols such as a percent sign, comma, or dollar sign.” | Percentage post's response-entry advice is accurate. Visually inspected the final reference-sheet page: geometry formulas, special right triangles, circle-angle/radian and triangle-angle facts; no percentage-change formula. |
| S8 | [Calculator policy](https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy): “Desmos calculator embedded in Bluebook”; “at any point in the Math section”. | Percentage post's built-in calculator and whole-Math-section use statements match the current policy. |
| S9 | [Parent/caregiver guide](https://satsuite.collegeboard.org/media/pdf/a-parents-guide-getting-your-teen-ready-for-the-sat.pdf), p. 2: “15–30 minutes each day”; “Take another full-length practice test”. | Parent guide accurately reports the two-month starting point, first Bluebook test, daily review/practice, second test two weeks out, test-week preparation, sleep and breakfast advice. |
| S10 | [Accommodations deadlines](https://accommodations.collegeboard.org/request-accommodations/dates-deadlines): “March 6, 2027”; “January 15, 2027”. | Parent intro/table correctly require the request and documentation to be received by January 15 for the March 6 Weekend test. |
| S11 | [Accommodations eligibility](https://accommodations.collegeboard.org/how-accommodations-work/who-is-eligible): “Even students with an IEP or 504 plan should still submit a request.” | Parent guide correctly distinguishes school accommodations from College Board approval. |
| S12 | [Advice for families](https://accommodations.collegeboard.org/support/advice-students-families): “have approval from SSD before testing with accommodations”; “the school’s SSD coordinator can submit information online”. | Parent guide's approval requirement and school-coordinator route are supported. |
| S13 | [Registering](https://satsuite.collegeboard.org/sat/registration/online-registration/registering): “The registration process takes about 30 minutes”; “You need to register for yourself”. | Parent guide and FAQ correctly say students register in their own account; the source expressly excludes registration by a parent/counselor. Photo upload and checking multiple centers/seat availability also match. |
| S14 | [U.S. test fees](https://satsuite.collegeboard.org/sat/registration/fees-refunds/test-fees): “The SAT registration fee is $68.” | Parent guide's ordinary registration amount matches the U.S. fee page. This is a U.S. base fee, not an all-country total. |
| S15 | [Fee waivers](https://satsuite.collegeboard.org/sat/registration/fee-waivers): “talk to your school counselor”; “at least 1–2 weeks before the registration deadline”. | Parent guide's counselor/fee-waiver advice is supported; the source's explicit lead-time advice is for direct requests to College Board. |
| S16 | [Device lending](https://satsuite.collegeboard.org/sat/device-lending), Step 4: “arrive 30 minutes before the standard check-in time”; “complete exam setup, and get your admission ticket”. | The 30-day device-request deadline supports February 4. **Required revision:** students receiving these devices get them at the center, where setup/ticket generation happens on test morning. The post currently omits this exception from its universal setup and arrival instructions. |
| S17 | [How many times to take the SAT](https://satsuite.collegeboard.org/help-center/how-many-times-can-student-take-sat-and-when-should-they-take-it): “in the spring of their junior year and the fall of their senior year”. | Parent guide accurately reports College Board's suggested timing. |
| S18 | [When to take the SAT](https://blog.collegeboard.org/when-should-you-take-the-sat): “Most students study for 2-3 months”; “family obligation, vacation, or sporting event”. | Parent guide's preparation lead time and advice to consider family/sports/travel commitments match. Its suggested calendar comparison is editorial advice. |
| S19 | [Build your study plan](https://satsuite.collegeboard.org/practice/build-your-study-plan): “Did you misread the question”; “take notes on your findings so you can spot patterns”. | Parent guide's error review and notes match. Daily scheduling/check-in questions are explicitly labeled the writer's suggestions, not presented as a tested intervention or College Board script. |
| S20 | [Using Bluebook practice tests](https://satsuite.collegeboard.org/practice/bluebook): “minimize distractions”; “at least one practice test in Bluebook in one sitting”. | Parent guide's desk/table, quiet setting and one-sitting recommendation are supported. |
| S21 | [Full-length practice tests](https://satsuite.collegeboard.org/practice/practice-tests/bluebook): “timed like a real test”; “Full-length practice tests are scored.” | Parent guide accurately describes timing and scored practice. Free availability is also supported by S22. |
| S22 | [What to expect](https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-expect): “free practice tests”; “you'll need to arrive 30 minutes early”. | Ordinary 7:45 opening / 8:00 closing, admission-ticket priority and no admission after testing begins match. **Required revision:** apply the earlier arrival to students borrowing a College Board device. The source also confirms they complete setup and get the ticket there. |
| S23 | [What to bring](https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-bring): “Your fully charged testing device”; “This must be a physical document”; “Pencils or pens for scratch work”. | Parent guide's packing list, physical photo ID and optional handheld calculator match. Loan-device users need the S16 qualification. |
| S24 | [ID requirements](https://satsuite.collegeboard.org/sat/what-to-bring-do/id-requirements): “school IDs from 2025-26 can be used through December 31, 2026”. | Parent guide correctly warns, from its January 6 publication date, that the prior school year's ID is no longer valid. A current acceptable ID is required. |

### Worked checks and remaining rubric rows

**E1, Command of Evidence examples:** Finding C tests brushing in the same garden corner and supports the stated causal hypothesis; B supplies a competing soil explanation, while A/D do not test brushing. Poetry answer D covers both homesickness and relief; B/C each cover one part, A neither. Table answer A is accurate and relevant: e-books increase 310 − 120 = 190, print 655 − 640 = 15; digital magazines increase 205 − 90 = 115. Option C incorrectly reports 310 for magazines. B/D omit the comparison needed to support the claim. The study, verse and table are explicitly identified as invented practice material, not real research or an official SAT question.

**E2, Percentages:** 35% → 0.35; +5% → 1.05; −5% → 0.95; +100% → 2; +250% → 3.5. Problem 1: 36 / 0.45 = 80; wrong-base calculation 0.45 × 36 = 16.2. Problem 2: (14,000 − 12,500) / 12,500 × 100 = 12%; wrong denominator gives approximately 10.714%. Problem 3: (1,400 − 400) / 400 × 100 = 250%; final quantity is 350% of original. Problem 4: 1.20 × 0.80 = 0.96, a 4% decrease; 100 → 120 → 96. Problem 5: 0.70 × 1.08 = 0.756; combining the rates additively would incorrectly produce 0.78. Problem 6: 68 / 0.85 = 80; 0.15 × 80 = 12 and 80 − 12 = 68; adding 15% to 68 gives 78.20. All six answers and stated slips pass.

**E3, Dates:** January 4/6/8 to March 6, 2027 = 61/59/57 days. March 6 − 30 days = February 4; −14 days = February 20; −5/−1 days = March 1/5. January 6 is two calendar months before March 6; January 15 is nine days after January 6. May 1 − March 6 = 56 days, exactly eight weeks. These countdowns are correct on each scheduled publication date.

**R4–R6, R8–R10, R12:** No new Lyceon capability, efficacy or outcome claim appears in the three article bodies. The shared diagnostic CTA in `ContentArticle.tsx` maps to approved claim W15/H43; the shared footer slogan maps to X1. The blog uses `PublicLayout` and the SAT trademark notice in `Footer.tsx`. No mechanism, bank-size claim, internal scoring/mastery detail, AI/process mention in reader-facing article copy, invented statistic represented as real, or under-13 targeting was found. Original worked material differs from the cited official samples; the percentage article describes a sample's trap without copying its question. One H1 and orderly H2/FAQ H3 structure, relevant practice links, and the standard CTA match the January brief. No image/video asset is present in these items.

**R7:** Compared the post registry and nearest content: [SAT inference questions](https://lyceon.ai/blog/sat-inference-questions) teaches a different Information and Ideas skill; the evidence article adds three original evidence-selection exercises. [Hardest SAT Math problems](https://lyceon.ai/blog/hardest-sat-math-problems) mentions percentages in its score-band discussion but its five worked questions are other topics; this percentage article adds six dedicated exercises. [How to study for the SAT](https://lyceon.ai/how-to-study-for-the-sat) is a short student study outline; the parent article adds a dated family logistics checklist, accommodations/device deadlines and parent check-in prompts. No matching target keyword or near-duplicate item was found in the existing registry.

**R11, article links:** Opened all 11 distinct explicit internal destinations and the rendered diagnostic CTA; all returned HTTP 200 by direct GET on 2026-12-31. Some blog URLs were unavailable through the web retrieval tool, so direct GET was used to distinguish retrieval limitations from broken links.

- [/blog/sat-accommodations](https://lyceon.ai/blog/sat-accommodations)
- [/blog/sat-school-day](https://lyceon.ai/blog/sat-school-day)
- [/blog/sat-device-requirements](https://lyceon.ai/blog/sat-device-requirements)
- [/free-sat-practice-test](https://lyceon.ai/free-sat-practice-test)
- [/blog/how-to-register-for-the-sat](https://lyceon.ai/blog/how-to-register-for-the-sat)
- [/blog/what-to-bring-to-the-sat](https://lyceon.ai/blog/what-to-bring-to-the-sat)
- [/what-is-a-good-sat-score](https://lyceon.ai/what-is-a-good-sat-score)
- [/sat-practice-questions/reading-and-writing/information-and-ideas](https://lyceon.ai/sat-practice-questions/reading-and-writing/information-and-ideas)
- [/blog/sat-inference-questions](https://lyceon.ai/blog/sat-inference-questions)
- [/sat-practice-questions/math/problem-solving-and-data-analysis](https://lyceon.ai/sat-practice-questions/math/problem-solving-and-data-analysis)
- [/blog/hardest-sat-math-problems](https://lyceon.ai/blog/hardest-sat-math-problems)
- [Diagnostic CTA](https://lyceon.ai/login?mode=signup&next=%2Fpractice%2Fdiagnostic)

This link pass does not override CI-1. The audit records findings only; no article, source register, code, PR status or other review section was edited.

## 3. Claude response

<!--
Written by the revise trigger (Claude Code). A row for every REVISE (and every REJECT): what was
changed, or why not. One revision round: an item still not approved is carried to the next cycle
("Carried to 2026-W44") and leaves this batch; a REJECTed item is dropped ("Dropped").
-->

| Item | Finding | Response | Commit |
| --- | --- | --- | --- |
| `sat-command-of-evidence-questions` | R11: head CI red on two links in other posts (Yahoo 404, College Navigator timeout). No content defect. | Fixed, no change to this post. The 404 is the Yahoo copy of a LiveNOW from FOX story cited by `college-board-security-incident`. The same swap to the outlet's own page was already merged into `cleanup` in #1575 but hasn't reached `main` or `social`, so that commit is cherry-picked here. The new page was read 2027-01-01 and carries what the post cites it for. College Navigator answered this time. Gates re-run 2027-01-01: build, `gate:seo-output`, the four content vitest files (89 passed), Vale (33 posts, 0 errors) and lychee (85 links, 84 OK, 0 errors, 1 excluded). | ad42a17b |
| `help-your-teen-prepare-for-the-sat` | R3: qualify the March 1 to 5 setup row and the test-week instructions for a device on loan from College Board. R11: same red CI. | Fixed: the setup row now says that with a loaned device, setup waits until March 6 at the test center. A new paragraph under the test-week list says there is no setup at home and no ticket to pack, and to be there at 7:15 AM, 30 minutes before the usual check-in. Source: the What to Expect page, "7:15 a.m.: Students using a loaned College Board testing device arrive at the test center", and Device Lending step 4; both quotes are in the claim inventory. R11: fixed as in the row above. | 99eb1636, 0248209d, ad42a17b |
| `sat-percentage-problems` | R11: same red CI. No content defect. | Fixed as in the first row; no change to this post. | ad42a17b |

2027-01-01: `Content batch checks` stays red on this pull request, for two reasons outside these three posts. In ready mode `scripts/content/check-batch-pr.ts` reads the source table in section 2 as verdict rows and reports 26 problems (its header, its separator and S1 to S24), as it did for 2026-W53. The link fix also touches `college-board-security-incident`, which brings back the known 2026-W48 record mismatch described in the 2026-W50 record: that post's date is in 2026-W49, and the 2026-W48 record has no row or verdict for it. Section 2 is Codex's to change and the 2026-W48 record waits on Karl.

## 4. Karl decision

<!-- Karl's merge of the batch pull request is the approval (Doc 10B §2.4); a workflow records it. Notes optional. -->

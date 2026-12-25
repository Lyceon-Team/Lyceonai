# Review record: 2026-W53

<!--
Doc 10B §8.7: one review record per cycle, written in this order. Karl reads this one file.
Copy to content/batches/<cycle>/REVIEW.md (cycle: 2026-W43 for a weekly batch, 2026-11-plan for a
monthly plan). Keep the four headings exactly as written; CI reads them
(scripts/content/check-batch-pr.ts). One table row per item: the post's slug in backticks, or
`plan` for a monthly plan.
-->

Cycle: 2026-W53
Batch PR: #1570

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
| `sat-school-day` | SAT School Day: How It Works in Spring 2027 \| Lyceon | 2026-12-28 07:00 CT | sat school day | <https://accommodations.collegeboard.org/request-accommodations/dates-deadlines> <https://bigfuture.collegeboard.org/for-parents/planning-for-college/fee-waivers-reductions> <https://blog.collegeboard.org/when-should-you-take-the-sat> <https://satsuite.collegeboard.org/in-school-assessments/homeschooled-away-students> <https://satsuite.collegeboard.org/k12-educators/educator-experience/comparing-sat-weekend-school-day> <https://satsuite.collegeboard.org/media/pdf/sat-school-day-student-guide.pdf> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/scores/score-release-dates> <https://satsuite.collegeboard.org/scores/sending-sat-scores/additional/canceling-sat-scores-school-day> <https://satsuite.collegeboard.org/scores/sending-sat-scores/additional/canceling-sat-scores-weekend> <https://satsuite.collegeboard.org/scores/sending-sat-scores/school-day> <https://satsuite.collegeboard.org/scores/sending-sat-scores/weekend> | Passed internal audit. |
| `sat-inference-questions` | SAT Inference Questions: How to Answer Them \| Lyceon | 2026-12-30 07:00 CT | sat inference questions | <https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/practice/student-question-bank> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing> | Passed internal audit. |

## 2. Codex audit

Source: Codex independent audit, 2026-12-24. PR #1570; audited head `e691d70fd6c279336c07279cd67918fb8b669259`; latest article commit `ba585fcf0b10339c882460888fa94a659c860928` (2026-12-23). Previous Codex section contained only the template. Verdicts were formed independently of Claude's self-audit.

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `sat-school-day` | REVISE | R11 fails: head CI is not green; three linked blog pages and the shared CTA could not be verified live. Resolve/re-run the failed gates and verify the destinations before approval. These are verification blockers, not findings that the School Day facts are wrong. R1–R3 factual checks pass as detailed below. | [CI run](https://github.com/Lyceon-Team/Lyceonai/actions/runs/51366595067): `ci` and `pg` failed. Current College Board sources and worked date checks below support the article's dates, registration, score sends, cancellation, accommodations and away-student guidance. |
| `sat-inference-questions` | REVISE | R11 fails on the same head; the vocabulary link and shared CTA remain unverified live. R2 also needs clearer attribution: the framework supports text-based reasoning, but does not prescribe the exact four-step workflow, particularly finishing the sentence before reading choices. Identify that workflow as the article's suggested method rather than presenting its citation as evidence for that exact procedure. The two original examples and answer explanations are logically sound. | [CI run](https://github.com/Lyceon-Team/Lyceonai/actions/runs/51366595067); [framework](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf), printed pp. 129–131, supports choosing the most logical supported conclusion, not the exact step order. Worked keys: bakery C; lichen B, below. |

### Head-commit CI evidence (R11)

Checks were read for the exact audited head, not a base branch or older commit.

- [ci job](https://github.com/Lyceon-Team/Lyceonai/actions/runs/51366595067/job/158700605734): FAILED at the prose/link gate. Vale reported zero errors/warnings/suggestions in 27 files; lychee reported 76 OK, one excluded and one timeout among 78 unique links. The timeout was `https://nces.ed.gov/collegenavigator/`, an existing site-wide link, not a new source in these articles. Its timeout does not establish that it is broken, but the gate exited 2.
- [pg job](https://github.com/Lyceon-Team/Lyceonai/actions/runs/51366595067/job/158700605826): FAILED. `tests/ci/home-qotd.pg.ci.test.ts` A8 and A8b each reported `expected false to be true`, at lines 1861 and 1947 respectively. Summary: 89 files passed, one failed; 1,260 tests passed, two failed. No claim is made that this content caused those failures.
- Review-record, CodeQL, its three Analyze jobs, analytics-consent-e2e, changes and Vercel Preview Comments succeeded. Integration, smart-landing-browser, crisis-classifier-golden-set and Supabase Preview were skipped. Vercel commit status succeeded. Successful checks do not override the two failed gates.

### Reopened source-to-claim checks (R1–R3)

All 15 distinct cited URLs were opened independently on 2026-12-24. Quotes below are short verification excerpts; the claims checked are paraphrased. Source constants in `shared/seo/sources.ts` were checked against these destinations.

| Source | Quote | Article claims checked |
| --- | --- | --- |
| [School Day student guide, 2026–27](https://satsuite.collegeboard.org/media/pdf/sat-school-day-student-guide.pdf), printed pp. 1–4, 15, 22 | “Reading and Writing 64 54”; “Math 70 44”; “Personal Chromebooks cannot be used for testing.” | 400–1600 scale, Bluebook, section counts/timing, school registration and device instructions, optional readiness check and exam setup, differing school test dates, one valid score per window, away-student ID and state exceptions, four free recipients, three-day selection period, fees after it and fee-waiver exception. These match the guide. |
| [Weekend/School Day comparison](https://satsuite.collegeboard.org/k12-educators/educator-experience/comparing-sat-weekend-school-day) | “Schools select the date(s) they plan to test.” | School administration/location and school registration versus individual Weekend registration/test-center selection. This page's date rows still describe 2025–26; the article correctly uses the separate current dates page for 2027. |
| [Dates and deadlines](https://satsuite.collegeboard.org/sat/dates-deadlines) | “Schools or districts will handle the registration process.” | Spring School Day window March 1–April 30, 2027; Weekend March 6, May 1, June 5; March registration February 19; June registration May 21. These match the current table. |
| [Score release dates](https://satsuite.collegeboard.org/scores/score-release-dates) | “Scores Available to Students” | Confirmed the student column, not the earlier educator column: submissions by March 12 → April 1; March 26 → April 15; April 9 → April 29; April 30 → May 13, all 2027. State-provided testing caveat is also consistent with the student guide's general exception. |
| [School Day score sends](https://satsuite.collegeboard.org/scores/sending-sat-scores/school-day) | “within three days of testing” | Three-day Bluebook score-send changes; additional sends attract fees. The student guide supplies the four-recipient limit and fee-waiver exception. |
| [Weekend score sends](https://satsuite.collegeboard.org/scores/sending-sat-scores/weekend) | “within nine days of your test” | Nine-day free-recipient change period; later changes cost a reporting fee. |
| [School Day cancellation](https://satsuite.collegeboard.org/scores/sending-sat-scores/additional/canceling-sat-scores-school-day) | “Cancellation requests must be submitted within five days of the test day.” | Five-day request through school staff/Test Day Toolkit, as stated in the comparison table. |
| [Weekend cancellation](https://satsuite.collegeboard.org/scores/sending-sat-scores/additional/canceling-sat-scores-weekend) | “11:59 p.m. Eastern Time one week after your test date” | One-week cancellation in the student's account. |
| [Away students](https://satsuite.collegeboard.org/in-school-assessments/homeschooled-away-students) | “at least four weeks before the testing window begins” | Homeschooled/other-school eligibility, contact school or district, possible earlier district deadline and photo ID. State restrictions also checked in the guide. |
| [BigFuture fee waivers](https://bigfuture.collegeboard.org/for-parents/planning-for-college/fee-waivers-reductions) | “SAT fee waivers are for weekend testing only.” | School Day does not consume the two eligible Weekend tests. The article appropriately asks families about local costs instead of promising universal free School Day testing. |
| [Accommodations deadlines](https://accommodations.collegeboard.org/request-accommodations/dates-deadlines) | “March 1–5, 2027”; “January 11, 2027” | Correct first-week request/documentation deadline. |
| [When to take the SAT](https://blog.collegeboard.org/when-should-you-take-the-sat) | “test at your school during school hours” | School-hours/counselor guidance and taking both School Day and Weekend tests. |
| [Assessment framework v4](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf), printed pp. 51, 56, 126, 129–131 | “Approximately 26% of operational questions (12–14 questions)”; “most logical conclusion among the answer choices given”; “typical rigorous high school curriculum” | Inferences shares Information and Ideas with Central Ideas and Details and Command of Evidence. The conclusion-completion format, text-supported choice, multiple possible conclusions and general high-school knowledge qualification match. No separate Inferences-only count is provided in that specification. The procedural attribution issue above remains. |
| [Reading and Writing overview](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing) | “25 to 150 words” | Passage-length statement matches. |
| [Student Question Bank](https://satsuite.collegeboard.org/practice/student-question-bank) | “by assessment, test (Reading and Writing or Math), domain, skill, and difficulty level” | Filtering by Reading and Writing, Information and Ideas, then Inferences is consistent with the documented filters and framework taxonomy. The signed-in filter UI was not exercised. |

### Worked checks and remaining rubric rows

- Date arithmetic: March 1, 2027 minus four weeks (28 days) = February 1, 2027. December 30, 2026 to March 6, 2027 = 66 days (1 + 31 + 28 + 6), correct at the article's scheduled publication date. May 13 precedes the May 21 registration deadline by eight days.
- Bakery: C follows because the unmoved cakes rose similarly and the competing bakery closed, so placement need not be the main explanation. A invents a preference, B invents the closure's cause, D invents an untested relocation effect.
- Lichen: B fits both treatments, whose common condition is damp bark. Growth in misted full sun defeats A; bark thickness is absent (C); growth after misting contradicts D.
- R4: neither body adds a Lyceon product/outcome claim. The rendered shared CTA maps to approved inventory row W15 (also H43). Existing footer slogan/trademark are already approved. Karl's batch approval is still required.
- R5/R9/R12: no product mechanisms, internal bank/scoring/mastery details, prohibited AI/process discussion or under-13 targeting found in public article text. The standard trademark/non-affiliation notice is supplied by the shared Footer through PublicLayout.
- R6/R8: the bakery and lichen are explicitly disclosed as invented teaching examples, not reported studies or testimonials. Neither reproduces the framework's official sample passages. No substantial copying, invented statistic or misleading real-person case study found; prose is direct.
- R7/R10: the nearest School Day overlap is the short section in `when-to-take-the-sat`; the new article adds score-send/cancellation comparisons, release dates and away-student actions. The nearest inference page is `/sat-practice-questions/reading-and-writing/information-and-ideas`, a domain overview/archive; this article adds a skill-specific explanation and two worked examples. No duplicate target keyword was found in the inspected post index, legacy posts or content-page registry. Both fit their December plan rows, audiences, internal links and standard CTA.

### Link verification limits (R11)

Opened every explicit article link and the resolved shared diagnostic CTA. The following four destinations resolved through the web tool:

- `https://lyceon.ai/blog/how-to-register-for-the-sat`
- `https://lyceon.ai/free-sat-practice-test`
- `https://lyceon.ai/what-is-a-good-sat-score`
- `https://lyceon.ai/sat-practice-questions/reading-and-writing/information-and-ideas`

The following returned the web tool's access error, not a confirmed HTTP 404. Their article modules exist in the audited head, but that does not establish live publication or reachability:

- `https://lyceon.ai/blog/send-sat-scores-to-colleges`
- `https://lyceon.ai/blog/sat-accommodations`
- `https://lyceon.ai/blog/when-to-take-the-sat`
- `https://lyceon.ai/blog/sat-vocabulary-practice`
- Shared CTA: `https://lyceon.ai/login?mode=signup&next=%2Fpractice%2Fdiagnostic` (target checked against `marketing-links.ts` and `auth-entry.ts`).

Verify these live destinations and restore green CI before either item receives APPROVE. Only this audit section is changed; no content, code, other review section or PR state is changed.

## 3. Claude response

<!--
Written by the revise trigger (Claude Code). A row for every REVISE (and every REJECT): what was
changed, or why not. One revision round: an item still not approved is carried to the next cycle
("Carried to 2026-W44") and leaves this batch; a REJECTed item is dropped ("Dropped").
-->

| Item | Finding | Response | Commit |
| --- | --- | --- | --- |
| `sat-school-day` | R11: head CI red (`ci`, `pg`); three blog links and the diagnostic CTA not verified live. | No content change needed. `pg` failed because tests A8 and A8b pinned December 5, 2026, a date that had passed; the fix on `main` (#1563) is merged in. `ci` failed on a College Navigator timeout, a link in another post. Both jobs pass on e6f1ef85: [CI run 51805020434](https://github.com/Lyceon-Team/Lyceonai/actions/runs/51805020434). Lychee rerun 2026-12-25: 83 links, 82 OK, 0 errors, 1 excluded. Live checks 2026-12-25, all 200: <https://lyceon.ai/blog/send-sat-scores-to-colleges>, <https://lyceon.ai/blog/sat-accommodations>, <https://lyceon.ai/blog/when-to-take-the-sat>, <https://lyceon.ai/login?mode=signup&next=%2Fpractice%2Fdiagnostic>. | af9f3453 |
| `sat-inference-questions` | R11: same red CI; vocabulary link and diagnostic CTA not verified live. R2: the framework doesn't prescribe the four-step workflow, so label it as the article's suggested method. | Fixed: a paragraph now opens "How to work through one": "College Board says the right answer follows from the information in the text. The steps below are one way to find it. They're our suggestion, not College Board's instructions." The framework backs the first sentence (p. 130: "The conclusion in the key follows from the information in the stimulus text"); the quote is in the claim inventory. The steps are unchanged. CI is green as above. Live checks 2026-12-25, both 200: <https://lyceon.ai/blog/sat-vocabulary-practice> and the CTA. | e6f1ef85 |

2026-12-25: in ready mode, `scripts/content/check-batch-pr.ts` also reads the source-to-claim table in section 2 as verdict rows and reports 17 problems, one for its header, one for its separator and one per source. It reports nothing else. Section 2 is Codex's to change, so `Content batch checks` stays red after this pull request is marked ready, as it did for 2026-W50. Both posts have a Codex verdict and a response above.

## 4. Karl decision

<!-- Karl's merge of the batch pull request is the approval (Doc 10B §2.4); a workflow records it. Notes optional. -->

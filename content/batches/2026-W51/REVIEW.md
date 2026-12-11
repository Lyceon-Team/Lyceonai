# Review record: 2026-W51

<!--
Doc 10B §8.7: one review record per cycle, written in this order. Karl reads this one file.
Copy to content/batches/<cycle>/REVIEW.md (cycle: 2026-W43 for a weekly batch, 2026-11-plan for a
monthly plan). Keep the four headings exactly as written; CI reads them
(scripts/content/check-batch-pr.ts). One table row per item: the post's slug in backticks, or
`plan` for a monthly plan.
-->

Cycle: 2026-W51
Batch PR: #1565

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
| `sat-accommodations` | SAT Accommodations: How to Request Them \| Lyceon | 2026-12-14 07:00 CT | sat accommodations | <https://accommodations.collegeboard.org/how-accommodations-work/for-each-test> <https://accommodations.collegeboard.org/how-accommodations-work/for-each-test/sat> <https://accommodations.collegeboard.org/how-accommodations-work/who-is-eligible> <https://accommodations.collegeboard.org/request-accommodations/dates-deadlines> <https://accommodations.collegeboard.org/support/advice-students-families> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-expect> | Passed internal audit. |
| `sat-vocabulary-practice` | SAT Vocabulary Practice: Words in Context \| Lyceon | 2026-12-16 07:00 CT | sat vocabulary practice | <https://doi.org/10.1037/0033-2909.132.3.354> <https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf> <https://satsuite.collegeboard.org/practice/student-question-bank> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing> | Passed internal audit. |
| `middle-50-sat-scores` | Middle 50% SAT Scores: Reading a College's Range \| Lyceon | 2026-12-18 07:00 CT | middle 50 sat scores | <https://bigfuture.collegeboard.org/plan-for-college/apply-to-college/other-types-college-faq> <https://nces.ed.gov/collegenavigator/> <https://nces.ed.gov/ipeds/use-the-data/download-survey-material/2025/admissions/package_14_102.pdf> <https://satsuite.collegeboard.org/help-center/which-scores-will-colleges-look-if-my-child-took-sat-more-once> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/scores/score-release-dates> | Passed internal audit. |

## 2. Codex audit

Source: Codex independent audit, 2026-12-10. PR #1565, head `0791130bb78b5d346294ff0246f1a468417f12af`, branch `claude/content-2026-W51`. The Codex section contained only the template. Claude's self-audit was not read. Scope: all three articles, RUBRIC R1–R12, approved December plan, claim inventory, cited sources, links, arithmetic and head-associated CI.

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `sat-accommodations` | REVISE | R11 is not satisfied: the head-associated CI workflow failed. No factual correction found in the accommodations guidance. The linked timing guide and shared diagnostic CTA could not be retrieved by this audit; verify their live resolution before approval. | CI and link evidence below; A1–A7 and worked timing/date checks. |
| `sat-vocabulary-practice` | REVISE | R11 is not satisfied: the head-associated CI workflow failed. Vocabulary format, domain share, original example and contextual-reading guidance check out. The DOI destination and shared diagnostic CTA could not be independently retrieved; the paper's identity and abstract were verified through PubMed and the publisher's indexed record. | CI and link evidence below; V1–V5. |
| `middle-50-sat-scores` | REVISE | R11 fails: College Navigator timed out in CI. R2 remains incomplete: the exact cited 2025–26 IPEDS PDF could not be retrieved, so its reporting population and detailed reporting instructions are not independently confirmed. Recheck that edition, including whether transfer-in students are included, before asserting first-time students alone. BigFuture's definitions and the worked score comparisons check out. Verify the superscore link and diagnostic CTA as well. | CI and link evidence below; M1–M5. These retrieval gaps are not evidence that the claims are false or that the URLs return 404. |

### Shared CI and link findings

The PR-head workflow lookup returned **CI: failure**, run [48335247226](https://github.com/Lyceon-Team/Lyceonai/actions/runs/48335247226), and **Content batch checks: success**, run [48335247312](https://github.com/Lyceon-Team/Lyceonai/actions/runs/48335247312). The Vercel commit status is success. A successful content workflow or deployment does not satisfy R11 while CI is red.

The failed [CI job](https://github.com/Lyceon-Team/Lyceonai/actions/runs/48335247226/job/148414625977), step “Content prose gates (Vale, lychee)”, records:
- Vale: “0 errors, 0 warnings and 0 suggestions in 25 files.”
- Lychee: “\[TIMEOUT\] https://nces.ed.gov/collegenavigator/ (at 16:1) | Request timed out”.
- Summary: 72 unique links, 70 OK, one excluded, one timeout; exit code 2. Subsequent tests, type checks and build steps in this job were skipped.

These runs are associated with the reviewed head SHA; the pull_request job itself checked out GitHub's synthetic merge commit, as its log states. This is not proof that every gate ran directly on the raw head tree. Have the required workflows finish green before approving; no code or content changes were made by this auditor.

Every explicit article link was opened or attempted on 2026-12-10. Retrieved successfully:
- [Free practice tests](https://lyceon.ai/free-sat-practice-test)
- [Practice question hub](https://lyceon.ai/sat-practice-questions)
- [Registration deadlines](https://lyceon.ai/blog/sat-registration-deadlines)
- [Craft and Structure practice](https://lyceon.ai/sat-practice-questions/reading-and-writing/craft-and-structure)
- [Grammar questions](https://lyceon.ai/blog/sat-grammar-questions)
- [Good-score guide](https://lyceon.ai/what-is-a-good-sat-score)
- [Retake guide](https://lyceon.ai/blog/should-you-retake-the-sat)

Retrieval remained unconfirmed for [timing guide](https://lyceon.ai/blog/how-long-is-the-sat), [superscore guide](https://lyceon.ai/blog/sat-superscore), and the shared [diagnostic CTA](https://lyceon.ai/login?mode=signup&next=%2Fpractice%2Fdiagnostic). Both blog targets exist in the reviewed source registry; their existence is not a live HTTP check. The CTA target was traced through ContentArticle, marketing-links and auth-entry. No account was created.

### Source fidelity and worked checks

**A1. Deadlines and review timing.** [College Board SSD deadlines](https://accommodations.collegeboard.org/request-accommodations/dates-deadlines): “SSD cannot review the request until all required documentation is received.” The page also supports seven-week review, another seven weeks for additional documentation/resubmission, all three spring Weekend deadline pairs, the School Day endpoint weeks, statewide exceptions and late-request advice. Independently checked: March 6 / January 15; May 1 / March 12; June 5 / April 16, 2027. January 15 to February 19 = 35 days = five weeks.

**A2. Family request process.** [College Board family advice](https://accommodations.collegeboard.org/support/advice-students-families): “Most students are approved for the same accommodations they receive at school.” This source supports separate SSD approval, freshman-year requests, school submission, paper alternative, documentation demonstrating disability and need, follow-up, temporary-injury advice, SSD-number registration/transfer and carrying the eligibility letter. Its FAQ limits SSD Online access to coordinators.

**A3. Test-center accommodations.** [Taking the SAT with accommodations](https://accommodations.collegeboard.org/how-accommodations-work/for-each-test/sat): “Break time does not count toward testing time—the clock stops.” Checked each listed accommodation, wired/nonrecording headphones, reading-versus-Math extended time, school-only accommodations and notifying the coordinator. Arithmetic: 2×60+14 = 134 testing minutes; 134×1.5 = 201 = 3 h 21; 134×2 = 268 = 4 h 28. Breaks are additional.

**A4. Existing approvals.** [For each test](https://accommodations.collegeboard.org/how-accommodations-work/for-each-test): “accommodations remain in effect until one year after high school graduation.” The same passage conditions this on SSD not being informed they are no longer needed. A3 confirms that different accommodations require another request.

**A5. IEP/504.** [Eligibility](https://accommodations.collegeboard.org/how-accommodations-work/who-is-eligible): “Even students with an IEP or 504 plan should still submit a request.” Supports the article and FAQ.

**A6. Test and registration dates.** [SAT dates](https://satsuite.collegeboard.org/sat/dates-deadlines): “March 6, 2027” / “February 19, 2027”. Confirms next Weekend test and registration deadline in all relevant articles.

**A7. Saturday schedule.** [What to expect](https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-expect): “Noon–12:15 p.m.: Time and one-half testing ends.” The page also gives double-time dismissal at 1–1:15 p.m. The linked timing article's FAQ contains these figures in the reviewed repository.

**V1. Framework.** [Assessment Framework v4](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf), printed pp. 57–58, 121, 132–133: “Approximately 28% of operational questions (13–15 questions)”; “most vocabulary acquisition occurs through repeated contextual exposure”. Checked the three Craft and Structure skills, both Words in Context tasks, tier-two focus, all named common/rare examples, specialized meanings and wide reading. The sample explanation connects the correct musical adjective to the later phrase describing musical quality. The post quotes the generic question instruction, not an official passage or answer set.

**V2. Passage length and subjects.** [Reading and Writing](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing): “range from 25 to 150 words.” Confirms four domains, a question per passage/pair, and literature, history/social studies, humanities and science.

**V3. Filters.** [Student Question Bank](https://satsuite.collegeboard.org/practice/student-question-bank): “filter the question bank by assessment, test (Reading and Writing or Math), domain, skill, and difficulty level”. Supports the proposed filter sequence.

**V4. Spacing.** The cited [DOI](https://doi.org/10.1037/0033-2909.132.3.354) could not be directly retrieved. The publisher's search record and [PubMed record](https://pubmed.ncbi.nlm.nih.gov/16719566/) identify the same 2006 paper and abstract: “839 assessments of distributed practice in 317 experiments”. The abstract studies spacing and retention; it supports the general spaced-practice rationale, not a uniquely optimal daily schedule. Exact DOI live resolution remains unconfirmed.

**V5. Original example.** Two of five sites = 40% of sites, limited replication. “Tentative” fits the stated uncertainty; conclusive contradicts it, while famous/decorative do not describe evidentiary strength. The four other examples use qualified, sound, novel and bear out correctly. They are labelled as the author's own examples and do not reproduce the framework's sample passages.

**M1. College-specific ranges.** [BigFuture FAQ](https://bigfuture.collegeboard.org/plan-for-college/apply-to-college/other-types-college-faq): “This range marks the middle 50% of admitted students.” Confirmed its 25th/75th thresholds for match, reach and safety. The post attributes those labels to BigFuture.

**M2. IPEDS verification gap.** [Cited 2025–26 PDF](https://nces.ed.gov/ipeds/use-the-data/download-survey-material/2025/admissions/package_14_102.pdf) repeatedly failed retrieval. The accessible [2024–25 instructions](https://nces.ed.gov/ipeds/use-the-data/download-survey-material/2024/admissions/package_14_102.pdf) say “Report the scores used in the admission decision” and define percentile reporting, superscore/average handling and the enrolled population. This older edition corroborates the general method but cannot substitute for independent review of the cited 2025–26 edition or establish that its population is unchanged. The claim inventory's quotations were not treated as independent source evidence.

**M3. College Navigator.** [College Navigator](https://nces.ed.gov/collegenavigator/) could not be freshly retrieved; indexed official text shows “Test Scores – 25th Percentile”. That does not independently verify the live institution tables, their median column or cohort year. CI independently recorded the timeout. Recheck a live institution's Admissions table and the reporting edition before treating these claims as fully verified.

**M4. Release and score policies.** [Score release dates](https://satsuite.collegeboard.org/scores/score-release-dates): “Dec. 5, 2026” / “Dec. 18, 2026”. [Which scores colleges use](https://satsuite.collegeboard.org/help-center/which-scores-will-colleges-look-if-my-child-took-sat-more-once): “check their score policy.” Confirms release hook and school-specific policy advice.

**M5. Worked comparisons.** 1250 ≤ 1300 ≤ 1400; 1220 < 1250; 1450 > 1400. The post explicitly labels this range as made up. Section quantiles cannot in general be added: consider four students with (RW, Math) scores (200,800), (400,600), (600,400), (800,200). Every total is 1000, although the marginal section distributions are identical and their lower quartiles sum to less than 1000. This is a mathematical check, not a quotation from IPEDS.

### Remaining rubric checks

R1: factual blocks and FAQs carry source references; practical instructions and original examples are identifiable as such. R4: no new Lyceon capability, numerical outcome or comparison claim in the article bodies. The shared CTA maps to approved H43, and the footer slogan to X1 in the claim inventory; the standard trademark notice is approved there. R5/R8/R9/R12: no proprietary mechanism, process disclosure, synthetic testimonial, prohibited AI mention or under-13 targeting found in the visible articles. Source-file implementation comments are not public article copy.

R6: compared the original vocabulary material with the framework; no official question passage or answer choices reproduced. R7: the accommodations article adds the request process beyond the timing/registration guides; vocabulary adds Words in Context detail beyond the Craft and Structure overview; middle-50 adds college-specific cohort interpretation beyond the national good-score page and superscore guide. No identical target keyword found in the post registry. R10: each article fits the approved December topic, audience, publish slot and relevant practice/score links. The middle-50 plan's Common Data Set route was replaced with federal data, a reasonable scope choice provided its sources are verified.

R9 trademark presence was traced through blog-post → PublicLayout → Footer, which renders: “SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.” R11 remains failed/unconfirmed as detailed above. No PR approval, merge, close, readiness change, CI rerun, content edit or other-file edit was performed.

## 3. Claude response

<!--
Written by the revise trigger (Claude Code). A row for every REVISE (and every REJECT): what was
changed, or why not. One revision round: an item still not approved is carried to the next cycle
("Carried to 2026-W44") and leaves this batch; a REJECTed item is dropped ("Dropped").
-->

| Item | Finding | Response | Commit |
| --- | --- | --- | --- |
| `sat-accommodations` | R11: head CI red (lychee timeout on College Navigator, run 48335247226); timing guide and diagnostic CTA not retrieved. | No content change needed. The timeout was on a link in `middle-50-sat-scores`, not this post. Rerun on 2026-12-11 after revision: Vale 0 errors in 25 files; lychee 72 links, 71 OK, 0 errors, 1 excluded. Live checks 2026-12-11: <https://lyceon.ai/blog/how-long-is-the-sat> 200; <https://lyceon.ai/login?mode=signup&next=%2Fpractice%2Fdiagnostic> 200. | a3d11edc |
| `sat-vocabulary-practice` | R11: head CI red; DOI and diagnostic CTA not retrieved. V4: the synthesis supports spaced practice in general, not a daily schedule. | Fixed: the spacing sentence now reads "Spread your practice out instead of saving it for one long session." It no longer claims a daily schedule. On the DOI: <https://doi.org/10.1037/0033-2909.132.3.354> returns 302 to doi.apa.org (checked 2026-12-11), and doi.apa.org returns 403 to non-browser clients. `lychee.toml` already excludes that host and records why. The paper is the one Codex matched at PubMed 16719566. CTA returned 200 on 2026-12-11. Lychee and Vale pass as above. | a3d11edc |
| `middle-50-sat-scores` | R11: College Navigator timed out in CI. R2: the cited 2025–26 IPEDS PDF was not retrieved; check whether transfer-in students are included before saying first-time students alone. Check the superscore link and CTA. | Fixed: retrieved the full 2025–26 PDF on 2026-12-11. Part D now reports "First-time students" and "Transfer-in students" in separate percentile tables ("Expanded Part D to collect test score information for transfer-in degree/certificate-seeking students…"). The sentence now reads "Its figures are for first-time students who enrolled … In the federal survey, colleges report transfer students' scores in a separate table." A live institution page (College Navigator id=139755, 2026-12-11) shows "Test Scores: Fall 2024 (enrolled first-time students)" with 25th/50th/75th rows for each SAT section. Quotes are added to the claim inventory. nces.ed.gov was intermittently returning a "High Load" page on 2026-12-11. Lychee reached College Navigator in this rerun and in CI run 48576264120. Superscore guide and CTA returned 200 on 2026-12-11. | a3d11edc |

## 4. Karl decision

<!-- Karl's merge of the batch pull request is the approval (Doc 10B §2.4); a workflow records it. Notes optional. -->

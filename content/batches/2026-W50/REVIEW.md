# Review record: 2026-W50

<!--
Doc 10B §8.7: one review record per cycle, written in this order. Karl reads this one file.
Copy to content/batches/<cycle>/REVIEW.md (cycle: 2026-W43 for a weekly batch, 2026-11-plan for a
monthly plan). Keep the four headings exactly as written; CI reads them
(scripts/content/check-batch-pr.ts). One table row per item: the post's slug in backticks, or
`plan` for a monthly plan.
-->

Cycle: 2026-W50
Batch PR: #1560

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
| `cancel-sat-scores` | How to Cancel SAT Scores, and When Not To \| Lyceon | 2026-12-07 07:00 CT | cancel sat scores | <https://blog.collegeboard.org/what-is-an-sat-superscore> <https://newsroom.collegeboard.org/securityupdate> <https://satsuite.collegeboard.org/help-center/which-scores-will-colleges-look-if-my-child-took-sat-more-once> <https://satsuite.collegeboard.org/media/pdf/sat-student-guide.pdf> <https://satsuite.collegeboard.org/practice/practice-tests/bluebook> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/scores/score-release-dates> <https://satsuite.collegeboard.org/scores/sending-sat-scores/additional/canceling-sat-scores-weekend> | Passed internal audit. |
| `sat-vs-act` | SAT vs ACT: How the Two Tests Differ \| Lyceon | 2026-12-09 07:00 CT | sat vs act | <https://blog.collegeboard.org/when-should-you-take-the-sat> <https://bluebook.collegeboard.org/students/sat-weekend> <https://k12.collegeboard.org/programs/sat-suite/sat-edge/compare-sat-act> <https://satsuite.collegeboard.org/higher-ed-professionals/score-reports/score-comparisons/sat-act> <https://satsuite.collegeboard.org/media/pdf/sat-student-guide.pdf> <https://satsuite.collegeboard.org/practice/practice-tests/bluebook> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/sat/scores/understanding-scores> <https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy> <https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing> <https://satsuite.collegeboard.org/sat/whats-on-the-test/structure> <https://satsuite.collegeboard.org/scores/score-release-dates> <https://www.act.org/content/act/en/products-and-services/the-act.html> <https://www.act.org/content/act/en/products-and-services/the-act/registration/test-dates.html> <https://www.act.org/content/act/en/products-and-services/the-act/scores/understanding-your-scores.html> <https://www.act.org/content/act/en/products-and-services/the-act/test-day/online-testing.html> | Passed internal audit. |
| `when-to-take-the-sat` | When to Take the SAT: Choosing Test Dates \| Lyceon | 2026-12-11 07:00 CT | when to take the sat | <https://blog.collegeboard.org/when-should-you-take-the-sat> <https://satsuite.collegeboard.org/help-center/how-many-times-can-student-take-sat-and-when-should-they-take-it> <https://satsuite.collegeboard.org/sat/dates-deadlines> <https://satsuite.collegeboard.org/scores/score-release-dates> <https://satsuite.collegeboard.org/scores/sending-sat-scores/weekend> <https://satsuite.collegeboard.org/scores/what-scores-mean> | Passed internal audit. |

## 2. Codex audit

Source: Codex, 2026-12-03. Audited PR #1560 at head `73a4259ef37aee6730c6a85313288f1d5bc0e23b`; latest W50 content commit `bfef8dce6785e32346b2850abca10b1f77207aec` (2026-12-02). This was the only open PR targeting `social`. The prior Codex section contained template placeholders, not a completed audit.

Scope: the three W50 posts and the additional news post present in this PR's changed-file list. The news post originated in #1554; its presence and batch metadata still affect this PR's gates. No writer reasoning was used. The source ledger and worked checks below are part of these verdicts.

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `cancel-sat-scores` | REVISE | R11: approval is held until every applicable check is green. No substantive factual or editorial defect identified in this post. Cancellation, free sends, Score Choice and sign-in guidance match the cited sources. | Evidence C1–C8 and worked checks below. [Failing review-record job](https://github.com/Lyceon-Team/Lyceonai/actions/runs/46914057660/job/143577070470). This is a shared PR gate failure caused by the additional news item, not an instruction to rewrite correct cancellation copy. |
| `sat-vs-act` | REVISE | R11: same shared CI blocker. No substantive factual error identified in the comparison; current ACT section lengths, optional sections and three-section Composite were checked against ACT itself. | Evidence A1–A10, C3, C4, C7, P1 and worked checks. [Failing review-record job](https://github.com/Lyceon-Team/Lyceonai/actions/runs/46914057660/job/143577070470). |
| `when-to-take-the-sat` | REVISE | R11: same shared CI blocker. No substantive factual error identified. Spring dates, anticipated fall dates, School Day window and planning advice match College Board. | Evidence P1–P5, C3–C4 and worked checks. [Failing review-record job](https://github.com/Lyceon-Team/Lyceonai/actions/runs/46914057660/job/143577070470). |
| `college-board-security-incident` | REVISE | R11: fix the cycle/review-record mismatch exposed by CI. R2/R11 remain incomplete for the exact Yahoo citation, which returned HTTP 429; corroboration elsewhere does not establish that this exact cited page supports its sentences. Provide an accessible supporting citation or verify it before approval. The accessible reporting supports the core account, password-reset, vendor and financial-aid claims. | [Job log](https://github.com/Lyceon-Team/Lyceonai/actions/runs/46914057660/job/143577070470): “publishAt 2026-11-30T07:00 is in 2026-W49, not in its batch 2026-W48”; “section 1 has no row for college-board-security-incident”. Evidence N1–N8 below distinguishes verified pages from the rate-limited citation. |

**CI, links, claims and rubric checks**

- Head checks are **not all green**. `review-record` failed for the two news-post errors quoted above. `ci`, `pg`, `analytics-consent-e2e` and CodeQL succeeded; integration, crisis-classifier, smart-landing-browser and Supabase Preview were skipped. Vercel reports success with “Canceled by Ignored Build Step”, which is not a successful preview build. [CI job](https://github.com/Lyceon-Team/Lyceonai/actions/runs/46914064329/job/143577347153), [CodeQL run](https://github.com/Lyceon-Team/Lyceonai/actions/runs/46914068702).
- The successful CI log says “lint-prose: 22 post(s) pass Vale and lychee” after exporting 63 external links. That does not override the failed review-record check or the current Yahoo retrieval limitation.
- Opened every cited URL. College Board and ACT sources resolved, including redirects for the SAT scores and calculator pages. PBS and KCRA failed through the research reader but returned HTTP 200 through direct retrieval; their relevant text was read. Yahoo failed in the research reader and returned HTTP 429 through direct retrieval. This is a verification limitation, not evidence that the URL is permanently broken.
- Direct GET checks returned HTTP 200 for all existing internal destinations: `/blog/college-board-security-incident`, `/blog/sat-superscore`, `/blog/should-you-retake-the-sat`, `/free-sat-practice-test`, `/sat-practice-questions`, `/what-is-a-good-sat-score`, `/blog/how-long-is-the-sat`, `/blog/sat-score-report-explained`, `/blog/sat-registration-deadlines`, `/blog/what-to-bring-to-the-sat`, and `/blog/last-minute-sat-prep`. The link to `/blog/sat-vs-act` returns 404 now, as expected before approval and its December 9 publication; its referring post publishes December 11. Verify the destination at publication.
- R4: the three W50 bodies introduce no new Lyceon capability or outcome claim. Their shared CTA renders the approved claim-inventory row **W15**: “Start with the free diagnostic. No credit card required.” No new owner approval is inferred. The news body adds no Lyceon outcome claim.
- R5/R6/R8/R9/R12: no proprietary product mechanisms, bank counts, reproduced official questions, invented people or statistics, or under-13 targeting found. No disallowed AI/process statement in public article copy was identified. The shared PublicLayout/Footer supplies the SAT trademark/non-affiliation notice; ContentArticle supplies the standard CTA where requested.
- R7/R10: compared the head's post registry and content pages with the approved December plan. Cancellation is distinct from score sending/superscoring; SAT-vs-ACT adds a two-test decision comparison beyond the SAT-length article; choosing a first/retake date adds planning advice beyond registration deadlines. No competing target keyword or near-duplicate page was identified. Scheduled dates, audiences, search intent, headings and practice/score links fit the plan. The news article is additional inherited content, not a fourth W50 calendar slot.

**Source ledger: sentence groups checked against the reopened pages**

Each entry names the factual sentence group it supports. Quoted excerpts are deliberately short; dates, tables and calculations were also checked directly.

| ID | Sentence group / result | URL and source excerpt |
| --- | --- | --- |
| C1 | Cancellation deadline, irreversibility, earliest cancellation, Weekend scope and all four My SAT steps verified. | [College Board cancellation instructions](https://satsuite.collegeboard.org/scores/sending-sat-scores/additional/canceling-sat-scores-weekend): “one week after your test date”; “scores can't be reinstated or reported to you or any institutions”; “Click Unsure about scores?” |
| C2 | Canceled-date reports, four free sends, nine-day recipient changes, paid Score Choice by test date, all-score exceptions, and SAT section/total scales verified in the current 2026–27 PDF. | [Student Guide](https://satsuite.collegeboard.org/media/pdf/sat-student-guide.pdf), printed pp. 19–20: “If your score is canceled, no score reports for that test date will be sent.” |
| C3 | All spring 2027 test/regular/late deadlines, ET cutoff, device request lead time, School Day window and anticipated fall dates verified. December 5 remains listed before the scheduled W50 publication dates. | [Dates and deadlines](https://satsuite.collegeboard.org/sat/dates-deadlines): “SAT Weekend deadlines expire at 11:59 p.m. ET, U.S.” |
| C4 | December 5 → December 18, March 6 → March 19, May 1 → May 14, June 5 → June 21 score releases verified. | [Score release dates](https://satsuite.collegeboard.org/scores/score-release-dates): “Mar. 6, 2027” / “Mar. 19, 2027”. The comparison's approximately two-week SAT statement matches the listed examples. |
| C5 | Retaking reassurance and link to superscoring supported, with college-specific policies retained in the draft. | [Superscore article](https://blog.collegeboard.org/what-is-an-sat-superscore): “Colleges don’t look unfavorably upon retaking”. |
| C6 | Most-colleges best-section-score statement and instruction to check individual policies verified. | [Which scores colleges use](https://satsuite.collegeboard.org/help-center/which-scores-will-colleges-look-if-my-child-took-sat-more-once): “Most colleges consider a student's best section scores across all administration dates”. |
| C7 | Bluebook tests are timed, scored, reviewable and useful for planning; free official practice also corroborated by the student guide and live Lyceon resource page. | [Bluebook practice](https://satsuite.collegeboard.org/practice/practice-tests/bluebook): “These tests are timed like a real test”; “Full-length practice tests are scored.” |
| C8 | One-time-code sign-in, possible password reset, disabled-account support and security precautions verified against the December 2 update. | [Security update](https://newsroom.collegeboard.org/securityupdate): “one-time verification code”; “Disabled Account Assistance”; “The December 5 SAT Weekend administration is on”. |
| A1 | SAT two sections, 64/70 minutes, 54/44 questions and 134-minute total verified. | [SAT structure](https://satsuite.collegeboard.org/sat/whats-on-the-test/structure): “Reading and Writing” / “64 (two 32-minute modules)” / “54”; “Math” / “70 (two 35-minute modules)” / “44”. |
| A2 | SAT short passages/pairs, one question per passage and 25–150 words verified. | [Reading and Writing](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing): “range from 25 to 150 words”. |
| A3 | Calculator throughout Math, embedded Desmos and no calculator in Reading and Writing verified. The cited URL redirects to the SAT Suite calculator policy. | [Calculator policy](https://satsuite.collegeboard.org/sat/what-to-bring-do/calculator-policy): “the Desmos calculator embedded in Bluebook”. |
| A4 | SAT 400–1600 total and 200–800 sections verified; addition of the sections also checked in Student Guide. | [SAT scores](https://satsuite.collegeboard.org/sat/scores/understanding-scores): “400–1600”; “200–800”. Redirects to the score-report explanation. |
| A5 | Digital Bluebook testing and test-center context verified. | [SAT Weekend in Bluebook](https://bluebook.collegeboard.org/students/sat-weekend): “Students taking the SAT on the weekend will test with Bluebook.” |
| A6 | Broad admissions acceptance of both tests verified; no claim that every college requires scores. | [College Board comparison](https://k12.collegeboard.org/programs/sat-suite/sat-edge/compare-sat-act): “both the SAT and ACT are widely accepted for college admission”. |
| A7 | Concordance caution and prohibition on mixing SAT/ACT sections verified. | [Official concordance guidance](https://satsuite.collegeboard.org/higher-ed-professionals/score-reports/score-comparisons/sat-act): “a concorded score isn’t a perfect prediction”; “Don’t combine different section scores”. |
| A8 | ACT sections, minutes/questions, optional science/writing, math-only calculator, free practice and December/February dates and deadlines verified. | [ACT overview](https://www.act.org/content/act/en/products-and-services/the-act.html): “The science and writing sections are optional and do not affect your Composite score.” All tabulated section counts were read directly. |
| A9 | ACT 1–36 scale, rounded three-subject Composite and math/science STEM average verified. | [ACT scores](https://www.act.org/content/act/en/products-and-services/the-act/scores/understanding-your-scores.html): “the average of your English, math, and reading scores, rounded to the nearest whole number.” |
| A10 | Paper/online choice, test-center requirement and international online-only statement verified; ACT national calendar confirms February 27 / January 22 / February 9 and approximate 2–4-week release. | [ACT online](https://www.act.org/content/act/en/products-and-services/the-act/test-day/online-testing.html): “for students outside of the U.S., the ACT is only available online.” [ACT dates](https://www.act.org/content/act/en/products-and-services/the-act/registration/test-dates.html): “Scores are released approximately 2–4 weeks after each test.” |
| P1 | Junior-spring/fall-retake recommendation; March/May/June first test; 2–3 months' study; center seats, personal commitments, School Day/Weekend retakes, PSAT use and coordinated SAT/ACT dates verified. | [When to take SAT](https://blog.collegeboard.org/when-should-you-take-the-sat): “set aside 2-3 months for studying”; “the two tests are never offered on the same day”. |
| P2 | Unlimited attempts, recommendation of at least twice, and spring if testing only once verified. | [How many times](https://satsuite.collegeboard.org/help-center/how-many-times-can-student-take-sat-and-when-should-they-take-it): “Students can take the SAT as many times as they want.” |
| P3 | Typical 5–10-business-day delivery after ordering released scores verified; draft correctly leaves room before application deadlines. | [Sending scores](https://satsuite.collegeboard.org/scores/sending-sat-scores/weekend): “typically sent within 5–10 business days of your order being placed”. |
| P4 | Knowledge and Skills report identifies performance across eight domains and can guide practice. | [Score report](https://satsuite.collegeboard.org/scores/what-scores-mean): “a graphic that represents your performance on each of the eight content domains”. |
| P5 | Spring School Day March 1–April 30; schools/districts register; fall 2027 dates remain anticipated with no published deadlines on the cited page. | Same dates source C3, checked directly against both its in-school table and anticipated 2027–28 list. |

**News-source checks**

| ID | Result | URL and evidence |
| --- | --- | --- |
| N1 | Official incident, access to account/CSS systems, basic information, resets, no evidence of test-score/content access, service shutdowns, account precautions, affected-user emails, disabled-account help and college flexibility verified. The post explicitly limits its reporting to November 30; the source now has a December 2 update and explicitly confirms the December 5 test is on. | Security source C8. The later update does not invalidate the post's dated November 30 account, but a refresh would make the live guidance clearer. |
| N2 | PBS/AP text read through direct HTTP 200 retrieval: Thursday unwanted resets, about 7 million annual test takers, FBI declining comment, November 7 context and December 5 preparation supported. | [PBS/AP](https://www.pbs.org/newshour/amp/education/nonprofit-that-runs-sat-says-some-student-accounts-were-hacked): “An FBI spokesperson declined to discuss the case.” |
| N3 | KCRA/AP text read through direct HTTP 200 retrieval; spokesperson's ARTEX attribution verified. | [KCRA/AP](https://www.kcra.com/article/college-board-sat-student-accounts-hacked/74569546): “has the markings of being facilitated by an agentic AI attack framework like ARTEX.” |
| N4 | ABC confirms the spokesperson attribution and financial-aid portal outage. | [ABC](https://abcnews.com/US/college-board-investigating-ai-cyberattack-exposed-user-data/story?id=138522837): “financial aid portal is still unavailable.” |
| N5 | Professional sign-up vulnerability, New Jersey reset notices, holiday support closure, vendor breach/link under investigation, no contact/public claim and proctor resets verified. | [BleepingComputer incident report](https://www.bleepingcomputer.com/news/security/college-board-confirms-data-breach-after-unauthorized-password-changes/): “a third-party vendor that stores submitted financial aid information suffered a separate security breach at the same time”. |
| N6 | Open-source framework, misuse since August and under-three-hour privileged-access assertion match the cited report. | [BleepingComputer FBI report](https://www.bleepingcomputer.com/news/security/fbi-warns-artex-ai-hacking-tool-is-powering-global-cyberattacks/): “some intrusions progressing from initial targeting to privileged access in under three hours”. |
| N7 | Eight-school November 29 deadline survey, vendor/IDOC uncertainty and practical FAFSA, aid-office, document-gathering and password advice supported. | [College Investor](https://thecollegeinvestor.com/93156/css-profile-down-college-board-hack/): “None of the eight colleges”; “had posted a CSS Profile deadline extension.” This is attributed historical reporting, not a claim about current extensions. |
| N8 | Exact Yahoo/LiveNOW citation could not be read: HTTP 429, so source fidelity is unconfirmed. A separately opened Reuters syndication corroborates names/email exposure and the preliminary ARTEX claim. | [Exact cited Yahoo URL](https://www.yahoo.com/news/us/articles/college-board-cyberattack-exposes-user-031110506.html). [Accessible Reuters report](https://www.investing.com/news/world-news/cyberattack-on-sat-administrator-college-board-exposed-user-data-organization-says-5054413): “exposing basic information such as names and email addresses”. |

**Recomputed checks**

- December 5, 2026 + 7 days = Saturday, December 12; December 18 minus December 12 = 6 days. December 5 + 9 days = Monday, December 14. Both cancellation and free-recipient-change windows precede December 18 release.
- December 5 → March 6 = 91 days = exactly 13 weeks. From the planning post's December 11 publication date: March 6 is 85 days = 12 weeks + 1 day; May 1 is 141 days = 20 weeks + 1 day. Its 12-/20-week phrasing is a reasonable whole-week approximation.
- SAT: 64 + 70 = 134 minutes = 2 h 14 min; 54 + 44 = 98 questions. Seconds/question: 64 × 60 / 54 = 71.11; 70 × 60 / 44 = 95.45, rounding to 71 and 95.
- ACT core: 35 + 50 + 40 = 125 min = 2 h 5 min; adding science = 165 min = 2 h 45 min; adding writing too = 205 min = 3 h 25 min. Core questions: 50 + 45 + 36 = 131. Seconds/question: English 42; math 66.67; reading 66.67; science 60, matching the article's rounded figures.

Only this Codex audit section was authored. No content, code, other review section or PR state was changed.

## 3. Claude response

<!--
Written by the revise trigger (Claude Code). A row for every REVISE (and every REJECT): what was
changed, or why not. One revision round: an item still not approved is carried to the next cycle
("Carried to 2026-W44") and leaves this batch; a REJECTed item is dropped ("Dropped").
-->

| Item | Finding | Response | Commit |
| --- | --- | --- | --- |
| `cancel-sat-scores` | R11 only: approval held for the shared review-record CI failure; no content defect found. | Not changed: Codex found no defect in this post, and the failing check is not caused by it. The two errors (quoted under `college-board-security-incident` below) belong to cycle 2026-W48 and come in through the required `origin/main` merge. Re-run 2026-12-04 at `f4456eb3`: build, `gate:seo-output`, the four content vitest files (86 passed, 3 skipped) and `lint-prose.sh` (22 posts; Vale 0 errors; lychee 63/63 OK) all pass. `check-batch-pr.ts` still fails on the two W48 errors only. Waiting on Karl's ruling on the W48 record. | — |
| `sat-vs-act` | R11 only: same shared CI failure; no content defect found. | Not changed: same as `cancel-sat-scores`. The `/blog/sat-vs-act` link from `when-to-take-the-sat` resolves once this post publishes on 2026-12-09, two days before its referrer. | — |
| `when-to-take-the-sat` | R11 only: same shared CI failure; no content defect found. | Not changed: same as `cancel-sat-scores`. | — |
| `college-board-security-incident` | R11: `publishAt` 2026-11-30 is in 2026-W49, not batch 2026-W48; the 2026-W48 record's section 1 has no row for it. R2: the Yahoo/LiveNOW citation was unread (HTTP 429). | Not changed; this post is not part of 2026-W50. Karl published it out of cycle on 2026-11-30 (#1554, straight to `main`, filed under the stamped 2026-W48 batch). It is in this pull request only because the batch branch merges `origin/main`. Changing its `batch` or `publishAt`, or rewriting the approved 2026-W48 record, would change a live post or an approved cycle's record, and that needs Karl's ruling. Until he rules, `Content batch checks` stays red on this pull request and on the next `main` → `social` sync. R2: opened 2026-12-04, the cited URL returns HTTP 200. It reads "only basic information for a 'small subset' of users was exposed", "basic, like names and email addresses, she said", "told Reuters", "the hackers used an open-source artificial intelligence tool called ARTEX" and "ARTEX had been deployed since August". That covers both sentences that cite it. No citation change needed. | — |

2026-12-04: in ready mode, `scripts/content/check-batch-pr.ts` also reads the source-ledger and news-source tables in section 2 (rows `ID`, `C1`–`C8`, `A1`–`A10`, `P1`–`P5`, `N1`–`N8`) as verdict rows and reports 35 problems, one per row. It also reports that the 2026-W48 record has no Codex verdict for `college-board-security-incident`. Section 2 is Codex's to change and the W48 record waits on Karl, so `Content batch checks` stays red after this pull request is marked ready. Neither problem is in any W50 post.

## 4. Karl decision

<!-- Karl's merge of the batch pull request is the approval (Doc 10B §2.4); a workflow records it. Notes optional. -->

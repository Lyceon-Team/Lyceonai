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

<!--
Written by Codex only (Doc 10B §8.7, "Codex audits, it doesn't edit"). One verdict per item:
APPROVE, REVISE or REJECT, each with reasons and evidence (a URL and the quoted text, a recomputed
figure, a CI run). Codex commits carry the trailer `Audit-By: Codex` and may change only this
section. If Codex posted its audit as a pull request comment instead, Claude copies it here
verbatim and the Source line names the comment's URL.
-->

Source: Codex scheduled task, YYYY-MM-DD

| Item | Verdict | Reasons | Evidence |
| --- | --- | --- | --- |
| `slug` | APPROVE | Why. | Source URL and quoted text. |

## 3. Claude response

<!--
Written by the revise trigger (Claude Code). A row for every REVISE (and every REJECT): what was
changed, or why not. One revision round: an item still not approved is carried to the next cycle
("Carried to 2026-W44") and leaves this batch; a REJECTed item is dropped ("Dropped").
-->

| Item | Finding | Response | Commit |
| --- | --- | --- | --- |
| `slug` | The finding. | Fixed: what changed. | abc1234 |

## 4. Karl decision

<!-- Karl's merge of the batch pull request is the approval (Doc 10B §2.4); a workflow records it. Notes optional. -->

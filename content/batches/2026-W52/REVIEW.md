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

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

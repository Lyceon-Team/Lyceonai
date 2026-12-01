/**
 * Which write-ups the chunk steps may run on: approved AND focused.
 *
 * @spec [Karl's ruling 2026-11-30 (PR 1): "approved focused segments only";
 *       scripts/rag/list-approved-writeups.ts] | @implemented [2026-12-01]
 *
 * plain English:
 *   A1 the 2026-11-04 review's "yes" with sub-skills qualifies; without sub-skills (overview,
 *      mixed, clusters-only) it does not; a blank does not.
 *   A2 a 2026-11-22 approval qualifies a write-up it names by video and summary, and records the
 *      production segment id.
 *   A3 an approval that matches two write-ups by video and summary stops the script: a guess
 *      would chunk a segment nobody approved.
 *   A4 a write-up without its line in the write-ups file never qualifies.
 */
import { describe, expect, it } from "vitest";
import {
  approvedFocused,
  type ApprovalRow,
  type ReviewRow,
} from "../../scripts/rag/list-approved-writeups";

const row = (o: Partial<ReviewRow>): ReviewRow => ({
  video_id: "abcdefghijk",
  start_s: 0,
  end_s: 60,
  approve: "",
  sub_skills: ["LE1.1"],
  summary: "s0",
  ...o,
});
const approval = (o: Partial<ApprovalRow>): ApprovalRow => ({
  level: "segment",
  video_id: "abcdefghijk",
  segment_id: "11111111-1111-4111-8111-111111111111",
  summary: "s1",
  recommendation: "approve",
  ...o,
});

describe("approved focused write-ups (2026-12-01)", () => {
  const review = [
    row({ start_s: 0, approve: "yes", summary: "s0" }),
    row({ start_s: 60, approve: "", summary: "s1" }),
    row({ start_s: 120, approve: "yes", sub_skills: [], summary: "s2" }),
    row({ start_s: 180, approve: "", summary: "s3" }),
  ];
  const keys = new Set([
    "abcdefghijk:0",
    "abcdefghijk:60",
    "abcdefghijk:120",
    "abcdefghijk:180",
  ]);

  it("A1 + A2 review yes with sub-skills, and the 2026-11-22 approvals", () => {
    const out = approvedFocused(review, keys, [approval({})]);
    expect(out.map((a) => [a.start_s, a.source, a.segment_id])).toEqual([
      [0, "review_2026-11-04", ""],
      [60, "approval_2026-11-22", "11111111-1111-4111-8111-111111111111"],
    ]);
  });

  it("A3 an ambiguous approval stops the script", () => {
    const twins = [...review, row({ start_s: 240, summary: "s1" })];
    expect(() =>
      approvedFocused(twins, new Set([...keys, "abcdefghijk:240"]), [
        approval({}),
      ]),
    ).toThrow(/matches 2 write-ups/);
  });

  it("A4 no write-up line, no chunk", () => {
    expect(
      approvedFocused(review, new Set(["abcdefghijk:180"]), [approval({})]),
    ).toEqual([]);
  });
});

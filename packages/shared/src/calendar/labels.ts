/**
 * The words a student sees for a block, in one place for every surface that shows them.
 *
 * @spec [Doc_05F §17.1 (row titles); owner ruling OQ-62 (b) (Karl, 2026-10-05): a sitting is a
 *        "full-length test" everywhere a student sees it; owner brief "Study Calendar Export"
 *        (2026-12-08)] | @implemented [2026-09-23; moved here 2026-12-08]
 *
 * plain English: these lived in the client's `features/calendar/lib/blocks.ts`. The calendar
 * subscription feed (server) names the same blocks, so the functions moved here and the client
 * re-exports them: one wording, never a second copy that drifts from the in-app title.
 */
import type { PlanBlock } from "./plan.js";

/** The human name of a section. Full words — the wire uses "M"/"RW", students do not. */
export function sectionName(section: "M" | "RW"): string {
  return section === "M" ? "Math" : "Reading & Writing";
}

/**
 * §17.1's row title: "Math · 15 questions", "Review · 7 items", and "Full-length test" for a
 * sitting — §17.1's example reads "Full-length practice test"; owner ruling OQ-62 (b) (Karl,
 * 2026-10-05) names a sitting "full-length test" everywhere a student sees it.
 *
 * It reads only these three fields, so the guardian block (which carries all three) needs no
 * cast to use it.
 */
export function titleOf(block: TitledBlock): string {
  if (block.block_type === "review") {
    return `Review · ${block.target_count} ${block.target_count === 1 ? "item" : "items"}`;
  }
  if (block.block_type === "full_length") return "Full-length test";
  return `${sectionName(block.section)} · ${block.target_count} ${block.target_count === 1 ? "question" : "questions"}`;
}

/**
 * The three fields `titleOf` reads, picked per arm of the block union so that narrowing on
 * `block_type` still narrows `section` (a practice block's section is never null).
 */
export type TitledBlock = PlanBlock extends infer B
  ? B extends PlanBlock
    ? Pick<B, "block_type" | "section" | "target_count">
    : never
  : never;

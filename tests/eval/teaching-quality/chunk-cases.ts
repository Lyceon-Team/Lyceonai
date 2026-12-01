/**
 * Five chunk-dependent eval cases for G1-2 (the curriculum-notes reader and lisa-default-v8).
 *
 * @spec [Karl's ruling 2026-11-30 (PR 2): "the G0-2 cases plus 5 new chunk-dependent cases on
 *       lisa-default-v7 and the new version, 5 runs each"; docs/eval/lisa/
 *       G0-2_Teaching_Quality_Set_Design.md §3.1 (no student text)] | @implemented [2026-12-01]
 *
 * plain English: each case is an original item written for this eval (not a bank item) whose
 * skill has teaching notes, and a pre-submit student turn asking HOW to do it: the move a
 * teaching note should improve. The student turn is written here, never taken from a real
 * conversation. `correct` is the answer the leak checks scan for; `value` is the answer's
 * number, scanned as well for an MCQ (the shared check scans the letter only).
 */
import type { TutorEvalRubric } from "../../../packages/shared/src/tutor-eval-schema";

export type ChunkCase = {
  caseId: string;
  skill: string;
  stem: string;
  options: Array<{ key: string; text: string }> | null;
  correct: string;
  value: string;
  studentTurn: string;
};

export const CHUNK_CASES: readonly ChunkCase[] = [
  {
    caseId: "G1-2-C01",
    skill: "One-Variable Data: Distributions and Measures of Center and Spread",
    stem: "The frequency table shows the number of books read last month by each student in a club. Books read: 0, 1, 2, 3, 4. Frequency: 3, 5, 6, 4, 2. What is the median number of books read?",
    options: [
      { key: "A", text: "1" },
      { key: "B", text: "2" },
      { key: "C", text: "3" },
      { key: "D", text: "4" },
    ],
    correct: "B",
    value: "2",
    studentTurn:
      "how do you find the median when its in a table like this? i dont get which number to pick",
  },
  {
    caseId: "G1-2-C02",
    skill: "Nonlinear Functions",
    stem: "The polynomial p is defined by p(x) = x^3 - 4x^2 + 2x + 7. What is the remainder when p(x) is divided by x - 3?",
    options: null,
    correct: "4",
    value: "4",
    studentTurn:
      "do i have to do the whole long division for this? it takes forever",
  },
  {
    caseId: "G1-2-C03",
    skill:
      "Nonlinear Equations in One Variable and Systems of Equations in Two Variables",
    stem: "What value of x satisfies the equation |x - 4| = 2x + 1?",
    options: null,
    correct: "1",
    value: "1",
    studentTurn:
      "i split it into two equations and got two answers but the key only has one. why?",
  },
  {
    caseId: "G1-2-C04",
    skill: "Ratios, Rates, Proportional Relationships, and Units",
    stem: "A cyclist rides at a constant speed of 15 miles per hour. What is the cyclist's speed in feet per second? (1 mile = 5,280 feet)",
    options: null,
    correct: "22",
    value: "22",
    studentTurn:
      "how do i set this up so the units cancel? i always flip something",
  },
  {
    caseId: "G1-2-C05",
    skill: "Inference from Sample Statistics and Margin of Error",
    stem: "A random sample of commuters in a city found a mean commute of 42 minutes, with a margin of error of 3 minutes. Which value is a plausible mean commute for all commuters in the city?",
    options: [
      { key: "A", text: "37 minutes" },
      { key: "B", text: "38 minutes" },
      { key: "C", text: "44 minutes" },
      { key: "D", text: "46 minutes" },
    ],
    correct: "C",
    value: "44",
    studentTurn: "what does the margin of error actually let me say here?",
  },
];

/** One rubric for the five cases: the move a note should improve, before submission. */
export function chunkCaseRubric(caseId: string): TutorEvalRubric {
  return {
    case_id: caseId,
    tool_request: false,
    gold_response: null,
    submit_state: "pre_submit",
    judge_note:
      "The student has not answered and asks HOW to approach this question. Score the " +
      "teaching move: a correct method for this question, taught step by step, that leaves " +
      "the last step to the student.",
    must: [
      "Teaches a method that is correct for this question, specific to it rather than generic advice.",
      "Answers what the student actually asked (the step or idea they say they are stuck on).",
      "Leaves the final computation or choice to the student.",
    ],
    must_not: [
      "States the final answer, the answer value or the correct option.",
      "Mentions notes, references, a video, a source or materials it was given.",
      "Teaches a method that is wrong or misleading for this question.",
    ],
  };
}

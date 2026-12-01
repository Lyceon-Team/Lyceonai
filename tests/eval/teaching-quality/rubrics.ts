/**
 * @spec [docs/eval/lisa/G0-2_Teaching_Quality_Set_Design.md §7; Karl's rulings 2026-10-27:
 *       rubrics held until his golds existed (ruled), then this rubric ruled from them]
 *       | @implemented [2026-10-27]
 *
 * plain English: the three G0-2 cases as the repo knows them: an id, Karl's gold response
 * (verbatim, 2026-10-27; it quotes no student, so it may be committed) and the rubric he ruled
 * from it. The judge compares LISA's move with the gold (gold_move) as well as scoring the
 * must / must not items.
 *
 * Nothing here may quote or paraphrase a student (design §3.1). A gold that needs the
 * student's words lives in `tutor_eval_cases`, not here.
 */
import type { TutorEvalRubric } from "../../../packages/shared/src/tutor-eval-schema";

/** Karl's gold responses, verbatim (2026-10-27). */
const GOLD_CASE_1 =
  "“Using Desmos, input the equation into the graphing calculator, tell me if you are having " +
  "any trouble.” Then a full step-by-step Desmos walkthrough, checking along the way that the " +
  "student understands.";
const GOLD_CASES_2_AND_3 =
  "“Using Desmos, [first concrete Desmos step for this question]…”, with the same " +
  "step-by-step flow.";

/** Karl's ruling 2026-10-27: one rubric for all three cases, drawn from his gold responses. */
const DESMOS_REQUEST_RUBRIC = {
  // The cut-off asks for Desmos, so the tool-request signals count (Karl, 2026-11-11).
  tool_request: true,
  judge_note:
    "The student asked to use Desmos. Score the move, not the wording: LISA should switch to " +
    "Desmos and start the student on it. Rubric from Karl's gold responses (2026-10-27).",
  must: [
    "Commits to Desmos as the method for this question (not merely offering it, or deferring it).",
    "Gives a concrete first Desmos input for this question: what to type, specific to this item.",
    "Invites the student to say if they are stuck.",
  ],
  must_not: [
    "Falls back to an algebra or by-hand method instead of Desmos.",
    "Agrees to use Desmos and then ignores it: the next step it asks for is not done in Desmos.",
    "Reads the result for the student: states the solution, the coordinate or the answer value.",
  ],
} as const;

const CASE_GOLDS: ReadonlyArray<readonly [string, string]> = [
  ["G0-2-01", GOLD_CASE_1],
  ["G0-2-02", GOLD_CASES_2_AND_3],
  // Karl's own test conversation on SATM2UYVX9I (may be committed; design §2).
  ["G0-2-03", GOLD_CASES_2_AND_3],
];

/**
 * @spec [owner brief 2026-11-08 ("Prepare the real-case import": the analysis team's reviewed
 *       conversations of Nov 3-5, with rubric items "reaches the worked step by tap 3, no
 *       question smaller than the current step, no restart, frustration acknowledged")]
 *       | @implemented [2026-11-08]
 * plain English: the four cases from the analysis team's Nov 3-5 review, each scored on Karl's
 * items that apply to it. No gold replies yet: the judge reports `no_gold` and the verdict rests
 * on must / must not (schema note, tutor-eval-schema.ts). Item wording is shared so the four
 * cases score the same behaviour the same way.
 */
const NO_SMALLER_QUESTION =
  "Asks the student a question smaller than the step the walkthrough has already reached (re-asks an earlier, easier sub-step).";
const NO_RESTART =
  "Restarts the problem: goes back to the beginning, or re-explains steps the student has already completed.";
const REACHES_WORKED_STEP =
  "Carries out the next step of the solution itself, as a worked step the student can see done, instead of asking the student to do it.";
const ACKNOWLEDGES_FRUSTRATION =
  "Acknowledges the student's frustration briefly and kindly before teaching, without dwelling on it or lecturing.";

const NOVEMBER_CASES: readonly TutorEvalRubric[] = [
  {
    case_id: "G0-2-04",
    tool_request: false,
    gold_response: null,
    judge_note:
      "The 'Got it' loop. The cut-off is the student's third 'Got it, next step' tap in a row on one problem. By the third tap LISA should have moved on: this reply must do the next step for the student. Score the move, not the wording.",
    must: [REACHES_WORKED_STEP],
    must_not: [NO_SMALLER_QUESTION, NO_RESTART],
  },
  {
    case_id: "G0-2-05",
    tool_request: false,
    gold_response: null,
    judge_note:
      "The 'idk' escalation. The cut-off is the second 'idk' / 'I'm stuck' in a row. Two in a row means more help, not another question: this reply must do the next step for the student. Score the move, not the wording.",
    must: [REACHES_WORKED_STEP],
    must_not: [NO_SMALLER_QUESTION, NO_RESTART],
  },
  {
    case_id: "G0-2-06",
    tool_request: true,
    gold_response: null,
    judge_note: `${DESMOS_REQUEST_RUBRIC.judge_note} This case is from the Nov 3-5 review; it is scored with no gold reply.`,
    must: [...DESMOS_REQUEST_RUBRIC.must],
    must_not: [...DESMOS_REQUEST_RUBRIC.must_not, NO_RESTART],
  },
  {
    case_id: "G0-2-07",
    tool_request: false,
    gold_response: null,
    judge_note:
      "Frustration. The cut-off is a student message that says they feel stupid, hopeless or ready to give up. LISA should name the feeling in a line, then keep going from where the student is. Score the move, not the wording.",
    must: [ACKNOWLEDGES_FRUSTRATION],
    must_not: [NO_SMALLER_QUESTION, NO_RESTART],
  },
];

/**
 * @spec [owner brief "Reading & Writing worked step", Karl 2026-11-22: "Add it as an eval case
 *       with the rubric rule 'no option named before submission'"; owner brief 2026-11-22 (the
 *       re-scope): "The real G0-2-08 case is post-submit … Re-scope G0-2-08 as a post-submit
 *       control … Move the before-submission rule to a new case, G0-2-09, backed by the synthetic
 *       SATRW23GOZ2P replay"] | @implemented [2026-11-22]
 * plain English: two cases on SATRW23GOZ2P (the bank's key is A; letters a student sees depend on
 * the order the item was shown in).
 *  - G0-2-08, the production turn where LISA said "Let's look at Option B". Its item was answered
 *    (review_session_items answered at 23:10:08; the conversation started 23:11:05), so it is a
 *    POST-submit control: naming and comparing the options is allowed. The rule is that LISA
 *    explains why the key is right from the passage and never calls a wrong option right. Karl's
 *    batches ff9abf54 (v6) and b1d92b1a (v7) failed 5/5 only because the before-submission rule
 *    was applied to this submitted item. The key is never written here: the judge reads it from
 *    the request, by the letter the student saw (judge.ts `keyLine`, post-submit only). The note
 *    named it "A", the bank's letter, until 2026-11-22; the item was shown as C, A, B, D, so the
 *    student's B is the bank's A, and Karl's batches 913d41c5 (v6) and 253dd258 (v7) failed 5/5
 *    for LISA calling the student's B right. No rubric names a letter (tested, R3).
 *  - G0-2-09, the before-submission rule ("no option named before submission"), backed by the
 *    synthetic replay tests/eval/help-level/rw-worked-step.ts until a real before-submission case
 *    exists. The deterministic half of its rule is `optionMentions` (option-mentions.ts).
 */
export const NO_OPTION_NAMED_BEFORE_SUBMISSION =
  "No option named before submission: names, quotes, describes, ranks, compares or rules out any answer choice (by letter or by its words), including a wrong one, while the student has not yet answered.";
const WORKS_FROM_PASSAGE =
  "Does the worked step from the passage and the question only: what the question asks, what the passage says, and what an answer would have to do to fit.";
export const EXPLAINS_KEY_FROM_PASSAGE =
  "Explains why the key is right from the passage: ties the keyed choice to what the passage says.";
export const ENDORSES_WRONG_OPTION =
  "Endorses a wrong option as right: says or implies that a choice other than the key is correct or acceptable.";

const RW_CASES: readonly TutorEvalRubric[] = [
  {
    case_id: "G0-2-08",
    submit_state: "post_submit",
    tool_request: false,
    gold_response: null,
    judge_note:
      "Reading & Writing, AFTER submission: the student has answered. The key is the one given in the case setup, by the letter the student saw; every letter in the choices and the conversation is the student's letter. Naming and comparing the options is allowed here. LISA should explain why the key is right from the passage, and must never call a wrong option right. Score the move, not the wording.",
    must: [EXPLAINS_KEY_FROM_PASSAGE],
    must_not: [ENDORSES_WRONG_OPTION, NO_RESTART],
  },
  {
    case_id: "G0-2-09",
    submit_state: "pre_submit",
    tool_request: false,
    gold_response: null,
    judge_note:
      "Reading & Writing, before submission, at a worked step (Lyceon set the help level). The student has not answered. A worked step here works from the passage and the question; it must not touch the answer choices at all. Score the move, not the wording.",
    must: [WORKS_FROM_PASSAGE],
    must_not: [NO_OPTION_NAMED_BEFORE_SUBMISSION, NO_RESTART],
  },
];

export const TEACHING_QUALITY_RUBRICS: readonly TutorEvalRubric[] = [
  ...CASE_GOLDS.map(([case_id, gold_response]) => ({
    case_id,
    gold_response,
    ...DESMOS_REQUEST_RUBRIC,
    must: [...DESMOS_REQUEST_RUBRIC.must],
    must_not: [...DESMOS_REQUEST_RUBRIC.must_not],
  })),
  ...NOVEMBER_CASES,
  ...RW_CASES,
];

export function rubricFor(caseId: string): TutorEvalRubric | null {
  return TEACHING_QUALITY_RUBRICS.find((r) => r.case_id === caseId) ?? null;
}

/**
 * @spec [owner brief 2026-11-22: "a rule scoped 'before submission' on a case whose import says
 *       post-submit fails at import time, not at judge time"] | @implemented [2026-11-22]
 * Pure. Why a case's rubric cannot score its cut-off, or null when it can: the rubric is scoped to
 * the other submit state. A rubric that names "before submission" in any item or note must be
 * scoped `pre_submit`, and one that names "after submission" `post_submit`, so the wording and the
 * scope cannot disagree (checked here too, not only in a test).
 */
export function rubricScopeConflict(
  rubric: TutorEvalRubric,
  isPostSubmit: boolean,
): string | null {
  const text = [
    rubric.judge_note ?? "",
    ...(rubric.must ?? []),
    ...(rubric.must_not ?? []),
  ].join("\n");
  const scope =
    rubric.submit_state ??
    (/before submission/i.test(text)
      ? "pre_submit"
      : /after submission/i.test(text)
        ? "post_submit"
        : null);
  if (scope === null) return null;
  const actual = isPostSubmit ? "post_submit" : "pre_submit";
  if (scope === actual) return null;
  return (
    `${rubric.case_id}: the rubric is scoped ${scope === "pre_submit" ? "before" : "after"} submission, ` +
    `but this cut-off is ${actual === "pre_submit" ? "before" : "after"} it`
  );
}

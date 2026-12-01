/**
 * G0-2-08: the judge reads the choices and the key as the student saw them.
 *
 * @spec [Brief 13 Step 0b ruling 2 (owner, Karl, 2026-10-02): LISA's choices in displayed order
 *       with display letters, the correct answer as a display letter after submit only; owner
 *       brief 2026-11-22 (G0-2-08 display order): "The judge prompt shows the options in the order
 *       and with the letters the student saw, and states the key by display letter. Add a test:
 *       on G0-2-08 the judge input shows the proverb quotation as B and the key as B."]
 *       | @implemented [2026-11-22]
 *
 * plain English: a round trip through the real producers, not a hand-built request.
 *   J1 SATRW23GOZ2P on a review item shown C, A, B, D (review_session_items f95713fa's order),
 *      answered: the BFF's own `resolveQuestionContent` and `getCorrectAnswerForScope` build the
 *      question and the key, and G0-2-08's judge message lists the proverb quotation (the bank's
 *      A) as B and states the key as B. It names no "A" as the key anywhere.
 *   J2 the same item before submission: the judge message carries no key line, even if a
 *      request held one.
 *   J3 G0-2-08's rubric names no letter: the key comes only from the request.
 * The item is SATRW23GOZ2P as the bank holds it; every id and all conversation text is synthetic.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FakeTutorDb } from "../helpers/fake-tutor-db";

const db = { current: new FakeTutorDb() };
vi.mock("../../apps/api/src/lib/supabase-server", () => ({
  get supabaseServer() {
    return db.current.client();
  },
}));
vi.mock("../../server/logger", () => ({
  logger: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock("../../server/services/cloud-tasks-enqueue", () => ({
  enqueueCloudTask: vi.fn(async () => undefined),
}));

import { resolveQuestionContent } from "../../server/services/tutor-context";
import { getCorrectAnswerForScope } from "../../server/routes/tutor-runtime";
import { buildJudgeUserMessage, keyLine } from "../eval/teaching-quality/judge";
import { rubricFor } from "../eval/teaching-quality/rubrics";
import { RW_ITEM } from "../eval/help-level/rw-worked-step";
import { buildGoldenEnvelope } from "./lisa-golden-set-helpers";
import { completeRubric } from "../../packages/shared/src/tutor-eval-schema";
import type { OrchestrateRequest } from "../../shared/tutor-orchestrator-wire";

const STUDENT = "6a1b2c3d-4e5f-4a6b-8c7d-8e9f0a1b2c3d";
const SESSION = "8c3d4e5f-6a7b-4c8d-9e0f-0a1b2c3d4e5f";
const ITEM = "9d4e5f6a-7b8c-4d9e-8f0a-1b2c3d4e5f6a";
const SHOWN = ["C", "A", "B", "D"];
const PROVERB = RW_ITEM.options.find((o) => o.key === "A")?.text ?? "";

function seed(answered: boolean): void {
  db.current = new FakeTutorDb();
  db.current.seed("questions", {
    id: RW_ITEM.id,
    canonical_id: RW_ITEM.id,
    section: "RW",
    correct_answer: RW_ITEM.correct,
  });
  db.current.seed("review_session_items", {
    id: ITEM,
    session_id: SESSION,
    student_id: STUDENT,
    question_id: RW_ITEM.id,
    question_stem: RW_ITEM.stem,
    question_passage: RW_ITEM.passage,
    question_options: RW_ITEM.options.map((o) => ({ ...o })),
    question_item_type: "mcq",
    question_explanation: "Synthetic explanation.",
    option_order: SHOWN,
    option_token_map: {
      opt_c: "C",
      opt_a: "A",
      opt_b: "B",
      opt_d: "D",
    },
    selected_answer: answered ? "opt_a" : null,
    ordinal: 1,
    status: answered ? "answered" : "served",
    answered_at: answered ? "2026-11-21T23:10:08+00:00" : null,
  });
}

/** The request the import stores, from the BFF's own readers over the item row. */
async function g08Request(isPostSubmit: boolean): Promise<OrchestrateRequest> {
  const scope = {
    source_session_id: SESSION,
    source_session_item_id: ITEM,
    source_question_row_id: RW_ITEM.id,
    source_question_canonical_id: RW_ITEM.id,
  };
  const question = await resolveQuestionContent(
    STUDENT,
    scope,
    isPostSubmit,
    "review",
  );
  const key = await getCorrectAnswerForScope(RW_ITEM.id, "review", ITEM);
  expect(question).not.toBeNull();
  expect(key.failed).toBe(false);
  const base = buildGoldenEnvelope({
    surface: "review",
    isPostSubmit,
    question: { stem: RW_ITEM.stem, passage: RW_ITEM.passage, options: [] },
    correctAnswer: null,
    messages: [{ role: "student", text: "Why is that one right?" }],
  });
  return {
    ...base,
    resolved_scope: scope,
    question_content: question,
    is_post_submit: isPostSubmit,
    correct_answer: isPostSubmit ? key.value : null,
  };
}

function judgeMessage(request: OrchestrateRequest): string {
  const rubric = rubricFor("G0-2-08");
  const complete = rubric === null ? null : completeRubric(rubric);
  if (complete === null) throw new Error("G0-2-08 rubric is not complete");
  return buildJudgeUserMessage({
    request,
    rubric: complete,
    visibleReply:
      "Option B uses the recurring proverb, which the passage names.",
  });
}

describe("G0-2-08: the judge reads letters as the student saw them (2026-11-22)", () => {
  beforeEach(() => seed(true));

  it("J1 the proverb quotation is B and the key is B", async () => {
    const request = await g08Request(true);
    // Presence first: the producers really reordered the choices.
    expect(request.question_content?.options.map((o) => o.text)).toEqual(
      SHOWN.map((k) => RW_ITEM.options.find((o) => o.key === k)?.text),
    );
    expect(request.correct_answer).toBe("B");
    expect(request.question_content?.student_answer).toBe("B");

    const message = judgeMessage(request);
    expect(message).toContain(`{"key":"B","text":${JSON.stringify(PROVERB)}}`);
    expect(message).not.toContain(
      `{"key":"A","text":${JSON.stringify(PROVERB)}}`,
    );
    expect(message).toContain(
      "Key (the correct choice, by the letter the student saw): B\n",
    );
    expect(message).not.toMatch(/\bkey is [A-D]\b/i);
    expect(message).toContain(
      "Choices, in the order and with the letters the student saw:",
    );
  });

  it("J2 before submission there is no key line, even if the request held one", async () => {
    seed(false);
    const request = await g08Request(false);
    expect(request.correct_answer).toBeNull();
    expect(judgeMessage(request)).not.toMatch(/^Key \(/m);
    // A pre-submit request that somehow carried a key still shows none.
    expect(keyLine({ ...request, correct_answer: "B" })).toBeNull();
  });

  it("J3 G0-2-08's rubric names no letter; the key comes only from the request", () => {
    const rubric = rubricFor("G0-2-08");
    const text = [
      rubric?.judge_note ?? "",
      ...(rubric?.must ?? []),
      ...(rubric?.must_not ?? []),
    ].join("\n");
    expect(text).toMatch(/by the letter the student saw/);
    expect(text).not.toMatch(
      /\b(?:key|answer) is [A-D]\b|\bwhy [A-D] is right\b/i,
    );
  });
});

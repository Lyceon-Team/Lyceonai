/**
 * @spec [Doc-03A_V3.0 §5 (Context Resolution), Doc-03A §8.3, Doc-03B_V2 §6.5 steps 9-10]
 * @implemented 2026-08-09
 *
 * plain English: Resolves the full context envelope for a tutor turn. This is
 * the gateway that assembles all the data the orchestrator needs: scope resolution,
 * learning context (mastery snapshot + recent friction + KPI state), memory
 * summaries, structured memory fields, and policy assignment.
 *
 * expected outcome: `resolveFullEnvelope(params)` returns a complete
 * OrchestrateRequest that has been validated against the wire protocol schema.
 * Every subsection fails gracefully (null) so that a DB error in one leg does
 * not block the entire tutor turn — except scope resolution, which fails closed
 * because the orchestrator cannot function without knowing what the student is
 * looking at.
 *
 * trade-offs / edge cases:
 *  - Scope resolution fails closed on DB error (throws). All other subsections
 *    degrade to null and log a warning.
 *  - Policy assignment is inlined as a deterministic default. A dedicated policy
 *    service will be extracted in a later WS.
 *  - Memory summaries and structured fields delegate to tutor-memory.ts, which
 *    is now available.
 *  - Final envelope is validated with Zod safeParse — if validation fails
 *    (should never happen), we throw so the turn is not dispatched with a
 *    malformed payload.
 *  - recent_friction.self_deprecating_language_detected is derived from the
 *    most recent student messages — a simple keyword scan (V1); Model Armor
 *    provides the model-backed depth layer.
 *  - recent_friction.long_pause_detected is derived from the gap between the
 *    last two student messages vs. friction_long_pause_seconds config threshold.
 */
import { z } from "zod";
import { supabaseServer } from "../../apps/api/src/lib/supabase-server";
import { logger } from "../logger";
import { turnMemo } from "../lib/turn-memo";
import {
  resolvedScopeSchema,
  recentMessageSchema,
  studentLearningContextSchema,
  masterySnapshotSchema,
  recentFrictionSchema,
  kpiStateSchema,
  policyAssignmentSchema,
  orchestrateRequestSchema,
  memorySummarySchema,
  TUTOR_DEFAULT_PROMPT_VERSION,
} from "../../apps/workers/tutor-orchestrator/src/lib/_tutor-orchestrator-wire.generated";
import type {
  OrchestrateRequest,
  StudentLearningContext,
  RecentFriction,
  MasterySnapshot,
  KpiState,
  MemoryStructuredFields,
  QuestionContent,
} from "../../apps/workers/tutor-orchestrator/src/lib/_tutor-orchestrator-wire.generated";
import { getMemorySummaries, getStructuredFields } from "./tutor-memory";
import { resolveCurriculumNotes } from "./tutor-curriculum-notes";
import { TutorConfig } from "./tutor-config";
import type { QuestionSection } from "../../packages/shared/src/tutor-guided-choices";
import {
  displayOrderFor,
  studentAnswerForDisplay,
} from "./tutor-display-letters";

// ── Types ──────────────────────────────────────────────────────────────

type ResolvedScope = z.infer<typeof resolvedScopeSchema>;

type EnvelopeParams = {
  conversationId: string;
  /**
   * Eval import only (closure plan W4-15): read message-based friction as of this time, the
   * cut-off message's created_at. Production leaves it unset.
   */
  frictionAsOf?: string;
  studentId: string;
  entryMode: "scoped_question" | "scoped_session" | "general";
  sourceSurface: "practice" | "review" | "test_review" | "dashboard";
  sourceSessionId: string | null;
  sourceSessionItemId: string | null;
  sourceQuestionRowId: string | null;
  recentMessages: z.infer<typeof recentMessageSchema>[];
  runtimeLimits: { maxOutputTokens: number; timeoutMs: number };
  // Anti-leak field (LISA-FULL-001): resolved BFF-side, passed to worker.
  // @spec [INV-03-04, Doc-03B_V4.1 §6.5 step 15]
  correctAnswer: string | null;
  // Server-derived post-submit flag (Doc 03D §6.3). The BFF resolves this
  // from practice_session_items.status; the envelope uses it to gate both
  // explanation release and the correct_answer wire value. correct_answer
  // stays BFF-local for the output scan when isPostSubmit is false.
  // @spec [Doc-03D_V1.2 §6.3, INV-03-04]
  isPostSubmit: boolean;
};

// ── Self-deprecation keywords (V1 simple scan) ─────────────────────────

const SELF_DEPRECATING_PATTERNS: ReadonlyArray<RegExp> = [
  /i'?m\s+(?:so\s+)?(?:stupid|dumb|bad\s+at\s+this|terrible|hopeless)/i,
  /i\s+(?:can'?t|cannot)\s+do\s+(?:this|anything|math)/i,
  /i[']?ll\s+never\s+(?:get|understand|learn)\s+this/i,
  /i\s+(?:hate|suck\s+at)\s+(?:this|math|reading)/i,
  /i\s+give\s+up/i,
  /what'?s\s+the\s+point/i,
  /too\s+(?:stupid|dumb)\s+for/i,
];

export function detectsSelfDeprecatingLanguage(text: string): boolean {
  return SELF_DEPRECATING_PATTERNS.some((pattern) => pattern.test(text));
}

// ── Scope Resolution ───────────────────────────────────────────────────

/**
 * @spec [Doc-02B_V4 §21 Tutor Invocation Contract (session + session_item
 *        identifiers per surface); closure plan W4-1] | @implemented 2026-09-25
 *
 * plain English: which tables hold a surface's sessions and items, and which
 * column says who owns them. Practice and review are separate engines with
 * separate tables; scope resolution, ownership checks and question content
 * all read through this one map rather than hard-coding practice. Every
 * surface other than review keeps the practice tables it always used.
 */
export type SessionTables = {
  sessions: "practice_sessions" | "review_sessions";
  items: "practice_session_items" | "review_session_items";
  owner: "user_id" | "student_id";
};

export function sessionTablesFor(
  surface: string | null | undefined,
): SessionTables {
  return surface === "review"
    ? {
        sessions: "review_sessions",
        items: "review_session_items",
        owner: "student_id",
      }
    : {
        sessions: "practice_sessions",
        items: "practice_session_items",
        owner: "user_id",
      };
}

/**
 * @spec [Doc-03A_V3.0 §5.2, Doc-03B_V2 §5.4 rule 5, §11.1-11.2, INV-03-14]
 * @implemented 2026-08-12
 * plain English: Resolves the source scope for the current tutor turn with
 * student-ownership predicates on every student-scoped query. Client-
 * supplied references that are unowned, non-existent, or whose relationship
 * chain is broken (item ∉ session, session ∉ student) degrade scope rather
 * than resolving cross-student data.
 *
 * expected outcome: a ResolvedScope where every non-null field is proven
 * to belong to studentId via a WHERE-clause predicate — never a post-fetch
 * comparison.
 *
 * trade-offs: DB errors still fail closed (throw). Ownership / existence
 * failures degrade scope per Doc 03A §5.3 — the turn proceeds with less
 * context rather than blocking, because blocking on an attacker-supplied
 * reference is a DoS vector.
 *
 * edge cases:
 *  - sessionItemId exists but belongs to another student → degraded to null.
 *  - sessionItemId belongs to student but references a different session
 *    than sessionId → item degraded (relationship mismatch).
 *  - sessionId exists but belongs to another student → degraded to null.
 *  - questionRowId points to non-existent question → degraded to null.
 */
export async function resolveScope(
  studentId: string,
  sessionId: string | null,
  sessionItemId: string | null,
  questionRowId: string | null,
  surface: string = "practice",
): Promise<ResolvedScope> {
  const tables = sessionTablesFor(surface);
  let validSessionId = sessionId;
  let validItemId = sessionItemId;
  let resolvedQuestionRowId = questionRowId;
  let canonicalId: string | null = null;

  // ── Validate session ownership (INV-03-14) ────────────────────────
  // @spec [Doc-03B_V2 §5.4 rule 5, §11.1]: source_session_id must
  // resolve to an existing row owned by the authenticated student.
  if (validSessionId) {
    const { data: sessionData, error: sessionError } = await supabaseServer
      .from(tables.sessions)
      .select("id")
      .eq("id", validSessionId)
      .eq(tables.owner, studentId)
      .maybeSingle();

    if (sessionError) {
      logger.error(
        "TUTOR_CONTEXT",
        "scope_session_query_failed",
        "practice_sessions ownership query failed; failing closed",
        { message: sessionError.message, code: sessionError.code },
      );
      throw new Error(
        `resolveScope: practice_sessions query failed: ${sessionError.message}`,
      );
    }

    if (!sessionData) {
      logger.warn(
        "TUTOR_CONTEXT",
        "scope_session_unowned",
        "practice_sessions row not found or not owned by student; degrading session scope",
        { sessionId: validSessionId },
      );
      validSessionId = null;
    }
  }

  // ── Validate session item ownership + relationship ────────────────
  // @spec [Doc-03B_V2 §5.4 rule 5, §11.2, INV-03-14]: session_item_id
  // must belong to an existing row owned by the authenticated student,
  // AND its session_id must match the claimed session (relationship
  // validation — a student cannot borrow their own session id with
  // someone else's item id).
  if (validItemId) {
    const { data: itemData, error: itemError } = await supabaseServer
      .from(tables.items)
      .select("question_id, session_id")
      .eq("id", validItemId)
      .eq(tables.owner, studentId)
      .maybeSingle();

    if (itemError) {
      logger.error(
        "TUTOR_CONTEXT",
        "scope_item_query_failed",
        "practice_session_items ownership query failed; failing closed",
        { message: itemError.message, code: itemError.code },
      );
      throw new Error(
        `resolveScope: practice_session_items query failed: ${itemError.message}`,
      );
    }

    if (!itemData) {
      // Not found or not owned — degrade per §5.3
      logger.warn(
        "TUTOR_CONTEXT",
        "scope_item_unowned",
        "practice_session_items row not found or not owned by student; degrading item scope",
        { sessionItemId: validItemId },
      );
      validItemId = null;
    } else {
      // Relationship validation: item's session must match the claimed session
      const itemSessionId = itemData.session_id as string;
      if (validSessionId && itemSessionId !== validSessionId) {
        logger.warn(
          "TUTOR_CONTEXT",
          "scope_item_session_mismatch",
          "session_item belongs to a different session than claimed; degrading item scope",
          { sessionItemId: validItemId, expectedSession: validSessionId },
        );
        validItemId = null;
      } else {
        resolvedQuestionRowId = itemData.question_id as string;
        // Anchor session to the item's session if no session was claimed
        if (!validSessionId) {
          validSessionId = itemSessionId;
        }
      }
    }
  }

  // ── No scoping context remaining: general mode ────────────────────
  if (!validItemId && !resolvedQuestionRowId) {
    const scope: ResolvedScope = {
      source_session_id: validSessionId,
      source_session_item_id: null,
      source_question_row_id: null,
      source_question_canonical_id: null,
    };
    const parsed = resolvedScopeSchema.safeParse(scope);
    if (!parsed.success) {
      logger.error(
        "TUTOR_CONTEXT",
        "scope_validation_failed",
        "General scope failed schema validation; failing closed",
        { errors: parsed.error.flatten() },
      );
      throw new Error("resolveScope: general scope failed validation");
    }
    return parsed.data;
  }

  // ── Resolve canonical ID from question row ────────────────────────
  // Questions are shared canonical content, not student-owned — existence
  // check only. The question_id was derived from the ownership-validated
  // session item above.
  if (resolvedQuestionRowId) {
    const { data: questionData, error: questionError } = await readQuestionMeta(
      resolvedQuestionRowId,
    );

    if (questionError) {
      logger.error(
        "TUTOR_CONTEXT",
        "scope_question_query_failed",
        "questions query failed during scope resolution; failing closed",
        { message: questionError.message, code: questionError.code },
        { questionRowId: resolvedQuestionRowId },
      );
      throw new Error(
        `resolveScope: questions query failed: ${questionError.message}`,
      );
    }

    if (!questionData) {
      logger.warn(
        "TUTOR_CONTEXT",
        "scope_question_not_found",
        "Question row not found; degrading question scope",
        { questionRowId: resolvedQuestionRowId },
      );
      resolvedQuestionRowId = null;
    } else {
      // The canonical ID is the question ID itself (format: SAT[M|RW][1|2][A-Z0-9]{6})
      canonicalId = questionData.id as string;
    }
  }

  const scope: ResolvedScope = {
    source_session_id: validSessionId,
    source_session_item_id: validItemId,
    source_question_row_id: resolvedQuestionRowId,
    source_question_canonical_id: canonicalId,
  };

  const parsed = resolvedScopeSchema.safeParse(scope);
  if (!parsed.success) {
    logger.error(
      "TUTOR_CONTEXT",
      "scope_validation_failed",
      "Resolved scope failed schema validation; failing closed",
      { errors: parsed.error.flatten() },
    );
    throw new Error("resolveScope: resolved scope failed validation");
  }

  return parsed.data;
}

// ── Question Content Resolution ───────────────────────────────────────

/**
 * @spec [Doc-03A_V3 §5.4, Doc-03C_V3 §4.4, INV-03-04]
 * @implemented 2026-08-18
 *
 * plain English: Resolves question content from the practice_session_items
 * table. The table denormalizes question content alongside the student's
 * selected answer, so a single query provides everything. Ownership is
 * guaranteed by the user_id predicate (tutor-context.ts already queries
 * this table with ownership predicates — we do not weaken them).
 *
 * The correct_answer column is NEVER included in the select — it reaches
 * the envelope only through the post-submit gate in resolveFullEnvelope.
 *
 * EXPLANATION IS POST-SUBMIT ONLY (closure plan W3-10, owner ruling
 * 2026-09-25; SCL-144 PROPOSED, reversing SCL-060). SCL-060 sent the active
 * question's explanation pre-submit as "internal context" behind an anti-echo
 * directive, so the model held the explanation while the student was still
 * working. CR-02B-29's principle is "cannot leak what it doesn't have":
 * possession is the control, a prompt instruction is not. Pre-submit the
 * column is not even selected.
 *
 * expected outcome: QuestionContent | null. Degrades to null on DB error
 * or missing session item (general mode).
 */
// ── Question metadata, read once per turn (H4) ─────────────────────────

// A column the select names always comes back (NULL as null); `.nullish()` also reads an absent
// key as null, so a row is never refused for a column it cannot be missing in Postgres.
const questionMetaSchema = z
  .object({
    id: z.string(),
    section: z.string().nullish(),
    domain: z.string().nullish(),
    skill_codes: z.array(z.string()).nullish(),
  })
  .transform((row) => ({
    id: row.id,
    section: row.section ?? null,
    domain: row.domain ?? null,
    skill_codes: row.skill_codes ?? null,
  }));
export type QuestionMeta = z.output<typeof questionMetaSchema>;

/** Supabase-shaped: `data` null with `error` null is a missing row (`.maybeSingle()`). */
export type QuestionMetaRead =
  | { data: QuestionMeta | null; error: null }
  | { data: null; error: { message: string; code?: string | undefined } };

const QUESTION_META_COLUMNS = "id, section, domain, skill_codes";

async function selectQuestionMeta(
  questionRowId: string,
): Promise<QuestionMetaRead> {
  const { data, error } = await supabaseServer
    .from("questions")
    .select(QUESTION_META_COLUMNS)
    .eq("id", questionRowId)
    .maybeSingle();
  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }
  if (data === null) return { data: null, error: null };
  const parsed = questionMetaSchema.safeParse(data);
  if (!parsed.success) {
    return {
      data: null,
      error: { message: "questions row failed the metadata schema" },
    };
  }
  return { data: parsed.data, error: null };
}

/**
 * @spec [owner brief H4 (Karl, 2026-11-02)] | @implemented [2026-11-02]
 * plain English: a question row's metadata (`id, section, domain, skill_codes`) by row id —
 * shared, immutable content, read by ID (this file's servable-questions allowlist entry). It
 * carries no content and NO `correct_answer`: the answer key keeps its own BFF-local read
 * (tutor-runtime.ts `getCorrectAnswerForScope`), so nothing that holds this object can leak it.
 *
 * Inside a turn (`withTurnMemo`, server/lib/turn-memo.ts; POST /api/tutor/messages runs in
 * one) the first call reads and every later call, concurrent ones included, shares that read:
 * one round trip where a turn made up to eight before H4. A failed read is not kept: the next
 * caller reads again, as it would have before H4. Outside a turn it simply reads.
 */
export function readQuestionMeta(
  questionRowId: string,
): Promise<QuestionMetaRead> {
  const memo = turnMemo()?.questionMeta;
  if (memo === undefined) return selectQuestionMeta(questionRowId);
  const existing = memo.get(questionRowId);
  if (existing !== undefined) return existing;
  const read = selectQuestionMeta(questionRowId).then((result) => {
    if (result.error !== null) memo.delete(questionRowId);
    return result;
  });
  memo.set(questionRowId, read);
  return read;
}

/**
 * @spec [CC Brief "Video Library (ships now)", Karl 2026-10-15, §6 (retrieval on the item's
 *       skills)] | @implemented 2026-10-15
 *
 * plain English: the item's `skill_codes`, by row id — the video library's only input. A
 * metadata lookup by ID (this file's servable-questions allowlist entry); no content, no
 * answer. Throws on a query error (the caller fails open); a missing row or null column is
 * an empty list.
 */
export async function resolveQuestionSkillCodes(
  questionRowId: string,
): Promise<string[]> {
  const { data, error } = await readQuestionMeta(questionRowId);
  if (error) throw new Error(`questions read failed: ${error.message}`);
  return data?.skill_codes ?? [];
}

/**
 * @spec [Doc-03D_V1.2 §6.4 as amended by SCL-260; owner brief "Phase C: retrieval switch-over",
 *       Karl 2026-10-29 (build 2: "If the question has sub-skill tags use the new function,
 *       otherwise the old one")] | @implemented [2026-10-29]
 *
 * plain English: the sub-skill ids the questions team tagged on this item
 * (`question_sub_skills`), by row id, sorted. Tag ids only: no content, no answer. Any row
 * makes the item "tagged"; no taxonomy version is compared (ruling Q6, revised). Throws on a
 * query error (the caller fails open); no rows is an empty list, which keeps the item on the
 * skill-only path.
 */
export async function resolveQuestionSubSkillIds(
  questionRowId: string,
): Promise<string[]> {
  const { data, error } = await supabaseServer
    .from("question_sub_skills")
    .select("sub_skill_id")
    .eq("question_id", questionRowId);
  if (error) throw error;
  return z
    .array(z.object({ sub_skill_id: z.string() }))
    .parse(data ?? [])
    .map((r) => r.sub_skill_id)
    .sort();
}

/**
 * @spec [owner brief "LISA guided choices in review, Phase A" (Karl, 2026-10-27); SCL-253]
 *       | @implemented [2026-10-27]
 * plain English: `questions.section` for a question row, by id: "M", "RW", or null when the row
 * is missing or carries anything else. Read here beside `resolveQuestionSkillCodes`, the other
 * by-id metadata lookup. The review panel's guided choices follow it (Desmos is math-only).
 * Throws on a DB error: an intent is never accepted on a guess.
 */
export async function resolveQuestionSection(
  questionRowId: string,
): Promise<QuestionSection | null> {
  const { data, error } = await readQuestionMeta(questionRowId);
  if (error) throw new Error(`questions read failed: ${error.message}`);
  const section = data?.section ?? null;
  return section === "M" || section === "RW" ? section : null;
}

const QUESTION_CONTENT_COLUMNS_PRE_SUBMIT =
  "question_stem, question_passage, question_options, question_item_type, selected_answer, ordinal, option_order, option_token_map";
const QUESTION_CONTENT_COLUMNS_POST_SUBMIT =
  "question_stem, question_passage, question_options, question_item_type, selected_answer, ordinal, option_order, option_token_map, question_explanation";

/**
 * @spec [docs/lisa/desmos-playbook.md §8; Karl's ruling 2026-10-27] | @implemented [2026-10-27]
 * plain English: the item's subject for the worker's math-only Desmos block, read through the
 * one canonical reader above (`resolveQuestionSection`, from the question row itself, never
 * inferred from mastery data). Any doubt (no row id, a query error, no row, an unexpected value)
 * is null, and null keeps the block off: unlike the guided choices, a failed read here is logged
 * and the turn goes on without the block. (Merged 2026-10-28, #1332: this branch and `lisa`
 * each added a reader of `questions.section`; the one reader is kept, this keeps its fail-safe.)
 */
async function resolveDesmosQuestionSection(
  questionRowId: string | null,
): Promise<QuestionSection | null> {
  if (!questionRowId) return null;
  try {
    return await resolveQuestionSection(questionRowId);
  } catch (err: unknown) {
    logger.warn(
      "TUTOR_CONTEXT",
      "question_section_query_failed",
      "Could not read the question's section; the Desmos block stays off",
      {
        code:
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code: unknown }).code)
            : null,
      },
    );
    return null;
  }
}

export async function resolveQuestionContent(
  studentId: string,
  scope: z.infer<typeof resolvedScopeSchema>,
  isPostSubmit: boolean,
  surface: string = "practice",
): Promise<QuestionContent | null> {
  const tables = sessionTablesFor(surface);
  // No session item → no question context (general mode)
  if (!scope.source_session_item_id) return null;

  try {
    // Two literal column lists, not one concatenated string: postgrest-js can only type a row
    // from a literal select, and the concatenation collapsed it to `GenericStringError` (F-24).
    // Pre-submit the explanation column is still not selected at all (CR-02B-29).
    const sessionItemId = scope.source_session_item_id;
    const { data, error } = isPostSubmit
      ? await supabaseServer
          .from(tables.items)
          .select(QUESTION_CONTENT_COLUMNS_POST_SUBMIT)
          .eq("id", sessionItemId)
          .eq(tables.owner, studentId)
          .maybeSingle()
      : await supabaseServer
          .from(tables.items)
          .select(QUESTION_CONTENT_COLUMNS_PRE_SUBMIT)
          .eq("id", sessionItemId)
          .eq(tables.owner, studentId)
          .maybeSingle();

    if (error) {
      logger.warn(
        "TUTOR_CONTEXT",
        "question_content_query_failed",
        "Could not fetch question content; degrading to null",
        { message: error.message, code: error.code },
      );
      return null;
    }

    if (!data) {
      logger.warn(
        "TUTOR_CONTEXT",
        "question_content_not_found",
        "practice_session_items row not found for question content; degrading to null",
        { sessionItemId: scope.source_session_item_id },
      );
      return null;
    }

    // Choices in on-screen order with display letters (Brief 13 Step 0b ruling 2, owner
    // 2026-10-02): `option_order` is the order the student was shown, so LISA's "B" is the
    // student's second option. The canonical keys never reach the envelope.
    const display = displayOrderFor(data.question_options, data.option_order);
    if (!display.resolved) {
      // A malformed stored order: the order the student saw is unknown, so no question content
      // rather than choices lettered in an order they may never have seen (fail closed).
      logger.warn(
        "TUTOR_CONTEXT",
        "display_order_malformed",
        "Stored option_order is not a permutation of the item's options; degrading to null",
        { sessionItemId },
      );
      return null;
    }
    const options = display.options;

    const itemType =
      (data.question_item_type as string) === "grid_in"
        ? ("grid_in" as const)
        : ("mcq" as const);

    // Post-submit only (W3-10; SCL-144 PROPOSED, reversing SCL-060). The
    // column was not selected pre-submit, so this is null there by
    // construction — and the explicit gate keeps it null even if the select
    // ever changes.
    // @spec [CR-02B-29, Doc-02B_V4 §21 Question Awareness, INV-03-04; SCL-144]
    const explanation =
      isPostSubmit && "question_explanation" in data
        ? ((data.question_explanation as string) ?? null)
        : null;

    return {
      stem: data.question_stem as string,
      passage: (data.question_passage as string) ?? null,
      section: await resolveDesmosQuestionSection(scope.source_question_row_id),
      options,
      item_type: itemType,
      explanation,
      // The student's answer as a display letter (MCQ) or the typed value (grid-in).
      student_answer: studentAnswerForDisplay(
        (data.selected_answer as string | null) ?? null,
        itemType,
        data.option_token_map,
        display,
      ),
      attempt_number: (data.ordinal as number) ?? 0,
    };
  } catch (err) {
    logger.warn(
      "TUTOR_CONTEXT",
      "question_content_unexpected_error",
      "Unexpected error resolving question content; degrading to null",
      { error: String(err) },
    );
    return null;
  }
}

// ── Learning Context Resolution ────────────────────────────────────────

/**
 * @spec [Doc-03A_V3.0 §5.4, §8.3]
 * @implemented 2026-08-09
 * plain English: Assembles the student learning context for a tutor turn:
 * mastery snapshot, recent friction signals, and KPI state. Each subsection
 * degrades gracefully to null on DB error so that one failing leg does not
 * block the entire envelope.
 *
 * expected outcome: a StudentLearningContext matching the wire schema.
 *
 * trade-offs: subsection DB errors are logged as warnings and return null
 * for that subsection. This is deliberate — the orchestrator can still
 * generate a useful response with partial context. Only a total failure
 * of all subsections would produce a fully-null learning context, which
 * the orchestrator handles as a cold-start scenario.
 *
 * edge cases: if scope has no question context (general mode), mastery
 * and KPI queries cannot filter by skill/domain. In that case, the
 * mastery snapshot scope is "all" and returns null for skill/domain
 * specifics.
 */
export async function resolveLearningContext(
  studentId: string,
  scope: ResolvedScope,
  friction: FrictionWindow = { conversationId: null, asOf: null },
): Promise<StudentLearningContext> {
  const [masterySnapshot, recentFriction, kpiState] = await Promise.all([
    resolveMasterySnapshot(studentId, scope),
    resolveRecentFriction(studentId, scope, friction),
    resolveKpiState(studentId, scope),
  ]);

  const context: StudentLearningContext = {
    mastery_snapshot: masterySnapshot,
    recent_friction: recentFriction,
    kpi_state: kpiState,
  };

  const parsed = studentLearningContextSchema.safeParse(context);
  if (!parsed.success) {
    logger.warn(
      "TUTOR_CONTEXT",
      "learning_context_validation_failed",
      "Assembled learning context failed validation; returning safe defaults",
      { studentId, errors: parsed.error.flatten() },
    );
    return {
      mastery_snapshot: null,
      recent_friction: {
        consecutive_fails_this_session: 0,
        consecutive_fails_this_skill_7d: 0,
        self_deprecating_language_detected: false,
        long_pause_detected: false,
        mastery_regression_14d: null,
      },
      kpi_state: null,
    };
  }

  return parsed.data;
}

// ── Mastery Snapshot ────────────────────────────────────────────────────

/**
 * @spec [Doc-03A_V3.0 §5.4 mastery_snapshot]
 * Queries student_skill_mastery and student_domain_mastery for the
 * skill/domain derived from scope's question. Returns null on DB error.
 */
async function resolveMasterySnapshot(
  studentId: string,
  scope: ResolvedScope,
): Promise<MasterySnapshot | null> {
  try {
    // No question context (general mode): a student-wide snapshot. This was
    // an all-null placeholder, so no general-mode turn ever carried mastery
    // (W3-4b).
    if (!scope.source_question_row_id) {
      return buildStudentWideSnapshot(studentId);
    }

    // Fetch question metadata to know skill/domain/section
    const { data: questionMeta, error: questionError } = await readQuestionMeta(
      scope.source_question_row_id,
    );

    if (questionError || !questionMeta) {
      logger.warn(
        "TUTOR_CONTEXT",
        "mastery_question_meta_failed",
        "Could not fetch question metadata for mastery snapshot; degrading to null",
        { questionRowId: scope.source_question_row_id },
      );
      return null;
    }

    const section = questionMeta.section as "M" | "RW";
    const domain = questionMeta.domain as string;
    const skillCodes = questionMeta.skill_codes as string[];
    const primarySkill = skillCodes.length > 0 ? skillCodes[0] : null;

    // Fetch skill mastery
    let currentSkill: MasterySnapshot["current_skill"] = null;
    if (primarySkill) {
      const { data: skillMastery, error: skillError } = await supabaseServer
        .from("student_skill_mastery")
        .select(
          "skill, domain, section, mastery_score, mastery_level, event_count_total, last_event_occurred_at",
        )
        .eq("student_id", studentId)
        .eq("skill", primarySkill)
        .eq("domain", domain)
        .eq("section", section)
        .maybeSingle();

      if (skillError) {
        logger.warn(
          "TUTOR_CONTEXT",
          "mastery_skill_query_failed",
          "student_skill_mastery query failed; degrading skill to null",
          { message: skillError.message, studentId, skill: primarySkill },
        );
      } else if (skillMastery) {
        // Fetch recent 14-day activity for pass rate and attempt count
        const recentActivity = await fetchRecentSkillActivity(
          studentId,
          primarySkill,
          domain,
          section,
        );
        currentSkill = {
          skill: skillMastery.skill as string,
          domain: skillMastery.domain as string,
          section: skillMastery.section as "M" | "RW",
          mastery_score:
            skillMastery.mastery_score !== null
              ? Number(skillMastery.mastery_score)
              : null,
          mastery_level:
            skillMastery.mastery_level !== null
              ? Number(skillMastery.mastery_level)
              : null,
          attempts_14d: recentActivity.attempts,
          pass_rate_14d: recentActivity.passRate,
          last_event_at:
            (skillMastery.last_event_occurred_at as string) ?? null,
        };
      }
    }

    // Fetch domain mastery
    let currentDomain: MasterySnapshot["current_domain"] = null;
    const { data: domainMastery, error: domainError } = await supabaseServer
      .from("student_domain_mastery")
      .select("domain, section, mastery_score, mastery_level")
      .eq("student_id", studentId)
      .eq("domain", domain)
      .eq("section", section)
      .maybeSingle();

    if (domainError) {
      logger.warn(
        "TUTOR_CONTEXT",
        "mastery_domain_query_failed",
        "student_domain_mastery query failed; degrading domain to null",
        { message: domainError.message, studentId, domain },
      );
    } else if (domainMastery) {
      currentDomain = {
        domain: domainMastery.domain as string,
        section: domainMastery.section as "M" | "RW",
        mastery_score:
          domainMastery.mastery_score !== null
            ? Number(domainMastery.mastery_score)
            : null,
        mastery_level:
          domainMastery.mastery_level !== null
            ? Number(domainMastery.mastery_level)
            : null,
      };
    }

    // Fetch recent activity summary (7d/30d) and the student-wide bands
    const [recentActivitySummary, domainBands] = await Promise.all([
      fetchRecentActivitySummary(studentId),
      fetchDomainMastery(studentId),
    ]);

    const snapshot: MasterySnapshot = {
      scope: primarySkill ? "skill" : "domain",
      current_skill: currentSkill,
      current_domain: currentDomain,
      section_projection: null, // Populated by the projection service, not context resolver
      section_projection_trend: null,
      recent_activity_summary: recentActivitySummary,
      ...(domainBands ? { domain_mastery: domainBands } : {}),
    };

    const parsed = masterySnapshotSchema.safeParse(snapshot);
    if (!parsed.success) {
      logger.warn(
        "TUTOR_CONTEXT",
        "mastery_snapshot_validation_failed",
        "Mastery snapshot failed validation; degrading to null",
        { studentId, errors: parsed.error.flatten() },
      );
      return null;
    }

    return parsed.data;
  } catch (err) {
    logger.warn(
      "TUTOR_CONTEXT",
      "mastery_snapshot_error",
      "Unexpected error building mastery snapshot; degrading to null",
      { studentId, error: err instanceof Error ? err.message : String(err) },
    );
    return null;
  }
}

/**
 * @spec [Doc-03A_V3.0 §5.4 mastery_snapshot; closure plan W3-4b]
 * @implemented 2026-09-25
 *
 * plain English: the mastery snapshot for a turn with no question in scope.
 * It carries what is true of the student regardless of question: the 7-day
 * activity summary and every domain band with an observed level. Both come
 * from recorded events only (INV: mastery is never inferred).
 *
 * WHY. General mode used to send `{scope:"all"}` with every field null. The
 * envelope logged `hasMastery: true` (the object was not null), the worker's
 * mastery block rendered nothing, and no production turn — all of them
 * general mode — ever put mastery in the system instruction.
 */
async function buildStudentWideSnapshot(
  studentId: string,
): Promise<MasterySnapshot> {
  const [recentActivitySummary, domainMastery] = await Promise.all([
    fetchRecentActivitySummary(studentId),
    fetchDomainMastery(studentId),
  ]);
  return {
    scope: "all",
    current_skill: null,
    current_domain: null,
    section_projection: null,
    section_projection_trend: null,
    recent_activity_summary: recentActivitySummary,
    ...(domainMastery ? { domain_mastery: domainMastery } : {}),
  };
}

/** True when the snapshot holds at least one observed mastery fact. */
export function snapshotCarriesMastery(
  snapshot: MasterySnapshot | null,
): boolean {
  if (!snapshot) return false;
  return (
    snapshot.current_skill !== null ||
    snapshot.current_domain !== null ||
    (snapshot.domain_mastery?.length ?? 0) > 0 ||
    (snapshot.recent_activity_summary?.skills_practiced_7d.length ?? 0) > 0
  );
}

type DomainMasteryBand = NonNullable<MasterySnapshot["domain_mastery"]>[number];

/**
 * Every domain with an observed mastery level, ordered by section then
 * domain so the prompt is deterministic. `null` on a read error (logged) —
 * the snapshot then omits the field rather than claiming "no mastery".
 */
async function fetchDomainMastery(
  studentId: string,
): Promise<DomainMasteryBand[] | null> {
  const { data, error } = await supabaseServer
    .from("student_domain_mastery")
    .select("domain, section, mastery_level")
    .eq("student_id", studentId)
    .order("section", { ascending: true })
    .order("domain", { ascending: true });

  if (error) {
    logger.warn(
      "TUTOR_CONTEXT",
      "domain_mastery_query_failed",
      "student_domain_mastery read failed; snapshot omits domain bands",
      { studentId, message: error.message, code: error.code },
    );
    return null;
  }

  const bands: DomainMasteryBand[] = [];
  for (const row of data ?? []) {
    const r = row as {
      domain: string;
      section: string;
      mastery_level: number | null;
    };
    if (r.mastery_level === null) continue;
    if (r.section !== "M" && r.section !== "RW") continue;
    bands.push({
      domain: r.domain,
      section: r.section,
      mastery_level: Number(r.mastery_level),
    });
  }
  return bands;
}

/**
 * Fetches 14-day attempt count and pass rate for a specific skill.
 */
async function fetchRecentSkillActivity(
  studentId: string,
  skill: string,
  domain: string,
  section: string,
): Promise<{ attempts: number; passRate: number | null }> {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const { data, error } = await supabaseServer
      .from("practice_session_items")
      .select("is_correct")
      .eq("user_id", studentId)
      .eq("question_skill", skill)
      .eq("question_domain", domain)
      .eq("question_section", section)
      .eq("status", "answered")
      .gte("occurred_at", fourteenDaysAgo.toISOString());

    if (error || !data) {
      return { attempts: 0, passRate: null };
    }

    const attempts = data.length;
    if (attempts === 0) {
      return { attempts: 0, passRate: null };
    }

    const correct = data.filter(
      (row) => (row as { is_correct: boolean }).is_correct === true,
    ).length;
    const passRate = correct / attempts;

    return { attempts, passRate };
  } catch {
    return { attempts: 0, passRate: null };
  }
}

/**
 * Fetches recent activity summary (skills practiced in 7d, skills with fails in 7d,
 * skills newly mastered in 30d).
 */
async function fetchRecentActivitySummary(
  studentId: string,
): Promise<MasterySnapshot["recent_activity_summary"]> {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: recentItems, error } = await supabaseServer
      .from("practice_session_items")
      .select("question_skill, is_correct")
      .eq("user_id", studentId)
      .eq("status", "answered")
      .gte("occurred_at", sevenDaysAgo.toISOString());

    if (error || !recentItems) {
      return null;
    }

    const skillsPracticed = new Set<string>();
    const skillsWithFails = new Set<string>();

    for (const item of recentItems) {
      const row = item as { question_skill: string; is_correct: boolean };
      skillsPracticed.add(row.question_skill);
      if (row.is_correct === false) {
        skillsWithFails.add(row.question_skill);
      }
    }

    return {
      skills_practiced_7d: Array.from(skillsPracticed),
      skills_with_fails_7d: Array.from(skillsWithFails),
      skills_newly_mastered_30d: null, // Requires comparing mastery snapshots over time; deferred
    };
  } catch (err: unknown) {
    logger.warn(
      "TUTOR_CONTEXT",
      "recent_activity_summary_error",
      "Unexpected error building the 7-day activity summary; omitting it",
      { studentId, error: err instanceof Error ? err.message : String(err) },
    );
    return null;
  }
}

// ── Recent Friction ────────────────────────────────────────────────────

/**
 * The student's own messages in the friction window, newest first. Pure query builder: the
 * conversation, the ownership predicate (INV-03-14), and the optional upper bound.
 */
function studentMessagesOf(
  studentId: string,
  window: FrictionWindow,
  columns: "message" | "created_at",
) {
  const base = supabaseServer
    .from("tutor_messages")
    .select(columns)
    .eq("conversation_id", window.conversationId ?? "")
    .eq("student_id", studentId)
    .eq("role", "student");
  const bounded =
    window.asOf === null ? base : base.lte("created_at", window.asOf);
  return bounded.order("created_at", { ascending: false });
}

/**
 * Which conversation the message-based friction signals read, and up to when.
 *
 * @spec [Doc-03A_V3.0 §5.4 recent_friction; closure plan W4-15] | @implemented [2026-11-08]
 * plain English: `conversationId` is the tutor conversation of the turn. Production passes no
 * `asOf` (the conversation's latest messages ARE the turn); the eval import passes the cut-off
 * message's time so a replayed case never sees messages sent after it.
 */
export type FrictionWindow = {
  conversationId: string | null;
  asOf: string | null;
};

/**
 * @spec [Doc-03A_V3.0 §5.4 recent_friction; closure plan W4-15] | @implemented [2026-11-08]
 * Computes friction signals from recent practice activity and tutor
 * interaction patterns. Returns safe defaults on error.
 * W4-15 (2026-11-08): the self-deprecating-language and long-pause signals read the turn's
 * CONVERSATION's student messages. They used to filter `conversation_id` by the practice
 * session id, which never matches, so both signals were false on every turn. Each read now
 * carries the student's ownership predicate as well (INV-03-14).
 */
async function resolveRecentFriction(
  studentId: string,
  scope: ResolvedScope,
  window: FrictionWindow,
): Promise<RecentFriction> {
  const safeFriction: RecentFriction = {
    consecutive_fails_this_session: 0,
    consecutive_fails_this_skill_7d: 0,
    self_deprecating_language_detected: false,
    long_pause_detected: false,
    mastery_regression_14d: null,
  };

  try {
    // ── Consecutive fails this session ──────────────────────────────
    // @spec [INV-03-14]: ownership predicate prevents cross-student
    // session data from entering friction signals.
    let consecutiveFailsSession = 0;
    if (scope.source_session_id) {
      const { data: sessionItems, error: sessionError } = await supabaseServer
        .from("practice_session_items")
        .select("is_correct")
        .eq("session_id", scope.source_session_id)
        .eq("user_id", studentId)
        .eq("status", "answered")
        .order("ordinal", { ascending: false });

      if (!sessionError && sessionItems) {
        for (const item of sessionItems) {
          if ((item as { is_correct: boolean }).is_correct === false) {
            consecutiveFailsSession++;
          } else {
            break;
          }
        }
      }
    }

    // ── Consecutive fails this skill (7d) ───────────────────────────
    let consecutiveFailsSkill7d = 0;
    if (scope.source_question_row_id) {
      const { data: questionMeta } = await readQuestionMeta(
        scope.source_question_row_id,
      );

      if (questionMeta) {
        const skillCodes = questionMeta.skill_codes as string[];
        const primarySkill = skillCodes.length > 0 ? skillCodes[0] : null;

        if (primarySkill) {
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

          const { data: skillItems, error: skillError } = await supabaseServer
            .from("practice_session_items")
            .select("is_correct")
            .eq("user_id", studentId)
            .eq("question_skill", primarySkill)
            .eq("status", "answered")
            .gte("occurred_at", sevenDaysAgo.toISOString())
            .order("occurred_at", { ascending: false });

          if (!skillError && skillItems) {
            for (const item of skillItems) {
              if ((item as { is_correct: boolean }).is_correct === false) {
                consecutiveFailsSkill7d++;
              } else {
                break;
              }
            }
          }
        }
      }
    }

    // ── Self-deprecating language detection ──────────────────────────
    // Scan recent tutor_messages for self-deprecation patterns
    let selfDeprecating = false;
    if (window.conversationId) {
      const { data: recentStudentMessages, error: msgError } =
        await studentMessagesOf(studentId, window, "message").limit(5);

      if (!msgError && recentStudentMessages) {
        for (const msg of recentStudentMessages) {
          const text = (msg as { message: string }).message;
          selfDeprecating = detectsSelfDeprecatingLanguage(text);
          if (selfDeprecating) break;
        }
      }
    }

    // ── Long pause detection ─────────────────────────────────────────
    let longPause = false;
    if (window.conversationId) {
      const longPauseThresholdSeconds = TutorConfig.get(
        "friction_long_pause_seconds",
      );

      const { data: lastTwoStudentMessages, error: pauseError } =
        await studentMessagesOf(studentId, window, "created_at").limit(2);

      if (
        !pauseError &&
        lastTwoStudentMessages &&
        lastTwoStudentMessages.length === 2
      ) {
        const recent = new Date(
          (lastTwoStudentMessages[0] as { created_at: string }).created_at,
        );
        const previous = new Date(
          (lastTwoStudentMessages[1] as { created_at: string }).created_at,
        );
        const gapSeconds = (recent.getTime() - previous.getTime()) / 1000;
        if (gapSeconds >= longPauseThresholdSeconds) {
          longPause = true;
        }
      }
    }

    // ── Mastery regression (14d) ────────────────────────────────────
    // Check if mastery for the scoped skill has decreased over 14d
    let masteryRegression: boolean | null = null;
    if (scope.source_question_row_id) {
      const { data: questionMeta } = await readQuestionMeta(
        scope.source_question_row_id,
      );

      if (questionMeta) {
        const skillCodes = questionMeta.skill_codes as string[];
        const primarySkill = skillCodes.length > 0 ? skillCodes[0] : null;

        if (primarySkill) {
          const { data: currentMastery } = await supabaseServer
            .from("student_skill_mastery")
            .select("mastery_score, computed_at")
            .eq("student_id", studentId)
            .eq("skill", primarySkill)
            .eq("domain", questionMeta.domain as string)
            .eq("section", questionMeta.section as string)
            .maybeSingle();

          if (currentMastery && currentMastery.mastery_score !== null) {
            const fourteenDaysAgo = new Date();
            fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
            const computedAt = new Date(currentMastery.computed_at as string);

            // If the mastery row was computed within 14d, check for regression
            // by comparing event_count changes. Simple heuristic: if mastery
            // score < 0.5 and there are recent fails, flag regression.
            // A full regression detector would compare historical snapshots.
            if (computedAt >= fourteenDaysAgo) {
              const recentActivity = await fetchRecentSkillActivity(
                studentId,
                primarySkill,
                questionMeta.domain as string,
                questionMeta.section as string,
              );
              if (
                recentActivity.passRate !== null &&
                recentActivity.passRate < 0.5 &&
                recentActivity.attempts >= 3
              ) {
                masteryRegression = true;
              } else {
                masteryRegression = false;
              }
            }
          }
        }
      }
    }

    const friction: RecentFriction = {
      consecutive_fails_this_session: consecutiveFailsSession,
      consecutive_fails_this_skill_7d: consecutiveFailsSkill7d,
      self_deprecating_language_detected: selfDeprecating,
      long_pause_detected: longPause,
      mastery_regression_14d: masteryRegression,
    };

    const parsed = recentFrictionSchema.safeParse(friction);
    if (!parsed.success) {
      logger.warn(
        "TUTOR_CONTEXT",
        "friction_validation_failed",
        "Recent friction failed validation; returning safe defaults",
        { studentId, errors: parsed.error.flatten() },
      );
      return safeFriction;
    }

    return parsed.data;
  } catch (err) {
    logger.warn(
      "TUTOR_CONTEXT",
      "friction_resolution_error",
      "Unexpected error resolving friction; returning safe defaults",
      { studentId, error: err instanceof Error ? err.message : String(err) },
    );
    return safeFriction;
  }
}

// ── KPI State ──────────────────────────────────────────────────────────

/**
 * @spec [Doc-03A_V3.0 §5.4 kpi_state]
 * Queries student_kpi_rollups_current for skill, domain, and section KPI
 * snapshots. Returns null on DB error.
 */
async function resolveKpiState(
  studentId: string,
  scope: ResolvedScope,
): Promise<KpiState | null> {
  try {
    if (!scope.source_question_row_id) {
      return null;
    }

    // Fetch question metadata for scope keys
    const { data: questionMeta, error: questionError } = await readQuestionMeta(
      scope.source_question_row_id,
    );

    if (questionError || !questionMeta) {
      logger.warn(
        "TUTOR_CONTEXT",
        "kpi_question_meta_failed",
        "Could not fetch question metadata for KPI state; degrading to null",
        { questionRowId: scope.source_question_row_id },
      );
      return null;
    }

    const section = questionMeta.section as string;
    const domain = questionMeta.domain as string;
    const skillCodes = questionMeta.skill_codes as string[];
    const primarySkill = skillCodes.length > 0 ? skillCodes[0] : null;

    // Fetch all KPI rollups for this student in one query
    const { data: rollups, error: rollupError } = await supabaseServer
      .from("student_kpi_rollups_current")
      .select("scope, scope_key, payload")
      .eq("student_id", studentId);

    if (rollupError) {
      logger.warn(
        "TUTOR_CONTEXT",
        "kpi_rollup_query_failed",
        "student_kpi_rollups_current query failed; degrading to null",
        { message: rollupError.message, studentId },
      );
      return null;
    }

    if (!rollups || rollups.length === 0) {
      return null;
    }

    // Extract matching rollups by scope
    let skillKpi: KpiState["skill_kpi"] = null;
    let domainKpi: KpiState["domain_kpi"] = null;
    let sectionKpi: KpiState["section_kpi"] = null;

    for (const rollup of rollups) {
      const r = rollup as {
        scope: string;
        scope_key: string;
        payload: Record<string, unknown>;
      };

      if (r.scope === "skill" && primarySkill && r.scope_key === primarySkill) {
        skillKpi = extractKpiPayload(r.payload);
      } else if (r.scope === "domain" && r.scope_key === domain) {
        domainKpi = extractKpiPayload(r.payload);
      } else if (r.scope === "section" && r.scope_key === section) {
        const sectionPayload = extractKpiPayload(r.payload);
        if (sectionPayload) {
          sectionKpi = {
            ...sectionPayload,
            current_streak_days:
              typeof r.payload.current_streak_days === "number"
                ? r.payload.current_streak_days
                : 0,
          };
        }
      }
    }

    const kpiState: KpiState = {
      skill_kpi: skillKpi,
      domain_kpi: domainKpi,
      section_kpi: sectionKpi,
    };

    const parsed = kpiStateSchema.safeParse(kpiState);
    if (!parsed.success) {
      logger.warn(
        "TUTOR_CONTEXT",
        "kpi_state_validation_failed",
        "KPI state failed validation; degrading to null",
        { studentId, errors: parsed.error.flatten() },
      );
      return null;
    }

    return parsed.data;
  } catch (err) {
    logger.warn(
      "TUTOR_CONTEXT",
      "kpi_state_error",
      "Unexpected error resolving KPI state; degrading to null",
      { studentId, error: err instanceof Error ? err.message : String(err) },
    );
    return null;
  }
}

/**
 * Extracts standardised KPI fields from a rollup payload.
 */
function extractKpiPayload(payload: Record<string, unknown>): {
  events_total: number;
  events_last_7d: number;
  events_last_30d: number;
  accuracy_overall: number | null;
  accuracy_last_7d: number | null;
  accuracy_last_30d: number | null;
} | null {
  if (!payload) return null;

  return {
    events_total:
      typeof payload.events_total === "number" ? payload.events_total : 0,
    events_last_7d:
      typeof payload.events_last_7d === "number" ? payload.events_last_7d : 0,
    events_last_30d:
      typeof payload.events_last_30d === "number" ? payload.events_last_30d : 0,
    accuracy_overall:
      typeof payload.accuracy_overall === "number"
        ? payload.accuracy_overall
        : null,
    accuracy_last_7d:
      typeof payload.accuracy_last_7d === "number"
        ? payload.accuracy_last_7d
        : null,
    accuracy_last_30d:
      typeof payload.accuracy_last_30d === "number"
        ? payload.accuracy_last_30d
        : null,
  };
}

// ── Policy Assignment ──────────────────────────────────────────────────

/**
 * @spec [Doc-03A_V3.0 §5 policy_assignment]
 * Returns a deterministic default policy assignment. A dedicated policy
 * service will be extracted in a later workstream; for now the assignment
 * is hardcoded to the base policy family.
 *
 * expected outcome: a valid PolicyAssignment for the orchestrator.
 */
export function resolveDefaultPolicy(
  studentId: string,
  entryMode: string,
): z.infer<typeof policyAssignmentSchema> {
  return {
    policy_family: "instructional_tutor",
    policy_variant: "scaffolded",
    policy_version: "1.0.0",
    // W4-13 (owner brief "attribution", 2026-11-22): the BFF names the prompt version, so the
    // assignment row written before the model call carries the version the worker runs.
    prompt_version: TUTOR_DEFAULT_PROMPT_VERSION,
    assignment_mode: "deterministic" as const,
    assignment_key: `${studentId}:${entryMode}`,
    reason_snapshot: {
      reason: "default_deterministic_assignment",
      entry_mode: entryMode,
    },
  };
}

// ── Full Envelope Resolution ───────────────────────────────────────────

/**
 * @spec [Doc-03B_V2 §6.5 steps 9-10, §5.4 rule 5, INV-03-14]
 * @implemented 2026-08-12
 * plain English: The main entry point for context resolution. Orchestrates
 * all resolution steps (scope, learning context, memory summaries,
 * structured fields, policy) into a complete OrchestrateRequest, then
 * validates it against the wire schema before returning. Scope resolution
 * carries student-ownership predicates (INV-03-14) to prevent cross-student
 * data from entering the envelope.
 *
 * expected outcome: a fully assembled and Zod-validated OrchestrateRequest
 * ready for dispatch to the tutor orchestrator worker. Every student-
 * scoped field in resolved_scope is proven to belong to params.studentId.
 *
 * trade-offs: scope resolution fails closed on DB errors (blocks the turn)
 * and degrades on unowned/missing references (per §5.3). All other
 * subsections degrade gracefully (null/empty). Memory summaries and
 * structured fields use tutor-memory.ts; if that service throws, the
 * subsection degrades to empty/null rather than blocking the turn.
 *
 * edge cases: final Zod validation should never fail because each
 * subsection is individually validated. If it does, we throw to prevent
 * dispatching a malformed payload — belt-and-suspenders.
 */
export async function resolveFullEnvelope(
  params: EnvelopeParams,
): Promise<OrchestrateRequest> {
  // ── Step 1: Scope resolution (fails closed) ────────────────────────
  // @spec [Doc-03B_V2 §5.4 rule 5, INV-03-14]: studentId is passed to
  // resolveScope so every student-scoped query carries an ownership
  // predicate in its WHERE clause.
  const resolvedScope = await resolveScope(
    params.studentId,
    params.sourceSessionId,
    params.sourceSessionItemId,
    params.sourceQuestionRowId,
    params.sourceSurface,
  );

  // ── Step 2: Parallel resolution of remaining subsections ───────────
  const questionContentRead = resolveQuestionContent(
    params.studentId,
    resolvedScope,
    params.isPostSubmit,
    params.sourceSurface,
  );
  const [
    learningContext,
    memorySummaries,
    structuredFields,
    questionContent,
    curriculumNotes,
  ] = await Promise.all([
    resolveLearningContext(params.studentId, resolvedScope, {
      conversationId: params.conversationId,
      asOf: params.frictionAsOf ?? null,
    }),
    resolveMemorySummariesSafe(params.studentId),
    resolveStructuredFieldsSafe(params.studentId),
    questionContentRead,
    // G1-2 (Karl, 2026-11-30): Lyceon's teaching notes for the question's skill, queried with
    // the stem this envelope already loaded (no second questions read), in parallel with the
    // rest. Off by default; fails open (no notes) on any error or timeout.
    questionContentRead.then((content) =>
      resolveCurriculumNotes({
        questionRowId: resolvedScope.source_question_row_id,
        stem: content?.stem ?? null,
        isPostSubmit: params.isPostSubmit,
        surface: params.sourceSurface,
      }),
    ),
  ]);

  // ── Step 3: Policy assignment (deterministic default) ──────────────
  const policyAssignment = resolveDefaultPolicy(
    params.studentId,
    params.entryMode,
  );

  // ── Step 4: Assemble the envelope ──────────────────────────────────
  const envelope: OrchestrateRequest = {
    conversation_id: params.conversationId,
    student_id: params.studentId,
    entry_mode: params.entryMode,
    source_surface: params.sourceSurface,
    resolved_scope: resolvedScope,
    recent_messages: params.recentMessages,
    memory_summaries: memorySummaries,
    student_learning_context: learningContext,
    memory_structured_fields: structuredFields,
    policy_assignment: policyAssignment,
    runtime_limits: {
      max_output_tokens: params.runtimeLimits.maxOutputTokens,
      timeout_ms: params.runtimeLimits.timeoutMs,
    },
    // Question content (Doc 03A §5.4, Doc 03C §4.4): CONTENT, never
    // canonical ID. Explanation is post-submit only (W3-10; SCL-144
    // PROPOSED, reversing SCL-060) — resolveQuestionContent withholds it.
    question_content: questionContent,
    // Server-derived post-submit flag (Doc 03D §6.3): resolved from
    // practice_session_items.status by isPreSubmitForSurface. The worker
    // reads this to gate answer/explanation in the prompt — never derives
    // post-submit state from correct_answer presence.
    // @spec [Doc-03D_V1.2 §6.3, INV-03-04]
    is_post_submit: params.isPostSubmit,
    // Anti-leak (INV-03-04, Doc 03D §6.3): correct_answer is null on the
    // wire pre-submit. The BFF keeps the real value BFF-local for the
    // output scan (Doc 03B §6.5 step 15) but never forwards it to the
    // worker pre-submit. Post-submit: the real value for model explanation.
    correct_answer: params.isPostSubmit ? params.correctAnswer : null,
    // Model Armor template IDs (Karl ruling: BFF passes, worker stays stateless).
    // @spec [Doc-03B_V4.1 §12B.8, ADR-001]
    // Wire-compatibility only since W3-1: the worker ignores them and the BFF
    // scans itself (tutor-model-armor.ts). Removal sequenced as W3-4.
    model_armor_input_template_id:
      TutorConfig.get("model_armor_input_template_id") || null,
    model_armor_output_template_id:
      TutorConfig.get("model_armor_output_template_id") || null,
    // Teaching notes (G1-2): only when the reader found some. Absent otherwise, so a request
    // with the reader off is byte-identical to one built before it existed.
    ...(curriculumNotes.notes.length > 0
      ? { curriculum_notes: curriculumNotes.notes }
      : {}),
  };

  // ── Step 5: Belt-and-suspenders final validation ───────────────────
  const parsed = orchestrateRequestSchema.safeParse(envelope);
  if (!parsed.success) {
    logger.error(
      "TUTOR_CONTEXT",
      "envelope_validation_failed",
      "Assembled OrchestrateRequest failed final validation; failing closed",
      {
        studentId: params.studentId,
        conversationId: params.conversationId,
        errors: parsed.error.flatten(),
      },
    );
    throw new Error(
      `resolveFullEnvelope: final envelope validation failed: ${parsed.error.message}`,
    );
  }

  logger.info(
    "TUTOR_CONTEXT",
    "envelope_resolved",
    "Full context envelope resolved and validated",
    {
      conversationId: params.conversationId,
      entryMode: params.entryMode,
      // What the snapshot actually carries — not merely that it exists.
      // `hasMastery` used to be `snapshot !== null`, true for an all-null
      // placeholder (W3-4b).
      hasMastery: snapshotCarriesMastery(learningContext.mastery_snapshot),
      masteryDomainBands:
        learningContext.mastery_snapshot?.domain_mastery?.length ?? 0,
      masteryHasCurrentSkill:
        learningContext.mastery_snapshot?.current_skill != null,
      masteryHasRecentActivity:
        (learningContext.mastery_snapshot?.recent_activity_summary
          ?.skills_practiced_7d.length ?? 0) > 0,
      hasKpi: learningContext.kpi_state !== null,
      memorySummaryCount: memorySummaries.length,
      hasStructuredFields:
        structuredFields.last_struggled_skill !== null ||
        structuredFields.last_mastered_skill !== null,
      hasQuestionContent: questionContent !== null,
      curriculumNotes: curriculumNotes.notes.length,
      curriculumNotesOutcome: curriculumNotes.outcome,
    },
  );

  return parsed.data;
}

// ── Safe wrappers for memory service ───────────────────────────────────

/**
 * Wraps getMemorySummaries with graceful degradation — returns empty
 * array on error so memory failures do not block the envelope.
 */
async function resolveMemorySummariesSafe(
  studentId: string,
): Promise<z.infer<typeof memorySummarySchema>[]> {
  try {
    return await getMemorySummaries(studentId);
  } catch (err) {
    logger.warn(
      "TUTOR_CONTEXT",
      "memory_summaries_degraded",
      "Memory summaries fetch failed; degrading to empty array",
      { studentId, error: err instanceof Error ? err.message : String(err) },
    );
    return [];
  }
}

/**
 * Wraps getStructuredFields with graceful degradation — returns all-null
 * fields on error so memory failures do not block the envelope.
 */
async function resolveStructuredFieldsSafe(
  studentId: string,
): Promise<MemoryStructuredFields> {
  try {
    return await getStructuredFields(studentId);
  } catch (err) {
    logger.warn(
      "TUTOR_CONTEXT",
      "structured_fields_degraded",
      "Structured fields fetch failed; degrading to null fields",
      { studentId, error: err instanceof Error ? err.message : String(err) },
    );
    return {
      last_struggled_skill: null,
      last_mastered_skill: null,
      preferred_explanation_style: null,
      style_confidence: null,
    };
  }
}

// ── Re-export for backward compatibility ───────────────────────────────

/**
 * Anti-leak scanner lives in tutor-antileak.ts, NOT here — this module
 * re-exports it for backward compat with ws2-antileak.ci.test.ts.
 */
export { hasAnswerLeak } from "./tutor-antileak";

// ── Exported types ────────────────────────────────────────────────────

export type { ResolvedScope, EnvelopeParams };

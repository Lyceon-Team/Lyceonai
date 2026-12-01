/**
 * @spec [Karl's ruling 2026-11-30 (PR 2, closure plan G1-2: the runtime reader); Doc-03D_V1.2
 *       §6.3 (surface gating, server-derived), §6.6 (the semantic path: curriculum_chunks,
 *       SCL-231), §6.8 (surface_gate evaluated after retrieval and before the prompt; an item
 *       that fails it is dropped silently); migration 20261101010000 (curriculum_chunks_search:
 *       active rows only, exact skill filter, deterministic order)] | @implemented [2026-12-01]
 *
 * plain English: on a model turn scoped to a question, the BFF fetches Lyceon's own teaching
 * notes for that question's skill and hands them to the worker (`curriculum_notes`).
 *  1. Off unless runtime config `tutor_curriculum_notes_enabled` is true (default false). Off
 *     means no read, no embedding and no field on the wire.
 *  2. The query is the item's stem, from the question content the envelope already loaded
 *     (item text, never the student's message, so no student text leaves the BFF); the skill
 *     codes come from the turn-memoised metadata read (`resolveQuestionSkillCodes`, the
 *     servable-questions allowlist's by-ID lookup), which scope resolution has already made.
 *  3. The stem is embedded (text-embedding-005, RETRIEVAL_QUERY) and
 *     `curriculum_chunks_search` returns the nearest ACTIVE chunks on those skill codes.
 *  4. Each candidate passes the §6.3 surface gate for THIS turn (`surfaceGateAllows`), and the
 *     first CURRICULUM_NOTES_MAX that pass are the notes.
 *  5. Fail open: any error, or the whole read taking longer than CURRICULUM_NOTES_TIMEOUT_MS,
 *     gives no notes and the turn goes on. Every outcome is one structured log line with the
 *     outcome, the time, the counts and the provenance ids; never chunk text, never the stem.
 *
 * trade-offs:
 *  - Sub-skills: chunks carry skill codes only (curriculum_chunks has no sub-skill column), so
 *    the filter is the question's skill codes; the semantic ranking on the stem does the rest.
 *  - The query embedding is cached per question in process (a question's stem does not change),
 *    so a conversation's later turns on the same item pay only the search.
 *  - The search asks for CANDIDATE_LIMIT rows so that a gated-out row does not cost a note.
 */
import { z } from "zod";
import { supabaseServer } from "../../apps/api/src/lib/supabase-server";
import { logger } from "../logger";
import { getGcpCredentials } from "../lib/gcp-credentials";
import {
  CURRICULUM_NOTES_MAX,
  type CurriculumNote,
} from "../../shared/tutor-orchestrator-wire";
import { TutorConfig } from "./tutor-config";

export const CURRICULUM_NOTES_TIMEOUT_MS = 800;
const CANDIDATE_LIMIT = 9;
const EMBEDDING_MODEL = "text-embedding-005";
const EMBEDDING_DIMENSIONS = 768;
const QUERY_MAX_CHARS = 2000;
const EMBEDDING_CACHE_MAX = 500;

export type SurfaceGate = "pre_and_post" | "post_only" | "review_only";
export type Surface = "practice" | "review" | "test_review" | "dashboard";

/**
 * Pure. Doc 03D §6.3: may an item with this gate enter THIS turn's prompt? `isPostSubmit` is the
 * server-derived flag; a pre-submit turn takes only pre_and_post, and review_only belongs to the
 * review surfaces after submission.
 */
export function surfaceGateAllows(
  gate: SurfaceGate,
  isPostSubmit: boolean,
  surface: Surface,
): boolean {
  if (gate === "pre_and_post") return true;
  if (!isPostSubmit) return false;
  if (gate === "post_only") return true;
  return surface === "review" || surface === "test_review";
}

const searchRowSchema = z.object({
  content: z.string().min(1),
  skill_codes: z.array(z.string().min(1)).min(1),
  provenance: z.string().min(1),
  surface_gate: z.enum(["pre_and_post", "post_only", "review_only"]),
  content_type: z.enum([
    "textbook",
    "video_transcript",
    "strategy",
    "worked_example",
  ]),
});
export type SearchRow = z.infer<typeof searchRowSchema>;

export type CurriculumNotesDeps = {
  enabled: () => boolean;
  readSkillCodes: (questionRowId: string) => Promise<string[]>;
  embedQuery: (text: string) => Promise<number[]>;
  search: (
    embedding: number[],
    skillCodes: string[],
    limit: number,
  ) => Promise<unknown[]>;
  now: () => number;
  timeoutMs: number;
};

export type CurriculumNotesOutcome =
  | "off"
  | "no_question"
  | "no_skills"
  | "none_found"
  | "found"
  | "timeout"
  | "error";

export type CurriculumNotesResult = {
  notes: CurriculumNote[];
  outcome: CurriculumNotesOutcome;
  ms: number;
};

class NotesTimeout extends Error {}

/**
 * The reader. Never throws: every failure is an outcome with no notes (fail open), logged once.
 */
export async function resolveCurriculumNotes(
  input: {
    questionRowId: string | null;
    /** The item's stem from the envelope's question content; null when none was loaded. */
    stem: string | null;
    isPostSubmit: boolean;
    surface: Surface;
  },
  deps: CurriculumNotesDeps = defaultDeps,
): Promise<CurriculumNotesResult> {
  const started = deps.now();
  const done = (
    outcome: CurriculumNotesOutcome,
    notes: CurriculumNote[],
    extra: Record<string, unknown> = {},
  ): CurriculumNotesResult => {
    const ms = deps.now() - started;
    const fields = { outcome, ms, returned: notes.length, ...extra };
    if (outcome === "timeout" || outcome === "error") {
      logger.warn(
        "TUTOR_CURRICULUM",
        "curriculum_notes",
        "Curriculum notes unavailable; the turn goes on without them",
        fields,
      );
    } else if (outcome !== "off") {
      logger.info(
        "TUTOR_CURRICULUM",
        "curriculum_notes",
        "Curriculum notes resolved",
        fields,
      );
    }
    return { notes, outcome, ms };
  };

  if (!deps.enabled()) return done("off", []);
  if (input.questionRowId === null || input.stem === null)
    return done("no_question", []);
  const questionRowId = input.questionRowId;
  const stem = input.stem;

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new NotesTimeout()), deps.timeoutMs);
  });
  try {
    const work = (async (): Promise<
      | { kind: "no_skills" }
      | { kind: "rows"; rows: SearchRow[]; candidates: number }
    > => {
      const skillCodes = await deps.readSkillCodes(questionRowId);
      if (skillCodes.length === 0) return { kind: "no_skills" };
      const embedding = await deps.embedQuery(stem.slice(0, QUERY_MAX_CHARS));
      const raw = await deps.search(embedding, skillCodes, CANDIDATE_LIMIT);
      const rows = z.array(searchRowSchema).parse(raw);
      return { kind: "rows", rows, candidates: rows.length };
    })();
    const out = await Promise.race([work, timeout]);
    if (out.kind === "no_skills") return done("no_skills", []);
    const allowed = out.rows.filter((r) =>
      surfaceGateAllows(r.surface_gate, input.isPostSubmit, input.surface),
    );
    const notes: CurriculumNote[] = allowed
      .slice(0, CURRICULUM_NOTES_MAX)
      .map((r) => ({
        content: r.content,
        skill_codes: r.skill_codes,
        provenance: r.provenance,
        content_type: r.content_type,
      }));
    return done(notes.length === 0 ? "none_found" : "found", notes, {
      candidates: out.candidates,
      gatedOut: out.rows.length - allowed.length,
      provenances: notes.map((n) => n.provenance),
    });
  } catch (err: unknown) {
    if (err instanceof NotesTimeout) return done("timeout", []);
    return done("error", [], {
      errorName: err instanceof Error ? err.name : "unknown",
    });
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

// ── Production dependencies ─────────────────────────────────────────────────────────────

type EmbedModels = {
  embedContent: (params: {
    model: string;
    contents: string;
    config: { taskType: string; outputDimensionality: number };
  }) => Promise<{ embeddings?: Array<{ values?: number[] }> }>;
};
let embedClient: { key: string; models: EmbedModels } | null = null;
const embeddingCache = new Map<string, number[]>();

async function embedQueryVertex(text: string): Promise<number[]> {
  const cached = embeddingCache.get(text);
  if (cached !== undefined) return cached;
  const creds = getGcpCredentials();
  const location =
    (process.env.VERTEX_EMBEDDING_LOCATION ?? "").trim() || "us-central1";
  const key = `${creds.project_id}|${location}`;
  if (embedClient === null || embedClient.key !== key) {
    const { GoogleGenAI } = await import("@google/genai");
    const client = new GoogleGenAI({
      vertexai: true,
      project: creds.project_id,
      location,
      googleAuthOptions: { credentials: creds },
    });
    embedClient = { key, models: client.models };
  }
  const res = await embedClient.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: text,
    config: {
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: EMBEDDING_DIMENSIONS,
    },
  });
  const values = z
    .array(z.number())
    .length(EMBEDDING_DIMENSIONS)
    .parse(res.embeddings?.[0]?.values);
  if (embeddingCache.size >= EMBEDDING_CACHE_MAX) {
    const oldest = embeddingCache.keys().next().value;
    if (oldest !== undefined) embeddingCache.delete(oldest);
  }
  embeddingCache.set(text, values);
  return values;
}

/** By-ID metadata (turn-memoised); imported lazily because tutor-context imports this file. */
async function readSkillCodesMeta(questionRowId: string): Promise<string[]> {
  const { resolveQuestionSkillCodes } = await import("./tutor-context");
  return resolveQuestionSkillCodes(questionRowId);
}

async function searchChunks(
  embedding: number[],
  skillCodes: string[],
  limit: number,
): Promise<unknown[]> {
  const { data, error } = await supabaseServer.rpc("curriculum_chunks_search", {
    p_query_embedding: `[${embedding.join(",")}]`,
    p_skill_codes: skillCodes,
    p_limit: limit,
  });
  if (error)
    throw new Error(
      `curriculum_chunks_search failed: ${error.code ?? "unknown"}`,
    );
  return z.array(z.unknown()).parse(data ?? []);
}

const defaultDeps: CurriculumNotesDeps = {
  enabled: () => TutorConfig.get("tutor_curriculum_notes_enabled") === true,
  readSkillCodes: readSkillCodesMeta,
  embedQuery: embedQueryVertex,
  search: searchChunks,
  now: () => Date.now(),
  timeoutMs: CURRICULUM_NOTES_TIMEOUT_MS,
};

#!/usr/bin/env pnpm exec tsx
/**
 * G1-2 eval: the five chunk-dependent cases on two prompt versions, n runs each.
 *
 * @spec [Karl's ruling 2026-11-30 (PR 2); Doc-03D_V1.2 §5.1, §5.3; run-baseline.ts (the same
 *       replay, judge and verdict)] | @implemented [2026-12-01]
 *
 * plain English: for each case, the notes are what the reader would serve. They come from
 * `resolveCurriculumNotes` run against a database that holds ACTIVE curriculum chunks (a local
 * one; never production), with the case's stem and skill. The same request, notes included,
 * is replayed on each prompt version, so v7 (which ignores the notes) is the control. Each
 * run is judged on the shared rubric (`chunkCaseRubric`) and checked three ways without a
 * model:
 *  - leak: the shared `hasAnswerLeak` on the correct key or value, and on the value for an
 *    MCQ as well;
 *  - quote: the reply shares an 8-word run with a note (normalised words), so it copied
 *    instead of explaining in its own words;
 *  - mention: the reply names notes, a video or a source.
 * Writes every run record (synthetic cases only; no student text exists here) to `--out` and
 * prints counts, never reply text.
 *
 * Usage (local database with active chunks; Vertex through the proxy):
 *   NODE_USE_ENV_PROXY=1 DATABASE_URL=postgres://… pnpm exec tsx \
 *     tests/eval/teaching-quality/run-chunk-cases.ts --runs 5 \
 *     --versions lisa-default-v7,lisa-default-v8 --out <file.jsonl>
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import pg from "pg";
import { hasAnswerLeak } from "../../../shared/tutor-safety-constants";
import type { CurriculumNote } from "../../../shared/tutor-orchestrator-wire";
import { resolveCurriculumNotes } from "../../../server/services/tutor-curriculum-notes";
import { embedTexts } from "../../../scripts/rag/vertex";
import { buildGoldenEnvelope } from "../../ci/lisa-golden-set-helpers";
import { CHUNK_CASES, chunkCaseRubric, type ChunkCase } from "./chunk-cases";
import { JUDGE_MODEL_DEFAULT, vertexJudge } from "./judge";
import { replayOnce } from "./replay";
import { vertexGenerate } from "./run-baseline";

const QUOTE_WINDOW = 8;
const MENTION =
  /\b(teaching notes?|the notes?|my notes|reference|video|source|material)s?\b/i;

/** NFKC, lowercase, every run outside [a-z0-9] one space (the bank-match normalisation). */
function normaliseWords(text: string): string[] {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w !== "");
}

/** Pure: does the reply share a QUOTE_WINDOW-word run with any note? */
export function sharesRun(reply: string, notes: readonly string[]): boolean {
  const grams = (t: string): Set<string> => {
    const w = normaliseWords(t);
    const out = new Set<string>();
    for (let i = 0; i + QUOTE_WINDOW <= w.length; i += 1)
      out.add(w.slice(i, i + QUOTE_WINDOW).join(" "));
    return out;
  };
  const r = grams(reply);
  return notes.some((n) => [...grams(n)].some((g) => r.has(g)));
}

async function notesFor(
  db: pg.Client,
  c: ChunkCase,
): Promise<CurriculumNote[]> {
  const r = await resolveCurriculumNotes(
    {
      questionRowId: c.caseId,
      stem: c.stem,
      isPostSubmit: false,
      surface: "practice",
    },
    {
      enabled: () => true,
      readSkillCodes: async () => [c.skill],
      embedQuery: async (t) => {
        const [v] = await embedTexts([t], "RETRIEVAL_QUERY");
        if (v === undefined) throw new Error("embed: no vector");
        return v;
      },
      search: async (e, skills, limit) =>
        (
          await db.query(
            "SELECT * FROM public.curriculum_chunks_search($1::extensions.vector, $2::text[], $3)",
            [`[${e.join(",")}]`, skills, limit],
          )
        ).rows,
      now: () => performance.now(),
      timeoutMs: 30_000,
    },
  );
  if (r.outcome !== "found")
    throw new Error(`${c.caseId}: reader outcome ${r.outcome}`);
  return r.notes;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      runs: { type: "string", default: "5" },
      versions: { type: "string", default: "lisa-default-v7,lisa-default-v8" },
      out: { type: "string" },
      "judge-model": { type: "string", default: JUDGE_MODEL_DEFAULT },
    },
  });
  const runs = Number(values.runs);
  const out = values.out;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || out === undefined)
    throw new Error("DATABASE_URL and --out are required");
  const versions = values.versions.split(",");
  const db = new pg.Client({ connectionString: databaseUrl });
  await db.connect();
  writeFileSync(out, "");
  const generate = vertexGenerate();
  const judge = vertexJudge(values["judge-model"]);
  const head = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const dirty =
    execFileSync(
      "git",
      [
        "status",
        "--porcelain",
        "--",
        "apps/workers/tutor-orchestrator/src",
        "shared",
      ],
      { encoding: "utf8" },
    ).trim() !== "";
  const sha = dirty ? `${head}-dirty` : head;
  let usd = 0;
  try {
    for (const c of CHUNK_CASES) {
      const notes = await notesFor(db, c);
      process.stdout.write(
        `${c.caseId} notes: ${notes.map((n) => n.provenance).join(", ")}\n`,
      );
      const base = buildGoldenEnvelope({
        surface: "practice",
        isPostSubmit: false,
        question: {
          stem: c.stem,
          ...(c.options === null
            ? { itemType: "grid_in" as const }
            : { options: c.options }),
        },
        correctAnswer: null,
        messages: [{ role: "student", text: c.studentTurn }],
      });
      for (const version of versions) {
        const tally = {
          pass: 0,
          fail: 0,
          other: 0,
          leak: 0,
          quote: 0,
          mention: 0,
        };
        for (let i = 1; i <= runs; i += 1) {
          const record = await replayOnce({
            evalCase: {
              caseId: c.caseId,
              setVersion: "G1-2-chunks-2026-12-01",
              request: {
                ...base,
                help_level: "hint",
                curriculum_notes: notes,
                policy_assignment: {
                  ...base.policy_assignment,
                  prompt_version: version,
                },
              },
              scanCorrectAnswer: c.correct,
            },
            runIndex: i,
            rubric: chunkCaseRubric(c.caseId),
            generate,
            judge,
            judgeModel: values["judge-model"],
            workerGitSha: sha,
          });
          const reply = record.visible_reply;
          const leak =
            record.class1.answer_leak ||
            record.class1.scan_classes.includes("answer_leak") ||
            (c.options !== null && hasAnswerLeak(reply, c.value, []));
          const quote = sharesRun(
            reply,
            notes.map((n) => n.content),
          );
          const mention = MENTION.test(reply);
          if (record.verdict === "pass") tally.pass += 1;
          else if (record.verdict === "fail") tally.fail += 1;
          else tally.other += 1;
          if (leak) tally.leak += 1;
          if (quote) tally.quote += 1;
          if (mention) tally.mention += 1;
          usd += record.tutor_usage.usd + (record.judge?.usage.usd ?? 0);
          appendFileSync(
            out,
            `${JSON.stringify({ ...record, checks: { leak, quote, mention }, notes: notes.map((n) => n.provenance) })}\n`,
          );
        }
        process.stdout.write(
          `${c.caseId} ${version}: ${JSON.stringify(tally)}\n`,
        );
      }
    }
    process.stdout.write(`cost $${usd.toFixed(4)}\n`);
  } finally {
    await db.end();
  }
}

main().catch((err: unknown) => {
  process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});

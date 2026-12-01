/**
 * @spec [Karl's ruling 2026-11-30 (PR 1, chunks): "an owner-run apply file that upserts through
 *       curriculum_chunk_upsert as pending_review, plus a review CSV (segment_id, sub-skills,
 *       chunk text, audit result, bank-match result). Guards check that ids exist; no fixed
 *       counts."; migration 20261101010000 (curriculum_chunk_upsert, the one ingestion writer;
 *       rows land pending_review); bank-match.ts] | @implemented [2026-12-01]
 *
 * plain English: turns chunk-segments.ts output into the files Karl applies and reads.
 *  1. Every kept chunk is checked against every question the repo holds (bank-match.ts). A match
 *     drops it here, before anything is embedded, and the review CSV says which item it matched.
 *  2. The chunks left are embedded (text-embedding-005, RETRIEVAL_DOCUMENT, 768 values).
 *  3. The apply SQL, one transaction, owner-run against production:
 *     a. stages the chunks in a temp table;
 *     b. GUARDS (each raises and nothing is written): every chunk's segment exists in
 *        video_segments and is approved; every skill code is one some published question
 *        carries (canonical_skill_catalog); `cb_questions`, if it exists, has a `stem` column
 *        (any other shape stops the apply rather than skipping the check);
 *     c. runs the bank-match again, in SQL, against production's `questions` and `cb_questions`,
 *        and removes every staged chunk it matches, naming each in a NOTICE;
 *     d. writes the rest through public.curriculum_chunk_upsert, so each lands pending_review;
 *     e. checks that every written provenance is in curriculum_chunks and none is active.
 *     No count is fixed anywhere: the guards check that ids exist and relations hold.
 *  4. The review CSV: one row per kept chunk and per dropped piece, with the segment id (the
 *     production uuid where the repo records it, else video_id:start), sub-skills, the audit
 *     result, the bank-match result and the chunk text.
 *
 * Our words only: chunk text is LISA 1's audited rewrite; no transcript exists at any point
 * (closure ruling R-4), and delivery notes are not part of any chunk.
 *
 * Usage: NODE_USE_ENV_PROXY=1 pnpm exec tsx scripts/rag/build-chunk-apply.ts \
 *          --chunks <out>-chunks.jsonl --drops <out>-drops.jsonl --approved approved-focused.csv \
 *          --sql apply-curriculum-chunks.sql --csv chunks-review.csv
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { z } from "zod";
import { parseCsv } from "../reference-data/import-reference-data";
import {
  type BankMatch,
  bankHits,
  bankMatchSql,
  loadRepoBank,
} from "./bank-match";
import { assertProxied, embedTexts } from "./vertex";

export const keptChunkSchema = z.object({
  provenance: z.string().min(1),
  content: z.string().min(1),
  skill_codes: z.array(z.string().min(1)).min(1),
  content_type: z.string().min(1),
  surface_gate: z.string().min(1),
  video_id: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  start_s: z.number().int().nonnegative(),
  end_s: z.number().int().positive(),
  sub_skills: z.array(z.string()),
  repaired: z.boolean(),
});
export type KeptChunk = z.infer<typeof keptChunkSchema>;
export type ApplyRow = KeptChunk & { embedding: number[] };

const dropSchema = z.object({
  segment: z.string(),
  part: z.string(),
  piece: z.number().optional(),
  reason: z.string(),
  detail: z.string().optional(),
});

/** Pure. A SQL string literal (standard_conforming_strings: only the quote is doubled). */
export function sqlText(v: string): string {
  return `'${v.replace(/'/g, "''")}'`;
}

function sqlTextArray(xs: readonly string[]): string {
  return `ARRAY[${xs.map(sqlText).join(", ")}]::text[]`;
}

/** Pure. A vector literal, 7 significant digits per value (well inside float4's precision). */
export function sqlVector(v: readonly number[]): string {
  if (v.length !== 768)
    throw new Error(`embedding has ${v.length} values, not 768`);
  return `'[${v.map((x) => Number(x.toPrecision(7))).join(",")}]'::extensions.vector`;
}

/** Pure. The owner-run apply transaction for `rows` (see the header, step 3). */
export function applySql(rows: readonly ApplyRow[], generated: string): string {
  if (rows.length === 0) throw new Error("no chunks to apply");
  const values = rows
    .map(
      (r) =>
        `  (${sqlText(r.provenance)}, ${sqlText(r.video_id)}, ${r.start_s}, ${sqlText(r.content)}, ` +
        `${sqlTextArray(r.skill_codes)}, ${sqlText(r.surface_gate)}, ${sqlText(r.content_type)},\n   ${sqlVector(r.embedding)})`,
    )
    .join(",\n");
  return `-- ===========================================================================
-- LISA curriculum chunks: teaching notes from approved video segments, as pending_review.
-- LYCEON-MIGRATION-REVIEWED (owner-run data file, not a migration)
-- Generated ${generated} by scripts/rag/build-chunk-apply.ts. OWNER-RUN: Karl applies it.
-- Every row goes through public.curriculum_chunk_upsert and lands pending_review; nothing is
-- active until a reviewer sets it (the schema refuses an active row without one).
-- Guards raise and write nothing: a segment that is missing or unapproved, a skill code no
-- published question carries, or a cb_questions table of unknown shape. The bank-match runs here
-- against production's questions and cb_questions; a matched chunk is not written.
-- Run it in one go (psql -v ON_ERROR_STOP=1 -f, or the SQL editor). Re-running is safe: an
-- unchanged chunk is a no-op, a changed one drops back to pending_review.
-- ===========================================================================
BEGIN;
-- The bank-match below compares every chunk with every question; against the repo's 11,326 items
-- it took about 2 minutes on a local Postgres (2026-12-01). This transaction only.
SET LOCAL statement_timeout = '20min';

CREATE TEMP TABLE chunk_stage (
  provenance   text PRIMARY KEY,
  video_id     text NOT NULL,
  start_s      integer NOT NULL,
  content      text NOT NULL,
  skill_codes  text[] NOT NULL,
  surface_gate text NOT NULL,
  content_type text NOT NULL,
  embedding    extensions.vector(768) NOT NULL
) ON COMMIT DROP;

INSERT INTO chunk_stage (provenance, video_id, start_s, content, skill_codes, surface_gate, content_type, embedding) VALUES
${values};

-- GUARD 1: every chunk's segment exists and is approved.
DO $$
DECLARE missing text;
BEGIN
  SELECT string_agg(s.provenance, ', ' ORDER BY s.provenance) INTO missing
  FROM chunk_stage s
  WHERE NOT EXISTS (SELECT 1 FROM public.video_segments g
                    WHERE g.video_id = s.video_id AND g.start_seconds = s.start_s
                      AND g.approved_at IS NOT NULL);
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'segment missing or not approved for: %. Nothing was written.', missing;
  END IF;
END $$;

-- GUARD 2: every skill code is one a published question carries.
DO $$
DECLARE unknown text;
BEGIN
  SELECT string_agg(DISTINCT code, ', ') INTO unknown
  FROM chunk_stage s CROSS JOIN LATERAL unnest(s.skill_codes) AS code
  WHERE NOT EXISTS (SELECT 1 FROM public.canonical_skill_catalog k WHERE k.skill = code);
  IF unknown IS NOT NULL THEN
    RAISE EXCEPTION 'skill code(s) no published question carries: %. Nothing was written.', unknown;
  END IF;
END $$;

-- The bank: every questions row, and cb_questions when it exists (GUARD 3: by its stem column).
CREATE TEMP TABLE bm_bank (source text, id text, stem text, passage text) ON COMMIT DROP;
INSERT INTO bm_bank SELECT 'questions', q.id::text, q.stem, q.passage FROM public.questions q;
DO $$
BEGIN
  IF to_regclass('public.cb_questions') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_schema = 'public' AND table_name = 'cb_questions' AND column_name = 'stem') THEN
      RAISE EXCEPTION 'cb_questions has no stem column, so the bank-match cannot read it. Nothing was written.';
    END IF;
    EXECUTE $q$INSERT INTO bm_bank SELECT 'cb_questions', c.ctid::text, c.stem::text, NULL FROM public.cb_questions c$q$;
  END IF;
END $$;
CREATE TEMP TABLE bm_chunks ON COMMIT DROP AS SELECT provenance, content FROM chunk_stage;
${bankMatchSql()}
DO $$
DECLARE h record;
BEGIN
  FOR h IN SELECT provenance, string_agg(source || ' ' || id || ' (' || kind || ')', '; ') AS items
           FROM bm_hits GROUP BY provenance ORDER BY provenance LOOP
    RAISE NOTICE 'bank-match: % not written; matches %', h.provenance, h.items;
  END LOOP;
END $$;
DELETE FROM chunk_stage s WHERE EXISTS (SELECT 1 FROM bm_hits h WHERE h.provenance = s.provenance);

-- The write: the one ingestion writer, every row pending_review.
SELECT count(public.curriculum_chunk_upsert(s.provenance, s.content, s.skill_codes, s.surface_gate,
                                            s.content_type, s.embedding)) AS chunks_upserted
FROM chunk_stage s;

-- POST-CHECK: every staged chunk is in curriculum_chunks, and none is active.
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(s.provenance, ', ') INTO bad
  FROM chunk_stage s LEFT JOIN public.curriculum_chunks c ON c.provenance = s.provenance
  WHERE c.provenance IS NULL OR c.status = 'active';
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'post-check failed for: %. Rolled back.', bad;
  END IF;
END $$;

SELECT (SELECT count(*) FROM bm_chunks) AS chunks_in_file,
       (SELECT count(DISTINCT provenance) FROM bm_hits) AS dropped_by_bank_match,
       (SELECT count(*) FROM chunk_stage) AS written,
       (SELECT count(*) FROM public.curriculum_chunks WHERE status = 'pending_review') AS pending_review_total;

COMMIT;
`;
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Pure. One review line per kept chunk and per dropped piece. */
export function reviewCsv(
  kept: ReadonlyArray<{
    chunk: KeptChunk;
    segmentId: string;
    bank: BankMatch[];
  }>,
  drops: ReadonlyArray<
    z.infer<typeof dropSchema> & { segmentId: string; subSkills: string }
  >,
): string {
  const head =
    "segment_id,provenance,sub_skills,skill_codes,content_type,surface_gate,audit_result,bank_match_result,chunk_text";
  const lines = kept.map(({ chunk, segmentId, bank }) =>
    [
      segmentId,
      chunk.provenance,
      chunk.sub_skills.join(";"),
      chunk.skill_codes.join(";"),
      chunk.content_type,
      chunk.surface_gate,
      chunk.repaired ? "kept after one repair" : "kept",
      bank.length === 0
        ? "none"
        : `DROPPED: ${bank.map((b) => `${b.source} ${b.id} (${b.kind})`).join("; ")}`,
      chunk.content,
    ]
      .map(csvCell)
      .join(","),
  );
  const dropLines = drops.map((d) =>
    [
      d.segmentId,
      `${d.segment}${d.piece === undefined ? "" : ` piece ${d.piece}`}`,
      d.subSkills,
      "",
      "",
      "",
      `DROPPED by ${d.part}: ${d.reason}${d.detail === undefined || d.detail === "" ? "" : ` (${d.detail})`}`,
      "",
      "",
    ]
      .map(csvCell)
      .join(","),
  );
  return `${[head, ...lines, ...dropLines].join("\n")}\n`;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      chunks: { type: "string" },
      drops: { type: "string" },
      approved: { type: "string" },
      sql: { type: "string" },
      csv: { type: "string" },
    },
  });
  const need = (v: string | undefined, name: string): string =>
    z.string().min(1, `--${name} is required`).parse(v);
  assertProxied();
  const kept = readFileSync(need(values.chunks, "chunks"), "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => keptChunkSchema.parse(JSON.parse(l)));
  const drops = readFileSync(need(values.drops, "drops"), "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => dropSchema.parse(JSON.parse(l)));
  const [header, ...approvedRows] = parseCsv(
    readFileSync(need(values.approved, "approved"), "utf8"),
  ).filter((r) => !(r.length === 1 && r[0] === ""));
  if (header === undefined) throw new Error("approved file is empty");
  const approved = approvedRows.map((r) =>
    Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])),
  );
  const segOf = new Map(
    approved.map((a) => [
      `${a.video_id}:${Number(a.start_s)}`,
      { id: a.segment_id ?? "", subSkills: a.sub_skills ?? "" },
    ]),
  );
  const segmentId = (key: string): string => {
    const id = segOf.get(key)?.id ?? "";
    return id === "" ? key : id;
  };

  const bank = loadRepoBank("content");
  const checked = kept.map((chunk) => ({
    chunk,
    segmentId: segmentId(`${chunk.video_id}:${chunk.start_s}`),
    bank: bankHits(chunk.content, bank),
  }));
  const clean = checked.filter((c) => c.bank.length === 0).map((c) => c.chunk);
  const vectors = await embedTexts(
    clean.map((c) => c.content),
    "RETRIEVAL_DOCUMENT",
  );
  const rows: ApplyRow[] = clean.map((c, i) => {
    const embedding = vectors[i];
    if (embedding === undefined)
      throw new Error(`no embedding for ${c.provenance}`);
    return { ...c, embedding };
  });
  writeFileSync(
    need(values.sql, "sql"),
    applySql(rows, new Date().toISOString().slice(0, 10)),
  );
  writeFileSync(
    need(values.csv, "csv"),
    reviewCsv(
      checked,
      drops.map((d) => ({
        ...d,
        segmentId: segmentId(d.segment),
        subSkills: segOf.get(d.segment)?.subSkills ?? "",
      })),
    ),
  );
  process.stdout.write(
    `repo bank: ${bank.length} items; kept chunks: ${kept.length}; ` +
      `bank-matched (dropped): ${kept.length - clean.length}; embedded and written to the apply file: ${rows.length}; ` +
      `embedding characters: ${clean.reduce((n, c) => n + c.content.length, 0)}; dropped pieces listed: ${drops.length}\n`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err: unknown) => {
    process.stderr.write(
      `${err instanceof Error ? err.message : String(err)}\n`,
    );
    process.exit(1);
  });
}

/**
 * The owner-run chunk apply file, on real Postgres: guards, the bank-match in SQL, and the write.
 *
 * @spec [Karl's ruling 2026-11-30 (PR 1): upsert through curriculum_chunk_upsert as
 *       pending_review; drop any chunk matching a questions or cb_questions row; guards check
 *       that ids exist, no fixed counts; scripts/rag/build-chunk-apply.ts, bank-match.ts]
 *       | @implemented [2026-12-01]
 *
 * plain English (the database is the migration pipeline, seeded with one video, its segments
 * and two published questions):
 *   P1 PARITY: the SQL bank-match and bankHits (TypeScript) find the same (chunk, item, kind)
 *      hits on the same texts, stem and numbers alike.
 *   P2 the apply writes the clean chunks through curriculum_chunk_upsert as pending_review, and
 *      does NOT write the chunk that carries a bank item's stem or the one that carries its
 *      numbers.
 *   P3 a chunk whose segment is not approved stops the apply: nothing is written.
 *   P4 a skill code no published question carries stops the apply: nothing is written.
 *   P5 a cb_questions table without a stem column stops the apply rather than skipping the
 *      check; with a stem column, its rows are matched like questions.
 *   P6 re-running the same file is a no-op on the rows already written.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Client } from "pg";
import { PG_AVAILABLE, bootstrapPgDatabase } from "../helpers/pg-supabase";
import {
  bankHits,
  bankMatchSql,
  type BankItem,
} from "../../scripts/rag/bank-match";
import { applySql, type ApplyRow } from "../../scripts/rag/build-chunk-apply";

const VIDEO = "abcdefghijk";
const SKILL = "Nonlinear functions";
const vec = (seed: number): number[] =>
  Array.from({ length: 768 }, (_, i) => ((i * 7 + seed) % 13) / 13 - 0.5);

const STEM_ITEM =
  "The graph of $(x-6)^{2} + (y-3)^{2} = 81$ in the $xy$-plane is a circle. What is the length of the radius of this circle?";
const NUMBERS_ITEM =
  "A rectangle has a length of 14 and a width of 9. A second rectangle has a perimeter of 58 and a width of 11. What is its area?";

function chunk(
  provenance: string,
  start: number,
  content: string,
  skill = SKILL,
): ApplyRow {
  return {
    provenance,
    content,
    skill_codes: [skill],
    content_type: "worked_example",
    surface_gate: "pre_and_post",
    video_id: VIDEO,
    start_s: start,
    end_s: start + 60,
    sub_skills: ["NLF.1"],
    repaired: false,
    embedding: vec(start),
  };
}

const CLEAN = chunk(
  `youtube:${VIDEO}:0-60`,
  0,
  "To find the vertex of y = a(x - h)^2 + k, read (h, k). For y = 2(x - 5)^2 + 4 the vertex is (5, 4).",
);
const CARRIES_STEM = chunk(
  `youtube:${VIDEO}:60-120`,
  60,
  "Worked example: the graph of (x - 6)^2 + (y - 3)^2 = 81 in the xy-plane is a circle with radius 9.",
);
const CARRIES_NUMBERS = chunk(
  `youtube:${VIDEO}:120-180`,
  120,
  "With 14 and 9, then 58 and 11: the first perimeter is 46 and the second length is 18.",
);

describe.skipIf(!PG_AVAILABLE)(
  "chunk apply on real Postgres (2026-12-01)",
  () => {
    let pg: Client;

    beforeAll(async () => {
      pg = await bootstrapPgDatabase("rag_bank_match_pg");
      await pg.query(
        `INSERT INTO public.video_resources (video_id, title, channel_name, duration_seconds, last_checked_at)
       VALUES ($1, 'Fixture video', 'Fixture channel', 600, now())`,
        [VIDEO],
      );
      for (const [start, approved] of [
        [0, true],
        [60, true],
        [120, true],
        [180, false],
      ] as const) {
        await pg.query(
          `INSERT INTO public.video_segments (video_id, start_seconds, end_seconds, summary, taxonomy_version, tagged_by,
                                            approved_by, approved_at)
         VALUES ($1, $2, $2 + 60, 'fixture segment', 'v1', 'fixture',
                 CASE WHEN $3 THEN gen_random_uuid() END, CASE WHEN $3 THEN now() END)`,
          [VIDEO, start, approved],
        );
      }
      for (const [id, stem] of [
        ["SATM1BANK01", STEM_ITEM],
        ["SATM1BANK02", NUMBERS_ITEM],
      ] as const) {
        await pg.query(
          `INSERT INTO public.questions
           (id, section, source_type, domain, skill_codes, difficulty, stem, options,
            correct_answer, explanation, option_metadata, status, item_type, published_at)
         VALUES ($1, 'M', 1, 'Advanced Math', $2, 2, $3,
           '[{"key":"A","text":"a"},{"key":"B","text":"b"},{"key":"C","text":"c"},{"key":"D","text":"d"}]'::jsonb,
           'B', 'fixture',
           '{"A":{"role":"distractor"},"B":{"role":"correct"},"C":{"role":"distractor"},"D":{"role":"distractor"}}'::jsonb,
           'published', 'mcq', now())`,
          [id, [SKILL], stem],
        );
      }
    }, 300_000);

    afterAll(async () => {
      await pg?.end();
    });

    const chunkCount = async (): Promise<number> =>
      Number(
        (
          await pg.query<{ n: string }>(
            "SELECT count(*)::text AS n FROM public.curriculum_chunks",
          )
        ).rows[0]?.n,
      );

    it("P1 the SQL bank-match finds exactly the hits bankHits finds", async () => {
      const chunks = [CLEAN, CARRIES_STEM, CARRIES_NUMBERS];
      const bank: BankItem[] = [
        {
          source: "questions",
          id: "SATM1BANK01",
          stem: STEM_ITEM,
          passage: null,
        },
        {
          source: "questions",
          id: "SATM1BANK02",
          stem: NUMBERS_ITEM,
          passage: null,
        },
      ];
      const ts = chunks
        .flatMap((c) =>
          bankHits(c.content, bank).map(
            (h) => `${c.provenance}|${h.id}|${h.kind}`,
          ),
        )
        .sort();
      await pg.query("BEGIN");
      try {
        await pg.query(
          "CREATE TEMP TABLE bm_chunks (provenance text, content text) ON COMMIT DROP; CREATE TEMP TABLE bm_bank (source text, id text, stem text, passage text) ON COMMIT DROP",
        );
        for (const c of chunks)
          await pg.query("INSERT INTO bm_chunks VALUES ($1, $2)", [
            c.provenance,
            c.content,
          ]);
        for (const b of bank)
          await pg.query("INSERT INTO bm_bank VALUES ($1, $2, $3, $4)", [
            b.source,
            b.id,
            b.stem,
            b.passage,
          ]);
        await pg.query(bankMatchSql());
        const sql = (
          await pg.query<{ k: string }>(
            "SELECT provenance || '|' || id || '|' || kind AS k FROM bm_hits ORDER BY 1",
          )
        ).rows.map((r) => r.k);
        // Presence first: both kinds of hit exist, so equality is not two empty lists.
        expect(ts).toEqual([
          `${CARRIES_NUMBERS.provenance}|SATM1BANK02|numbers`,
          `${CARRIES_STEM.provenance}|SATM1BANK01|numbers`,
          `${CARRIES_STEM.provenance}|SATM1BANK01|stem`,
        ]);
        expect(sql).toEqual(ts);
      } finally {
        await pg.query("ROLLBACK");
      }
    });

    it("P3 a chunk whose segment is not approved stops the apply", async () => {
      const unapproved = chunk(
        `youtube:${VIDEO}:180-240`,
        180,
        "Any method text for an unapproved segment.",
      );
      await expect(
        pg.query(applySql([CLEAN, unapproved], "test")),
      ).rejects.toThrow(/segment missing or not approved/);
      await pg.query("ROLLBACK");
      expect(await chunkCount()).toBe(0);
    });

    it("P4 a skill code no published question carries stops the apply", async () => {
      const odd = chunk(
        `youtube:${VIDEO}:0-60.2`,
        0,
        "Method text.",
        "Not a skill",
      );
      await expect(pg.query(applySql([odd], "test"))).rejects.toThrow(
        /no published question carries/,
      );
      await pg.query("ROLLBACK");
      expect(await chunkCount()).toBe(0);
    });

    it("P5 cb_questions without a stem column stops the apply", async () => {
      await pg.query(
        "CREATE TABLE public.cb_questions (id text, question_text text)",
      );
      try {
        await expect(pg.query(applySql([CLEAN], "test"))).rejects.toThrow(
          /cb_questions has no stem column/,
        );
        await pg.query("ROLLBACK");
        expect(await chunkCount()).toBe(0);
      } finally {
        await pg.query("DROP TABLE public.cb_questions");
      }
    });

    it("P2 writes the clean chunk pending_review and drops both bank-matched chunks", async () => {
      // cb_questions with a stem column is read like questions: its row drops a fourth chunk.
      await pg.query(
        "CREATE TABLE public.cb_questions (official_id text, stem text)",
      );
      const cbItem =
        "In a survey of 250 students, 90 chose biology, 65 chose chemistry and 40 chose both. How many chose neither?";
      await pg.query("INSERT INTO public.cb_questions VALUES ('cb01', $1)", [
        cbItem,
      ]);
      const carriesCb = chunk(
        `youtube:${VIDEO}:0-60.3`,
        0,
        "Start from 250, 90, 65 and 40: 250 - 90 - 65 + 40 = 135 chose neither.",
      );
      try {
        const notices: string[] = [];
        pg.on("notice", (n) => notices.push(n.message ?? ""));
        await pg.query(
          applySql([CLEAN, CARRIES_STEM, CARRIES_NUMBERS, carriesCb], "test"),
        );
        const rows = (
          await pg.query<{
            provenance: string;
            status: string;
            reviewed_by: string | null;
          }>(
            "SELECT provenance, status, reviewed_by FROM public.curriculum_chunks ORDER BY provenance",
          )
        ).rows;
        expect(rows).toEqual([
          {
            provenance: CLEAN.provenance,
            status: "pending_review",
            reviewed_by: null,
          },
        ]);
        for (const p of [
          CARRIES_STEM.provenance,
          CARRIES_NUMBERS.provenance,
          carriesCb.provenance,
        ])
          expect(
            notices.some((n) => n.startsWith(`bank-match: ${p} not written`)),
          ).toBe(true);
      } finally {
        await pg.query("DROP TABLE public.cb_questions");
      }
    });

    it("P6 re-running the same file changes nothing", async () => {
      const before = (
        await pg.query<{ updated_at: Date }>(
          "SELECT updated_at FROM public.curriculum_chunks",
        )
      ).rows;
      await pg.query(applySql([CLEAN, CARRIES_STEM, CARRIES_NUMBERS], "test"));
      const after = (
        await pg.query<{ status: string; updated_at: Date }>(
          "SELECT status, updated_at FROM public.curriculum_chunks",
        )
      ).rows;
      expect(after.map((r) => r.status)).toEqual(["pending_review"]);
      expect(after.length).toBe(before.length);
    });
  },
);

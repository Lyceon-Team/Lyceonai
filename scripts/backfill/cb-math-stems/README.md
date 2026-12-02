# CB Math Stems + Options: official-PDF-authoritative backfill

Rebuilds `public.cb_questions` (section `'M'`) **stem**, **options** and **item_type** from the official
College Board PDFs, keyed by the 8-hex Question ID (`cb_questions.id`). Companion to the explanation
backfill in `scripts/backfill/cb-math-explanations/` (PR #1552). After both apply, every id's stem,
options, answer and explanation come from the same official page.

Brief: Karl, 2026-12-01 ("OCR CB Math STEMS + OPTIONS"). Read-only on prod: **Karl applies the SQL. No agent ran any write.**

## Contents

| Path | What |
|---|---|
| `ndjson/*.ndjson` | 57 shards (one per source PDF), 1,678 lines: `{id, source_pdf, page, item_type, stem, options, [answer_ocr]}` |
| `stems_update_01.sql`, `stems_update_02.sql` | 1,618 idempotent `UPDATE`s (1,120 + 498), each file `BEGIN`/`COMMIT`, < 500 KB |
| `stems_insert_pdf_only_HOLD.sql` | **HOLD.** 60 `INSERT … ON CONFLICT (id) DO NOTHING` for official ids absent from prod |
| `stem_classification.csv` | `id, verdict, prod_answer, pdf_answer, detail` for all 1,678 ids |
| `figures_needed.csv` | 271 ids whose stem or options contain `[FIGURE]` (need image assets) |
| `tools/` | Render, assemble, validate, signature, SQL-generator scripts and the agent instructions used |

## How to apply (Karl)

```
psql "$DATABASE_URL" -f stems_update_01.sql   # expect: UPDATE 1 × 1,120
psql "$DATABASE_URL" -f stems_update_02.sql   # expect: UPDATE 1 × 498
# only if approved:
psql "$DATABASE_URL" -f stems_insert_pdf_only_HOLD.sql   # expect: INSERT 0 1 × 60 (INSERT 0 0 on re-run)
```

Only `stem`, `options` and `item_type` change. `correct_answer`, `domain`, `cb_skill`, `difficulty` and
`explanation` are untouched by the UPDATE files. The INSERT file sets domain/skill/difficulty from the
PDF file name (strings verified against prod's existing vocabulary) and `correct_answer` from the PDF.
Its `explanation` is NULL because the #1552 backfill covers only ids already in prod.

## Output format

- Inline KaTeX only: `$...$` (no `$$`, no `\(...\)`), matching `public.questions` and #1552.
- Systems / multi-line equations: one `$...$` per line, joined by `\n`. Tables: one `$\begin{array}…\end{array}$` span.
- Money: `\$`. Thousands separators inside math: `{,}`.
- Figures (graphs, diagrams, scatterplots, geometric figures) are the token `[FIGURE]` and were never invented.
  An option that is itself a graph has the value `"[FIGURE]"` (11 ids). Tables are transcribed, not flagged.
- `SPR` items have `options: null`.

## Pipeline

1. **Render** (`tools/render.py`, PyMuPDF, 150 dpi). For each `Question ID` page the stem region is cropped
   from the `ID:` badge down to the `ID: xxxxxxxx Answer` banner, following onto the next page when the
   question spills over (8 ids span 2–3 pages). The Rationale and the Correct Answer line are excluded from the
   image, so contamination is impossible by construction. 3 ids appear twice in the PDFs (`dd3a910a`, `f8ff3249`,
   `c048055c`); the first copy is kept. 2 ids (`8784bc84`, `bb7c8186`) use a side-by-side layout and were re-cropped.
2. **OCR**: Haiku agents, 20 ids each (85 runs), following `tools/OCR_INSTRUCTIONS.md`.
3. **Assemble** (`tools/assemble.py`), with deterministic post-fixes:
   8 `\multicolumn` table headers (unsupported by KaTeX) → header text + empty cells;
   202 bare numeric options wrapped in `$…$`;
   answers for the 84 pages without a text `Correct Answer:` line: 14 MCQ letters read from the PDF text layer,
   1 read by hand (`40c09d66` = `7/6, 1.166, 1.167`), and the rest from the OCR of the Rationale's first sentence.
4. **Validate** (`tools/validate.mjs`). See the report below.
5. **Classify** against prod (`tools/sigs.py`). Normalized prose / digit / option hashes are compared inside a
   read-only `SELECT`, every transfer is checked with an input and output md5, and a semantic audit pass
   (`tools/JUDGE_INSTRUCTIONS.md`) covers every id the string checks called different.
6. **Generate SQL** (`tools/gen_sql.py`), then dry-run it on a throwaway local Postgres 16 with the prod column schema.

## Validation report

| Gate | Result |
|---|---|
| Pages processed | 1,889 math pages across 57 PDFs → 1,681 `Question ID` pages → **1,678 distinct ids** (208 spillover/no-ID pages skipped) |
| Coverage | **1,678 / 1,678** ids, one line each, 0 missing, 0 duplicates; every prod math id (1,618) is covered |
| KaTeX render (`katex.renderToString`, `throwOnError: true`, `\$` treated as escaped) | **0 failures** over every `$…$` span in every stem and option |
| Balanced `$`, no `$$` / `\(` | 0 failures |
| Contamination (`Rationale`, `Correct Answer`, `Question Difficulty`, `ID:`, `Question ID`) | **0** |
| Shape (MCQ has exactly A–D non-empty, SPR has `options: null`) | 0 failures |
| Answer-needed pages | 84 / 84 filled |
| Blind re-OCR (independent Haiku pass, seed 20261202) | **90 ids (5.4%)**: 88 identical after normalizing whitespace/`$`/braces; 2 rendering-equivalent (`‑` non-breaking hyphen vs `-`; `32°C` vs `$32^\circ\text{C}$`). **0 semantic mismatches** |
| SQL dry-run (local PG16, prod schema) | 1,618/1,618 rows updated; stem/options/item_type equal the NDJSON byte-for-byte; re-run leaves an identical table hash (idempotent); HOLD file inserts 60, then 0 on re-run |

## Stem-alignment classification (`stem_classification.csv`)

| Verdict | Count | Meaning |
|---|---:|---|
| ALIGNED | 1,044 | Same question. 497 hash-identical after normalization; the rest differ only in formatting (KaTeX spacing, `\text`, table layout). 240 of these have option text that differs only in formatting by hash and were not individually audited. |
| DEGRADED | 375 | **Same question, damaged prod stem.** Prod lost its math (e.g. `4e375d1f`: "How many meters are equivalent to centimeters?"), replaced the figure with a text description, or is a reworded copy. Tags stay valid; the stem must still be replaced. |
| SWAPPED | 139 | **Different question** stored under this id (e.g. `74c03c21`: stored `x + y = 130` system, official bus problem). Confirmed by the semantic audit. **Tags for these must be re-derived.** |
| UNCLEAR | 37 | String checks say different; the semantic audit could not confirm (mostly figure-only or table-stripped prod stems). Treat as SWAPPED for re-tagging, or review. |
| OPTIONS_DIFFER | 18 | Same stem, but the stored option values differ from the official ones. |
| REORDERED | 5 | Same stem, same option values, different order: `6fa1dc0f 7cab9fe1 95ed0b69 968e9e51 bd4d0e0c`. Prod `correct_answer` already matches the PDF letter, so the overwrite makes them consistent. |
| PDF_ONLY | 60 | Official id not in prod (the HOLD INSERT file). |

The overwrite SQL covers every prod id regardless of verdict. The PDF is authoritative.

### Prod answer defects found (not changed by this backfill)

29 prod `correct_answer` values disagree with the official PDF. All are prod-side data defects; none are swaps:

- **Empty (12):** `1e11190a 40c09d66 466b87e3 8193e8cd a391ed22 a8e6bd75 bf47ad54 bf5f80c6 c54b92a2 d1b66ae6 d675744f fb58c0db`
- **Truncated at the decimal point (12):** `07f2829b` 1→1.3, `100030d9` 2→2.5, `4f669597` 1→1.2, `54d93874` 2→2.6,
  `6a3fbec3` 4→4.5, `8e528129` 4→4.44, `a1fd2304` 1→1.5, `c362c210` 1→1.5, `cb58833c` 1→1.25, `e62cfe5f` 2→2.6,
  `f09097b1` 22→22.4, `fea831fc` 25→25.4
- **Prose instead of a value list (5):** `364a2d25 97e50fa2 a4f61d75 fcdf87b7` ("either 8 or 9" etc.), and `eeb4143c`, stored as just `either`

The official answers are in `pdf_answer` in the CSV. A separate fix is needed. SPR grading against a truncated key would mark correct answers wrong.

## Figures (`figures_needed.csv`)

271 ids contain `[FIGURE]` (260 in the stem; 11 with graph answer choices). 115 of them have a prod `assets` row, but
those rows hold text descriptions (e.g. `"Table shown"`), not images. Each row gives the source PDF and page to crop the
asset from. Until assets exist, these stems render the literal `[FIGURE]` token, so apply the stem UPDATEs for figure ids
together with the asset work, or accept the placeholder.

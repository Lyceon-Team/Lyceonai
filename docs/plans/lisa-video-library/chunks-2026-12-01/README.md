# Teaching-note chunks from the approved write-ups (2026-12-01)

Karl's ruling of 2026-11-30 approved the chunk steps for the existing write-ups only. The steps
run inside the existing $32 cap, which had about $7.83 left. The backfill of older segments stays
deferred. Plan of record:
`docs/plans/lisa-video-library/tagging-2026-11-22/teaching-notes-plan-2026-11-22.md`.

Nothing here is live. `curriculum_chunks` has 0 rows in production, and nothing reads it at
runtime until the reader PR (G1-2) lands and its flag is turned on. Every row this apply writes
is `pending_review`, and `curriculum_chunks_search` returns active rows only.

## What ran

All three commands run from the repo root; `D=docs/plans/lisa-video-library`, `C=$D/chunks-2026-12-01`.

```bash
# 1. the approved focused set
pnpm exec tsx scripts/rag/list-approved-writeups.ts --out $C/approved-focused.csv
#    → 187 write-ups; 116 approved focused (93 from the 2026-11-04 review, 23 from the 2026-11-22 approval)

# 2. the chunk steps (facts only), capped
NODE_USE_ENV_PROXY=1 pnpm exec tsx scripts/rag/chunk-segments.ts \
  --review $D/segments-gaps-2026-11-04-review.csv --writeups $D/writeups-2026-11-04.jsonl \
  --approved $C/approved-focused.csv --skip-delivery --out $C/segment-chunks --cap-usd 6.74
#    → segment-chunks-chunks.jsonl (74 kept), segment-chunks-drops.jsonl (19), segment-chunks.csv

# 3. bank-match, embed, write the apply file and the review CSV
NODE_USE_ENV_PROXY=1 pnpm exec tsx scripts/rag/build-chunk-apply.ts \
  --chunks $C/segment-chunks-chunks.jsonl --drops $C/segment-chunks-drops.jsonl \
  --approved $C/approved-focused.csv \
  --sql $C/apply-curriculum-chunks-2026-12-01.sql --csv $C/chunks-review-2026-12-01.csv
#    → repo bank: 11326 items; kept chunks: 74; bank-matched (dropped): 11;
#      embedded and written to the apply file: 63; embedding characters: 87726; dropped pieces listed: 19
```

**"The 175 write-ups".** The brief named the 175 write-ups. `writeups-2026-11-04.jsonl` has 187
lines: the 175 from gap-run pass 1, plus 12 from held videos. Only 116 of them are approved
_and_ focused. "Focused" means the write-up carries sub-skills; overview, mixed and clusters-only
write-ups are not. "Approved" means `approve=yes` in the 2026-11-04 review, or a segment-level
`approve` in the 2026-11-22 recommendations. The approval is matched on video and summary, and
an ambiguous match stops the script. The steps ran on those 116 and on nothing else.

## Spend: the cap held

|                                                                                                                      | USD                                 |
| -------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| cap left at start (per the brief)                                                                                    | 7.83                                |
| run 1: 25 recorded calls, then it crashed on one non-JSON reply                                                      | 0.5354                              |
| run 1: worst case for calls in flight that were billed but not recorded (4 × the largest per-call estimate, $0.1371) | ≤ 0.5485                            |
| run 2: cap passed to the script (7.83 − 0.5354 − 0.5485)                                                             | 6.74                                |
| run 2: 266 calls, recorded in the spend ledger                                                                       | 6.6759                              |
| **total spent**                                                                                                      | **7.2113 recorded; at most 7.7598** |
| **left in the $32 cap**                                                                                              | **between $0.07 and $0.62**         |

Run 2 by stage: rewrite $2.663, audit $2.334, example check $1.672, rewrite repair $0.295, audit
repair $0.247. The embeddings were 87,726 characters of text-embedding-005, which costs a
fraction of a cent.

Run 1 lost its spend record because one failed call ended the run. Two fixes went into
`chunk-segments.ts`. A failed call is now a `call_failed` drop for that segment, not a crash.
Every call also appends to `<cache>/segment-chunks/<version>/ledger.jsonl` in a `finally`, so
spend is recorded even when the call fails. Run 2 had no `call_failed` drops.

**The cap stopped the run.** 23 of the 116 segments were not reached:

```
lWth7s-y1mY:0  lX6PHDbk8KQ:51  o1RgjrbhLwA:62  oD8ocr2Q5A4:44  oD8ocr2Q5A4:112  oGVdxN0STJo:115
oGVdxN0STJo:335  oXnV75ybjRU:0  pj4nCppTeZw:0  pueKfLSw-xw:108  rEfEtStTJiA:0  rEfEtStTJiA:103
rRHhfjxRImY:0  rRHhfjxRImY:76  rRHhfjxRImY:110  rVC9Dy6Cgn4:237  rYBAIbGVDVg:108  rYBAIbGVDVg:337
x16CyJHMdno:24  x16CyJHMdno:60  yTtNjEEoOH8:17  yTtNjEEoOH8:49  yTtNjEEoOH8:95
```

Re-running with a new cap picks these up from the call cache without paying again for the 93
segments already done. That needs Karl's approval for more spend.

## Results

|                                | count                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| segments reached               | 93                                                                                                           |
| chunks kept by the facts audit | 74 (71 first time, 3 after one repair)                                                                       |
| dropped by the facts audit     | 19: skill outside the segment 9, unfaithful 5, self-contradictory 3, cannot stand alone 1, starts mid-idea 1 |
| dropped by the bank-match      | 11                                                                                                           |
| **in the apply file**          | **63**, all `pending_review`                                                                                 |

Of the 74 kept: 60 are `textbook` and 14 `strategy`; 73 are `pre_and_post` and 1 `post_only`.

The delivery pass was skipped (`--skip-delivery`), and `segment-chunks-delivery.jsonl` is
empty. Delivery notes never enter the chunk text.

## The bank-match check

The rule: no chunk may carry the answer to an item a student might see. A chunk is dropped if
its text carries a bank item's stem or that item's numbers. Code: `scripts/rag/bank-match.ts`,
TypeScript `bankHits` and the set-based `bankMatchSql`.

Text is normalised first: NFKC, lowercase, and every run of characters outside `[a-z0-9]`
becomes one space.

- **Stem match.** Either of these windows of the item's stem or passage appears in the chunk,
  word for word:
  - an 8-word window that holds at least 2 distinct distinctive numbers. Distinctive means any
    number except 0, 1, 2 and 3.
  - any 12-word window.
- **Numbers match.** The item's ordered number sequence is a contiguous run of the chunk's
  number sequence. Repeats are kept. The item needs at least 4 numbers, and at least 2 of them
  must be distinct distinctive values. Numbers are canonical, so `1,250.50` is `1250.5` and
  `3.0` is `3`.

**Measured.** The first rule dropped 59 of the 74 chunks. Nearly all of those drops were on
boilerplate ("the function f is defined by f x x") or on small number sets such as {2, 3, 5}.
Requiring distinctive numbers and an ordered run removed those false matches:

| numbers rule                             | chunks dropped |
| ---------------------------------------- | -------------- |
| set of ≥ 3 numbers                       | 45             |
| ordered run of ≥ 4 numbers (first draft) | 27             |
| ordered run of ≥ 5 numbers               | 14             |
| **final rule (above)**                   | **11**         |

The 11 drops were read by hand. They include genuine carries: a CB item's vertex (9, −14)
reached through its own numbers, and CB stems quoted almost word for word. The per-chunk hits
are in the review CSV's `bank_match_result` column.

**Two banks.** The builder checked the repo bank: 11,326 items, made of authored
`content/**/*.ndjson` items and the College Board OCR corpus in `content/official-corpus`. The
apply file checks again **at apply time** against `public.questions` (stem and passage), so an
item that exists only in production is covered too. It also checks `cb_questions`, which no
migration creates today. If `cb_questions` exists without a `stem` column, the apply stops
rather than skip the check. If it has one, its rows are matched like `questions`.

**SQL agrees with TypeScript.** On the real 74 chunks against the repo bank, TypeScript found
13 hits and SQL found 13. The hits were identical and dropped the same 11 chunks. TypeScript took
91 s; SQL took 128 s over 11,326 items, which is why the apply sets a 20-minute statement
timeout.

## Applying (owner-run)

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f docs/plans/lisa-video-library/chunks-2026-12-01/apply-curriculum-chunks-2026-12-01.sql
```

The file is one transaction (`BEGIN … COMMIT`). Guards check that ids exist; no count is fixed:

1. Every chunk's segment exists in `video_segments`, keyed by (video_id, start_seconds), and has
   `approved_at` set. Otherwise: `segment missing or not approved`.
2. Every skill code is carried by a published question (`canonical_skill_catalog`). Otherwise:
   `no published question carries …`. No taxonomy id is created, renamed or superseded.
3. `cb_questions`, if it exists, has a `stem` column. Otherwise: `cb_questions has no stem
column`.
4. The bank-match runs in SQL. Each hit raises a `NOTICE` (`bank-match: <provenance> not
written …`), and the chunk is removed from the stage.
5. Every remaining chunk is written through `curriculum_chunk_upsert(...)`, so it lands
   `pending_review`.
6. Post-check: every staged chunk is present and none is active.

A summary row reports how many chunks were upserted and how many are pending. Re-running the
file changes nothing.

**Local run** against the full migration pipeline: run 1 exit 0 in 8 s, with `chunks_upserted
63`, `pending_review 63`, and `reviewed_by` null on all 63. Run 2 gave the same result.

## Review, then activation

`chunks-review-2026-12-01.csv` holds one row per chunk: kept, dropped by the audit, or dropped by
the bank-match. Its columns are `segment_id, provenance, sub_skills, skill_codes, content_type,
surface_gate, audit_result, bank_match_result, chunk_text`. `segment_id` is the production uuid
where the 2026-11-22 approvals give it; otherwise it is `video_id:start`.

A chunk becomes readable only when a reviewer sets it `active` with `reviewed_by` and
`reviewed_at`; the table's CHECK enforces both. This PR does not activate anything.

**Sub-skills.** `curriculum_chunks` has no sub-skill column, so each chunk's sub-skills are
recorded in the review CSV, and the chunk is filtered at runtime by its skill codes.

## Rules kept

- **Our words, never creator transcripts.** `chunk-segments.ts` sends the video to Gemini and
  writes Lyceon's own notes, which the facts audit checks against the video. No transcript is
  fetched.
- **R-4.** `scripts/rag/.cache/` holds only `segment-chunks/`, and
  `find scripts/rag/.cache -iname '*transcript*'` returns nothing.
- **Delivery notes** are kept out of the chunk text, and the delivery pass was skipped.
- **No fixed counts** in the guards. **No taxonomy id is superseded.**

## Tests

- `tests/ci/rag-bank-match.test.ts` B1–B6: the rule, including the false matches it no longer
  makes.
- `tests/ci/rag-approved-writeups.test.ts` A1–A4: which write-ups qualify.
- `tests/ci/rag-bank-match.pg.ci.test.ts` P1–P6, on real Postgres in CI's pg job:
  - P1: SQL and TypeScript agree.
  - P2: clean chunks are written `pending_review`, and stem-, numbers- and cb-matched chunks are
    dropped with a notice.
  - P3: an unapproved segment stops the apply.
  - P4: an unknown skill stops it.
  - P5: `cb_questions` without a stem column stops it.
  - P6: re-running is a no-op.

Five plants each turned a test red:

| plant                            | test that failed |
| -------------------------------- | ---------------- |
| TS numbers rule removed          | B2               |
| TS distinctiveness removed       | B3               |
| SQL delete of bank hits removed  | P2, P6           |
| guard 1's approval check removed | P3               |
| guard 2 removed                  | P4               |

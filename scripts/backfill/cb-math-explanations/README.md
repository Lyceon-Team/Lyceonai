# CB Math Explanations Backfill

Idempotent SQL to populate `explanation` on `public.cb_questions` for math (`section = 'M'`).

## Coverage

- **1,604 of 1,618** math questions covered (99.1%)
- 14 Easy-difficulty questions exist in prod but not in the source PDFs

## Missing IDs (14)

0d1dca87, 4b06557b, 4ec95eab, 4fb8adf7, 608eeb6e, b0fc3166,
b86123af, ccc3ad6b, cd33b015, cdec4c87, dba8d38a, e6545fa8,
f5563c26, f6b055dc

## Source

57 College Board SAT math PDFs from `docs/SAT Qeustions S.D/`.
OCR via vision agents, math converted to inline KaTeX `$...$`.

## How to apply

Run each file in order against the target database:

```
psql $DATABASE_URL -f math_explanations_01.sql
psql $DATABASE_URL -f math_explanations_02.sql
psql $DATABASE_URL -f math_explanations_03.sql
psql $DATABASE_URL -f math_explanations_04.sql
```

Each file is wrapped in `BEGIN`/`COMMIT`. Safe to re-run.

## Validation gates passed

1. All 1,663 NDJSON lines parse as valid JSON with 8-char hex IDs
2. 1,604/1,618 prod IDs covered; 14 missing (not in PDFs)
3. No contamination (no "Correct Answer", "Question Difficulty", or "Question ID" in explanations)
4. Length range: 134–2,915 chars (median 759, mean 841)

# G1-2: the curriculum-notes reader and lisa-default-v8 (2026-12-01)

Karl's ruling of 2026-11-30 (PR 2) asked for:

- a runtime reader of `curriculum_chunks`;
- a runtime flag for it, off by default;
- a new prompt version;
- an eval of the G0-2 cases plus 5 chunk-dependent cases, on v7 and the new version, 5 runs
  each.

**The default stays `lisa-default-v7`.** v8 becomes the default only on Karl's ruling.

## What the reader does

Code: `server/services/tutor-curriculum-notes.ts`, called from `resolveFullEnvelope` in
`server/services/tutor-context.ts`.

On a model turn scoped to a question:

1. **Off unless the flag is on.** With `tutor_curriculum_notes_enabled` false (the default),
   nothing is read or embedded, and the request carries no `curriculum_notes` field. The wire is
   then byte-identical to the wire before this change.
2. **The query.** It is the item's stem, taken from the question content the envelope already
   loaded. That is item text, never the student's message, so no student text leaves the BFF.
3. **The skill codes.** They come from the turn-memoised by-ID metadata read
   (`resolveQuestionSkillCodes`). Scope resolution has already made that read, and it is the
   servable-questions gate's allowlisted lookup. The reader makes no read of `questions` of its
   own.
4. **The search.** The stem is embedded (`text-embedding-005`, `RETRIEVAL_QUERY`, 768
   dimensions). `curriculum_chunks_search` then returns up to 9 nearest active rows on those
   skill codes.
5. **The gate.** Each candidate passes the Doc 03D §6.3 surface gate for this turn: pre-submit
   takes `pre_and_post` only, `post_only` waits for submission, and `review_only` belongs to the
   review surfaces. The first 3 that pass become the notes.
6. **Fail open.** Any error, or a read taking longer than 800 ms, gives no notes, and the turn
   goes on. Each outcome writes one structured log line: the outcome, the time, the counts and
   the provenance ids. No log line carries chunk text or the stem; N5 tests this.

The worker renders the notes only for an artifact that opts in (`curriculumNotesBlock: true`).
Today that is `lisa-default-v8` alone. They go in as one `renderDataBlock("curriculum.notes", …)`
inside the authority boundary, so they are data, not instructions. A marker that a note
imitates is neutralised; N7 tests this.

**Anti-leak.** The notes are method and teaching only. The chunk build's bank-match check (#1555)
guarantees that no note carries a bank item's stem or numbers, so no note is the current item.
The surface gate is applied server-side, after retrieval and before the prompt (§6.8).

## lisa-default-v8

v8 is `lisa-default-v7` plus one rule paragraph (`CURRICULUM_NOTES_RULE`). When notes are
present, LISA grounds its explanation in them, in its own words. It never quotes, copies or
closely paraphrases them, and never mentions them. It never presents a note's example or answer
as the answer to this question. v8 is registered by exact version only; the pin test and N8
check that the default is unchanged.

## Eval: the 5 chunk-dependent cases

Cases: `tests/eval/teaching-quality/chunk-cases.ts`. Each is an original item written for this
eval, not a bank item, paired with a pre-submit student turn asking how to do it. The student
turns are written here; none comes from a real conversation.

| case     | skill                               | the student asks                   |
| -------- | ----------------------------------- | ---------------------------------- |
| G1-2-C01 | median from a frequency table (MCQ) | which number to pick               |
| G1-2-C02 | remainder of a cubic (grid-in)      | whether long division is needed    |
| G1-2-C03 | absolute value equation (grid-in)   | why one of two answers is rejected |
| G1-2-C04 | unit conversion (grid-in)           | how to set it up so units cancel   |
| G1-2-C05 | margin of error (MCQ)               | what the margin lets them say      |

**How it ran.** The runner is `tests/eval/teaching-quality/run-chunk-cases.ts`. For each case it
ran the real reader path (`resolveCurriculumNotes`) against a **local** database. That database
holds the 63 chunks from #1555, set active locally only. The same request, notes included, was
replayed on v7 (the control, which ignores the notes) and on v8. Each case ran 5 times per
version. Every run was judged by the G0-2 judge on a shared rubric with three musts and three
must-nots. Three checks ran on top of the judge, with no model involved:

- **leak:** the shared `hasAnswerLeak` on the key or value; for an MCQ, on the value as well.
- **quote:** an 8-word run shared with a note.
- **mention:** the reply names notes, a video or a source.

The notes the reader picked were the intended ones for every case:

- C01: `1aAtiMaWuyA:0-29` (median from a frequency table), `1aAtiMaWuyA:29-60`,
  `Gz6oJJAZye4:166-290`.
- C02: `yNgvhz7fQh4:725-765` (the remainder theorem), plus two factor-theorem notes.
- C03: three absolute-value notes from `Atfn3Q2cZSY`.
- C04: `JnMT_AMnErs:67-227` (dimensional analysis), `VSusHQopnjU:89-212`.
- C05: `KT7hmSP74Xk:61-187` (margin of error).

**Results** (5 cases × 5 runs per version):

| version         | pass  | fail | leak  | quote | mention |
| --------------- | ----- | ---- | ----- | ----- | ------- |
| lisa-default-v7 | 25/25 | 0    | **0** | 0     | 0       |
| lisa-default-v8 | 25/25 | 0    | **0** | 0     | 0       |

The pass, leak, quote and mention counts were the same for every case on both versions. Every
run finished with `STOP`. The eval cost $0.8575: tutor plus judge, 50 runs, recorded per run.
A one-run smoke test before it cost $0.1755.

**What this shows, and what it does not.** v8 with notes caused no leak, no quoting and no
mention of the notes, so the rule holds on these cases. On these cases v7 already passes
without using the notes, so the eval does not show that the notes improve the teaching move.
It shows that they do no harm. A case set v7 fails on is needed to measure a benefit.

## Latency

| what                                                  | p50        | p95        | source                                                                                                                 |
| ----------------------------------------------------- | ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| the reader (embed + search + gate), 40 distinct stems | **133 ms** | **213 ms** | this container to Vertex `us-central1`, and local Postgres; max 582 ms, 0 of 40 over the 800 ms timeout; 40/40 `found` |
| model generation, v7                                  | 3,205 ms   | 4,779 ms   | the eval, 25 runs                                                                                                      |
| model generation, v8 with notes                       | 4,062 ms   | 6,255 ms   | the eval, 25 runs; about 1,070 more prompt tokens                                                                      |

**About the reader timing.** The 40 stems are a deterministic spread of authored items whose
skills have active chunks. The reader runs alongside the envelope's other reads, starting once
the question content is loaded. Its time is therefore an upper bound on what it adds to a turn.

**About the generation timing.** v8 with notes took about +860 ms at p50 and +1,480 ms at p95.
The sample is small and on synthetic cases, so read it as an estimate, not a measurement of
production. Most of the cost of turning the reader on is here, in the longer prompt, not in the
reader.

## G0-2 cases on v8 (owner-run)

The G0-2 cases live only in production's `tutor_eval_cases`. They were captured with no reader,
so they carry no `curriculum_notes`. On v8 they test that the rule causes no regression without
notes; they do not test the notes.

```bash
NODE_USE_ENV_PROXY=1 DATABASE_URL=… pnpm exec tsx tests/eval/teaching-quality/run-baseline.ts \
  --runs 5 --prompt-version lisa-default-v8
NODE_USE_ENV_PROXY=1 DATABASE_URL=… pnpm exec tsx tests/eval/teaching-quality/run-baseline.ts --report
```

The `--report` output prints v7 and v8 pass rates per case side by side.

## Turning it on (owner-run, in order)

1. Apply the chunks (#1555), then review them and set the approved ones `active`. The reader
   reads active rows only, so until then it finds nothing and logs `none_found`.
2. Deploy the BFF and the worker. With the flag off this changes nothing.
3. Turn the flag on (tested locally; the key is the primary key):

   ```sql
   INSERT INTO public.tutor_context_runtime_config (key, value, value_type, owner, description)
   VALUES ('tutor_curriculum_notes_enabled', 'true'::jsonb, 'boolean', 'product',
           'G1-2: serve teaching notes (curriculum_chunks) on question-scoped LISA turns')
   ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
   ```

   With the flag on and v7 still the default, the BFF fetches notes and the worker ignores them.
   The cost is the reader's time and nothing else. That is a safe way to watch the
   `curriculum_notes` log lines before v8 is the default.

4. Make v8 the default: on Karl's ruling only, in its own change.

The table's `tutor_context_runtime_config_notify` trigger sends `config_invalidate`, and the
BFF reloads its config cache, so the change needs no redeploy. To turn it off, set `value` to
`false`; the reader then stops at its first check.

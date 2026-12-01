/**
 * @spec [Karl's ruling 2026-11-30 (PR 1, chunks): "drop any chunk whose worked example matches a
 *       questions or cb_questions row (same stem or same numbers), so no chunk can carry the
 *       answer to an item a student might see"; INV-03-04 (anti-leak)] | @implemented [2026-12-01]
 *
 * plain English: the bank-match check, ONE rule in two places that must agree:
 *  - here, at build time, against every question the repo holds (the authored batches and the
 *    College Board corpus), so the review file already shows what would be dropped; and
 *  - in the owner-run apply file (`bankMatchSql`), against production's `questions` and
 *    `cb_questions`, which is the authoritative check: it runs inside the transaction that
 *    writes the chunks, and a chunk it matches is not written.
 * The rule, applied to the chunk's whole text (the worked example is part of it). It looks for
 * the item's DISTINCTIVE content, so a chunk that only shares wording every item uses ("the
 * function f is defined by") or small numbers every algebra chunk uses (2, 3) is not a match:
 *  1. Text is normalised: NFKC, lowercase, every run of anything but a-z and 0-9 becomes one
 *     space. LaTeX therefore reads as words and numbers ("\frac{1}{2}" is "frac 1 2").
 *  2. A number is DISTINCTIVE unless it is 0, 1, 2 or 3 (exponents, coefficients and counts that
 *     every chunk uses).
 *  3. SAME STEM: a window of the item's stem or passage appears in the chunk as whole words: any
 *     STEM_WINDOW-word window holding at least DISTINCT_MIN different distinctive numbers (the
 *     item's own expression), or any TEXT_WINDOW-word window (copied wording, e.g. a passage).
 *  4. SAME NUMBERS: the item's whole number sequence, in order and with repeats, at least
 *     NUMBERS_MIN numbers of which at least DISTINCT_MIN different ones are distinctive, appears
 *     as a contiguous run of the chunk's number sequence. Numbers are read from the raw text:
 *     thousands commas are removed ("1,000" is 1000) and each is canonical ("2.50" is 2.5).
 * Either one drops the chunk. A false match only drops a chunk (the safe direction).
 *
 * trade-offs: measured on the 74 chunks of 2026-12-01 against the 11,326 items the repo holds.
 *  The rule as first written (any 6-word window; every number of an item with three or more, in
 *  any order) dropped 59 of 74, nearly all on shared boilerplate and on sets like {2, 3, 5}.
 *  This rule drops 11, and each drop names the item and the window or numbers, for Karl's read.
 *  A paraphrased item on different numbers is not caught; neither is it the item a student sees.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export const STEM_WINDOW = 8;
export const TEXT_WINDOW = 12;
export const NUMBERS_MIN = 4;
export const DISTINCT_MIN = 2;
const TRIVIAL_NUMBERS: ReadonlySet<string> = new Set(["0", "1", "2", "3"]);

/** Pure. NFKC, lowercase, runs of non-[a-z0-9] become one space, trimmed. */
export function normaliseWords(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Pure. The numbers of `text` in order, with repeats, canonical. */
export function numberSequence(text: string): string[] {
  const plain = text.normalize("NFKC").replace(/(?<=\d),(?=\d{3}(?!\d))/g, "");
  return (plain.match(/\d+(?:\.\d+)?/g) ?? []).map(canonicalNumber);
}

/** Pure. "2.50" → "2.5", "007" → "7", "3.0" → "3" (as Postgres trim_scale(x::numeric)::text). */
export function canonicalNumber(raw: string): string {
  const [int = "0", frac = ""] = raw.split(".");
  const i = int.replace(/^0+(?=\d)/, "");
  const f = frac.replace(/0+$/, "");
  return f === "" ? i : `${i}.${f}`;
}

/** Pure. A canonical number that is not 0, 1, 2 or 3. */
export function isDistinctive(n: string): boolean {
  return !TRIVIAL_NUMBERS.has(n);
}

/** Pure. The windows of a normalised item text the stem rule looks for (rule 3). */
export function itemWindows(normalised: string): string[] {
  const words = normalised === "" ? [] : normalised.split(" ");
  const out = new Set<string>();
  for (let i = 0; i + STEM_WINDOW <= words.length; i++) {
    const w = words.slice(i, i + STEM_WINDOW);
    const nums = new Set(
      w
        .filter((t) => /^[0-9]+$/.test(t))
        .map(canonicalNumber)
        .filter(isDistinctive),
    );
    if (nums.size >= DISTINCT_MIN) out.add(w.join(" "));
  }
  for (let i = 0; i + TEXT_WINDOW <= words.length; i++)
    out.add(words.slice(i, i + TEXT_WINDOW).join(" "));
  return [...out];
}

/** Pure. Does the item's number sequence qualify for rule 4? */
export function numbersQualify(seq: readonly string[]): boolean {
  return (
    seq.length >= NUMBERS_MIN &&
    new Set(seq.filter(isDistinctive)).size >= DISTINCT_MIN
  );
}

export type BankItem = {
  source: string;
  id: string;
  stem: string;
  passage: string | null;
};
export type BankMatch = {
  source: string;
  id: string;
  kind: "stem" | "numbers";
};

/** Pure. Every (item, kind) `chunkText` matches, in bank order, stem before numbers. */
export function bankHits(
  chunkText: string,
  bank: readonly BankItem[],
): BankMatch[] {
  const hay = ` ${normaliseWords(chunkText)} `;
  const chunkSeq = `,${numberSequence(chunkText).join(",")},`;
  const out: BankMatch[] = [];
  for (const item of bank) {
    if (
      [item.stem, item.passage ?? ""].some((text) =>
        itemWindows(normaliseWords(text)).some((w) => hay.includes(` ${w} `)),
      )
    )
      out.push({ source: item.source, id: item.id, kind: "stem" });
    const seq = numberSequence(item.stem);
    if (numbersQualify(seq) && chunkSeq.includes(`,${seq.join(",")},`))
      out.push({ source: item.source, id: item.id, kind: "numbers" });
  }
  return out;
}

/** Pure. The first bank match of `chunkText`, or null: the chunk is dropped when non-null. */
export function bankMatch(
  chunkText: string,
  bank: readonly BankItem[],
): BankMatch | null {
  return bankHits(chunkText, bank)[0] ?? null;
}

/**
 * Every question the repo holds, as bank items: each `content/**\/*.ndjson` line with a `stem`
 * (authored items, as seeded into `questions`) or an `ocr_text` (the College Board corpus).
 */
export function loadRepoBank(root: string): BankItem[] {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith(".ndjson")) files.push(p);
    }
  };
  walk(root);
  const out: BankItem[] = [];
  for (const file of files.sort()) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (line.trim() === "") return;
        const raw: unknown = JSON.parse(line);
        if (typeof raw !== "object" || raw === null) return;
        const r = raw as Record<string, unknown>;
        const stem =
          typeof r.stem === "string"
            ? r.stem
            : typeof r.ocr_text === "string"
              ? r.ocr_text
              : null;
        if (stem === null) return;
        out.push({
          source: typeof r.ocr_text === "string" ? "cb_corpus" : "authored",
          id:
            typeof r.official_id === "string"
              ? r.official_id
              : typeof r.id === "string"
                ? r.id
                : `${file}:${i + 1}`,
          stem,
          passage: typeof r.passage === "string" ? r.passage : null,
        });
      });
  }
  return out;
}

/**
 * The same rule in SQL, set-based so it runs in seconds against the whole bank: the item windows
 * (rule 3) and the chunk's STEM_WINDOW- and TEXT_WINDOW-word n-grams are joined on equality,
 * which is exactly "the window appears in the chunk as whole words"; the number sequences
 * (rule 4) are compared as ","-joined strings. Reads temp tables bm_chunks(provenance, content)
 * and bm_bank(source, id, stem, passage); writes temp table bm_hits(provenance, source, id,
 * kind). tests/ci/rag-bank-match.pg.ci.test.ts runs this and `bankHits` on the same texts and
 * requires the same hits.
 */
export function bankMatchSql(): string {
  return `
CREATE OR REPLACE FUNCTION pg_temp.bm_words(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $f$
  SELECT btrim(regexp_replace(lower(normalize(coalesce(t, ''), NFKC)), '[^a-z0-9]+', ' ', 'g'))
$f$;
CREATE OR REPLACE FUNCTION pg_temp.bm_numseq(t text) RETURNS text[] LANGUAGE sql IMMUTABLE AS $f$
  SELECT coalesce(array_agg(trim_scale(m.v[1]::numeric)::text ORDER BY m.n), '{}')
  FROM regexp_matches(regexp_replace(normalize(coalesce(t, ''), NFKC), '(?<=\\d),(?=\\d{3}(?!\\d))', '', 'g'),
                      '(\\d+(?:\\.\\d+)?)', 'g') WITH ORDINALITY AS m(v, n)
$f$;
CREATE OR REPLACE FUNCTION pg_temp.bm_distinctive(n text) RETURNS boolean LANGUAGE sql IMMUTABLE AS $f$
  SELECT n NOT IN ('0', '1', '2', '3')
$f$;
CREATE TEMP TABLE bm_item_windows ON COMMIT DROP AS
  SELECT DISTINCT b.source, b.id, array_to_string(x.a[i:i + ${STEM_WINDOW} - 1], ' ') AS win
  FROM bm_bank b
  CROSS JOIN LATERAL (VALUES (b.stem), (b.passage)) AS t(txt)
  CROSS JOIN LATERAL (SELECT string_to_array(pg_temp.bm_words(t.txt), ' ') AS a) AS x
  CROSS JOIN LATERAL generate_series(1, cardinality(x.a) - ${STEM_WINDOW} + 1) AS i
  WHERE (SELECT count(DISTINCT coalesce(nullif(ltrim(w, '0'), ''), '0'))
         FROM unnest(x.a[i:i + ${STEM_WINDOW} - 1]) AS w
         WHERE w ~ '^[0-9]+$'
           AND pg_temp.bm_distinctive(coalesce(nullif(ltrim(w, '0'), ''), '0'))) >= ${DISTINCT_MIN}
  UNION
  SELECT DISTINCT b.source, b.id, array_to_string(x.a[i:i + ${TEXT_WINDOW} - 1], ' ')
  FROM bm_bank b
  CROSS JOIN LATERAL (VALUES (b.stem), (b.passage)) AS t(txt)
  CROSS JOIN LATERAL (SELECT string_to_array(pg_temp.bm_words(t.txt), ' ') AS a) AS x
  CROSS JOIN LATERAL generate_series(1, cardinality(x.a) - ${TEXT_WINDOW} + 1) AS i;
CREATE TEMP TABLE bm_chunk_grams ON COMMIT DROP AS
  SELECT DISTINCT c.provenance, array_to_string(x.a[i:i + n - 1], ' ') AS win
  FROM bm_chunks c
  CROSS JOIN LATERAL (SELECT string_to_array(pg_temp.bm_words(c.content), ' ') AS a) AS x
  CROSS JOIN LATERAL (VALUES (${STEM_WINDOW}), (${TEXT_WINDOW})) AS g(n)
  CROSS JOIN LATERAL generate_series(1, cardinality(x.a) - n + 1) AS i;
CREATE TEMP TABLE bm_item_numbers ON COMMIT DROP AS
  SELECT b.source, b.id, ',' || array_to_string(s.seq, ',') || ',' AS seq
  FROM bm_bank b CROSS JOIN LATERAL (SELECT pg_temp.bm_numseq(b.stem) AS seq) AS s
  WHERE cardinality(s.seq) >= ${NUMBERS_MIN}
    AND (SELECT count(DISTINCT v) FROM unnest(s.seq) AS v WHERE pg_temp.bm_distinctive(v)) >= ${DISTINCT_MIN};
CREATE TEMP TABLE bm_hits ON COMMIT DROP AS
  SELECT DISTINCT g.provenance, w.source, w.id, 'stem'::text AS kind
    FROM bm_chunk_grams g JOIN bm_item_windows w ON w.win = g.win
  UNION
  SELECT c.provenance, n.source, n.id, 'numbers'::text
    FROM bm_chunks c JOIN bm_item_numbers n
      ON position(n.seq IN ',' || array_to_string(pg_temp.bm_numseq(c.content), ',') || ',') > 0;
`;
}

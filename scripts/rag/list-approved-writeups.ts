/**
 * @spec [Karl's ruling 2026-11-30: chunk steps for the existing write-ups
 *       (docs/plans/lisa-video-library/writeups-2026-11-04.jsonl), approved focused segments only,
 *       inside the $32 cap; docs/plans/lisa-video-library/tagging-2026-11-22/
 *       teaching-notes-plan-2026-11-22.md] | @implemented [2026-12-01]
 *
 * plain English: which write-ups the chunk steps may run on. A write-up qualifies when its segment
 * is FOCUSED (it carries sub-skills in the gap-run review file; overview, mixed and clusters-only
 * segments get no chunk) and APPROVED by one of the two recorded approvals:
 *  1. the gap-run review file's `approve` column ("yes"), Karl's 2026-11-04/06 review; or
 *  2. the 2026-11-22 approval file (approval-recommendations.csv, segment rows recommended
 *     "approve", applied by approve-video-segments-2026-11-22.sql). That file names segments by
 *     production id and summary, not by start time, so a row is matched to a write-up by
 *     (video_id, summary) and must match exactly one segment of the review file, or the script
 *     stops.
 * The output lists each qualifying segment once, with the source of its approval. It is an input
 * to chunk-segments.ts (`--approved`), and the owner-run apply file re-checks, against
 * production, that every segment it writes for exists and is approved.
 *
 * trade-offs: production is not read here (CLAUDE.md); the 2026-11-22 approval is taken from the
 * committed file Karl applied. A segment approved some other way is not listed, and its chunk is
 * simply not built: the safe direction.
 *
 * Usage: pnpm exec tsx scripts/rag/list-approved-writeups.ts --out <file.csv>
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { z } from "zod";
import { parseCsv } from "../reference-data/import-reference-data";

const REVIEW =
  "docs/plans/lisa-video-library/segments-gaps-2026-11-04-review.csv";
const WRITEUPS = "docs/plans/lisa-video-library/writeups-2026-11-04.jsonl";
const APPROVALS_2026_11_22 =
  "docs/plans/lisa-video-library/tagging-2026-11-22/approval-recommendations.csv";

export type ReviewRow = {
  video_id: string;
  start_s: number;
  end_s: number;
  approve: string;
  sub_skills: string[];
  summary: string;
};
export type ApprovalRow = {
  level: string;
  video_id: string;
  segment_id: string;
  summary: string;
  recommendation: string;
};
export type Approved = {
  video_id: string;
  start_s: number;
  end_s: number;
  sub_skills: string[];
  source: "review_2026-11-04" | "approval_2026-11-22";
  segment_id: string;
};

/**
 * Pure. The approved focused write-ups, in (video_id, start) order. Throws when a 2026-11-22
 * approval names a write-up's video and summary that more than one review row shares.
 */
export function approvedFocused(
  review: readonly ReviewRow[],
  writeupKeys: ReadonlySet<string>,
  approvals: readonly ApprovalRow[],
): Approved[] {
  const key = (v: string, s: number): string => `${v}:${s}`;
  const out = new Map<string, Approved>();
  for (const r of review) {
    if (!writeupKeys.has(key(r.video_id, r.start_s))) continue;
    if (r.approve.trim().toLowerCase() !== "yes" || r.sub_skills.length === 0)
      continue;
    out.set(key(r.video_id, r.start_s), {
      video_id: r.video_id,
      start_s: r.start_s,
      end_s: r.end_s,
      sub_skills: r.sub_skills,
      source: "review_2026-11-04",
      segment_id: "",
    });
  }
  for (const a of approvals) {
    if (a.level !== "segment" || a.recommendation !== "approve") continue;
    const same = review.filter(
      (r) =>
        r.video_id === a.video_id &&
        r.summary.trim() === a.summary.trim() &&
        writeupKeys.has(key(r.video_id, r.start_s)),
    );
    if (same.length > 1)
      throw new Error(
        `approval ${a.segment_id} matches ${same.length} write-ups by video and summary`,
      );
    const r = same[0];
    if (r === undefined || r.sub_skills.length === 0) continue;
    const k = key(r.video_id, r.start_s);
    const existing = out.get(k);
    out.set(k, {
      video_id: r.video_id,
      start_s: r.start_s,
      end_s: r.end_s,
      sub_skills: r.sub_skills,
      source: existing?.source ?? "approval_2026-11-22",
      segment_id: a.segment_id,
    });
  }
  return [...out.values()].sort((x, y) =>
    x.video_id === y.video_id
      ? x.start_s - y.start_s
      : x.video_id < y.video_id
        ? -1
        : 1,
  );
}

function rowsOf(path: string): Array<Record<string, string>> {
  const [header, ...rows] = parseCsv(readFileSync(path, "utf8")).filter(
    (r) => !(r.length === 1 && r[0] === ""),
  );
  if (header === undefined) throw new Error(`${path} is empty`);
  return rows.map((r) =>
    Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])),
  );
}

function csvCell(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

function main(): void {
  const { values } = parseArgs({ options: { out: { type: "string" } } });
  const out = z.string().min(1).parse(values.out);
  const review: ReviewRow[] = rowsOf(REVIEW).map((r) => ({
    video_id: r.video_id ?? "",
    start_s: Number(r.start_s),
    end_s: Number(r.end_s),
    approve: r.approve ?? "",
    sub_skills: (r.sub_skills ?? "")
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s !== ""),
    summary: r.summary ?? "",
  }));
  const writeupKeys = new Set(
    readFileSync(WRITEUPS, "utf8")
      .split("\n")
      .filter((l) => l.trim() !== "")
      .map((l) => {
        const w = z
          .object({ video_id: z.string(), start_s: z.number() })
          .parse(JSON.parse(l));
        return `${w.video_id}:${w.start_s}`;
      }),
  );
  const approvals: ApprovalRow[] = rowsOf(APPROVALS_2026_11_22).map((a) => ({
    level: a.level ?? "",
    video_id: a.video_id ?? "",
    segment_id: a.segment_id ?? "",
    summary: a.title_or_summary ?? "",
    recommendation: a.recommendation ?? "",
  }));
  const list = approvedFocused(review, writeupKeys, approvals);
  const lines = [
    "video_id,start_s,end_s,sub_skills,source,segment_id",
    ...list.map((a) =>
      [
        a.video_id,
        String(a.start_s),
        String(a.end_s),
        a.sub_skills.join(";"),
        a.source,
        a.segment_id,
      ]
        .map(csvCell)
        .join(","),
    ),
  ];
  writeFileSync(out, `${lines.join("\n")}\n`);
  const bySource = (s: Approved["source"]): number =>
    list.filter((a) => a.source === s).length;
  process.stdout.write(
    `${writeupKeys.size} write-ups; ${list.length} approved focused ` +
      `(${bySource("review_2026-11-04")} from the 2026-11-04 review, ` +
      `${bySource("approval_2026-11-22")} from the 2026-11-22 approval)\n`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) main();

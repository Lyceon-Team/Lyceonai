/**
 * The weekly #social QOTD post: next Monday to Sunday's carousels, in one thread.
 *
 * @spec [owner brief "QOTD social output" (Karl, 2026-12-01): replace the nightly #social QOTD
 *       post with one weekly post, sent Thursday, covering next Mon-Sun; the top message "QOTD
 *       week <YYYY-Www> ready"; one thread reply per day with its carousel slides as files
 *       (files.uploadV2: the external upload) named <YYYY-MM-DD>_QOTD_slide-<n>.png plus the
 *       nightly's caption blocks; stop and name the scope if the bot token lacks files:write; any
 *       day with no qotd_schedule row: post nothing and send an ops alert; last reply the
 *       scheduling prompt in one code block. Karl's rulings 2026-12-01 (in session): next week's
 *       rows, answers included, are read with the service role and the slides uploaded to #social
 *       ahead of time ("Approve DB read + Slack"); each day is scheduled 04:52 UTC the next day,
 *       shown in US Eastern]
 *       | @implemented [2026-12-01]
 *
 * Usage:
 *   pnpm exec tsx scripts/qotd-social/weekly.ts [--week YYYY-Www] [--dry-run] [--out DIR]
 *     [--fixture tests/fixtures/qotd/rows.json]
 *   env (not with --fixture): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (the read);
 *   SLACK_BOT_TOKEN, SLACK_CHANNEL_ID (the post; not with --dry-run); SLACK_ALERTS_WEBHOOK_URL,
 *   OPS_ALERT_EMAIL and the Resend sender (RESEND_API_KEY, NOTIFICATION_FROM_EMAIL) for the alert.
 *
 * plain English, in order:
 *   1. The week: --week, or the Monday after today's QOTD day (a Thursday run: 4 days on).
 *   2. Rows: qotd_social_week(Monday, the Monday after) (service role). The seven days AND the
 *      next Monday must each have one (Sunday's carousel goes out once that Monday is live, and
 *      the leak check compares against it). Any missing: NOTHING is posted, one ops alert
 *      (qotd_social_week_incomplete, via the one sendOpsAlert), exit 1.
 *   3. Each day D through the nightly's own steps: buildTiktokCarousel (D's answer slide),
 *      renderTiktok (Chromium, TikTok's safe area), tiktokDecision with D+1 as "today" (the
 *      caption and keywords, the banned-phrase and outcome guards, and the leak check that no
 *      slide carries D+1's question or answer), and buildSocialCopy for the Instagram and
 *      Facebook captions with socialCopyProblems. Any problem on any day: nothing is posted;
 *      the problems go to #social as one failure notice (the nightly's SCL-258 notice), exit 1.
 *   4. Slack: the token's scopes are checked first (auth.test); missing chat:write, files:write
 *      or files:read stops the run naming them, before anything is posted, exit 4. Then the top
 *      message, one reply per day (its three slides and its caption blocks, one upload, confirmed
 *      shared before the next starts), then the prompt reply.
 *   THIS REPOSITORY IS PUBLIC: its Actions logs are world-readable, so logs carry dates, counts
 *   and Slack error codes only. A check's detail can name a future answer: it goes to #social
 *   (ruled), never to the log. Nothing here writes a production slide as a run artifact.
 *   --dry-run: every read, render and check, nothing sent, no alert sent (it is printed); with
 *   --out the slides, the replies and the prompt are written there (pull requests: the fixture).
 *   Not idempotent, like the nightly (ruled acceptable 2026-10-10): a re-run posts the week again.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  qotdSocialWeekDaySchema,
  type QotdArchiveResponse,
  type QotdSocialWeekDay,
  type QotdTiktokCarousel,
} from "../../packages/shared/src/qotd-schema";
import {
  qotdRowSchema,
  toArchiveResponse,
  type QotdRow,
} from "../../shared/qotd/projection";
import {
  buildSocialCopy,
  socialCopyProblems,
  socialInputFromArchive,
  socialInputProblems,
} from "../../shared/qotd/social";
import { buildTiktokCarousel } from "../../shared/qotd/tiktok";
import {
  dayReplyText,
  isoWeekMonday,
  missingDates,
  nextWeekMonday,
  QOTD_WEEK_SLIDES,
  requiredDates,
  weekDates,
  weekHeader,
  weekName,
  weekPrompt,
  weekPromptMessage,
  weekSlideFile,
} from "../../shared/qotd/social-week";
import {
  DEFAULT_SHARE_WAIT,
  missingBotScopes,
  postMessage,
  shareFilesConfirmed,
  slackConfig,
  type FetchLike,
  type ShareWait,
  type SlackConfig,
} from "../../shared/slack/client";
import type { OpsAlert, OpsAlertOutcome } from "../../server/lib/ops-alerts";
import { slackFailureMessage, actionsRunUrl } from "./post-to-slack";
import {
  loadCardModule,
  renderTiktok,
  socialRunToday,
  tiktokDecision,
} from "./generate";

/** The bot scopes the post needs (docs/runbooks/slack.md). */
export const WEEK_BOT_SCOPES = [
  "chat:write",
  "files:write",
  "files:read",
] as const;

export type Log = { out(line: string): void; err(line: string): void };

/** A day's rendered slide: its number, PNG bytes and visible text (for the leak check). */
export type WeekSlide = {
  slide: 1 | 2 | 3;
  bytes: Uint8Array;
  cardText: string;
};

/** Renders one carousel: three slides, or the slides that do not fit at the minimum size. */
export type WeekRenderer = {
  render(
    carousel: QotdTiktokCarousel,
    date: string,
  ): Promise<
    { ok: true; slides: WeekSlide[] } | { ok: false; unfit: number[] }
  >;
  close(): Promise<void>;
};

export type WeekDeps = {
  /** qotd_social_week(start, end): the rows, unparsed. */
  loadRows(start: string, end: string): Promise<unknown>;
  renderer: WeekRenderer;
  /** Null in a dry run. */
  slack: { config: SlackConfig; fetchImpl: FetchLike; wait: ShareWait } | null;
  /** The one ops-alert path (server/lib/ops-alerts.ts sendOpsAlert); null in a dry run. */
  alert: ((alert: OpsAlert) => Promise<OpsAlertOutcome>) | null;
  runUrl: string | null;
  log: Log;
};

/** One day, built and checked: what its reply posts. */
export type BuiltDay = { day: QotdSocialWeekDay; slides: WeekSlide[] };

export type WeekOutcome =
  | { status: "posted"; week: string; days: BuiltDay[]; prompt: string }
  | { status: "dry_run"; week: string; days: BuiltDay[]; prompt: string }
  | { status: "incomplete"; week: string; missing: string[] }
  | { status: "refused"; week: string; problems: string[] }
  | { status: "missing_scope"; week: string; scopes: string[] };

/** The ops alert for an incomplete week: dates only, no content. */
export function incompleteWeekAlert(
  week: string,
  missing: readonly string[],
): OpsAlert {
  return {
    condition: "qotd_social_week_incomplete",
    title: `QOTD week ${week} not posted: ${missing.length} day(s) have no scheduled question`,
    lines: [
      `Missing: ${missing.join(", ")} (no qotd_schedule row, or its question is no longer published).`,
      "Nothing was posted to #social.",
      "Fix the schedule (the daily QOTD schedule job fills 11 days ahead), then re-run the 'QOTD social weekly' workflow with this week.",
    ],
  };
}

/** Build and check one day D, with D+1 as the day the post goes out on. */
async function buildDay(
  date: string,
  day: QotdArchiveResponse,
  next: QotdArchiveResponse,
  renderer: WeekRenderer,
): Promise<{ ok: true; built: BuiltDay } | { ok: false; problems: string[] }> {
  const input = socialInputFromArchive(day);
  const problems = socialInputProblems(input).map((p) => `${date}: ${p}`);
  const carousel = buildTiktokCarousel(day, next.qotd_date);
  if (!carousel.ok)
    return {
      ok: false,
      problems: [...problems, `${date}: ${carousel.problem}`],
    };
  const rendered = await renderer.render(carousel.carousel, date);
  if (!rendered.ok) {
    return {
      ok: false,
      problems: [
        ...problems,
        `${date}: slide(s) ${rendered.unfit.join(", ")} do not fit at the minimum size`,
      ],
    };
  }
  const decision = tiktokDecision(
    { kind: "past", input: socialInputFromArchive(next), revealed: next },
    {
      status: "built",
      carouselDay: day,
      carousel: carousel.carousel,
      slides: rendered.slides.map((s) => ({
        slide: s.slide,
        cardText: s.cardText,
      })),
    },
  );
  if (!decision.ok)
    problems.push(...decision.problems.map((p) => `${date}: ${p}`));
  const copy = buildSocialCopy(input);
  problems.push(...socialCopyProblems(copy, input).map((p) => `${date}: ${p}`));
  if (problems.length > 0 || !decision.ok || decision.post.status !== "built") {
    return { ok: false, problems };
  }
  const parsed = qotdSocialWeekDaySchema.parse({
    qotd_date: date,
    slides: QOTD_WEEK_SLIDES.map((n) => weekSlideFile(date, n)),
    tiktok_caption: decision.post.caption,
    tiktok_keywords: decision.post.keywords,
    instagram_caption: copy.instagram_caption,
    facebook_caption: copy.caption,
  });
  return { ok: true, built: { day: parsed, slides: rendered.slides } };
}

/** The whole week: read, check, build, then post (or, in a dry run, return what would post). */
export async function runWeek(
  monday: string,
  deps: WeekDeps,
): Promise<WeekOutcome> {
  // The renderer is closed on every path, the early returns (an incomplete week, a missing
  // scope) included; closing twice is a no-op.
  let closed = false;
  const closeOnce = async (): Promise<void> => {
    if (closed) return;
    closed = true;
    await deps.renderer.close();
  };
  try {
    return await runWeekInner(monday, deps, closeOnce);
  } finally {
    await closeOnce();
  }
}

async function runWeekInner(
  monday: string,
  deps: WeekDeps,
  closeOnce: () => Promise<void>,
): Promise<WeekOutcome> {
  const week = weekName(monday);
  const required = requiredDates(monday);
  const first = required[0] ?? monday;
  const last = required[required.length - 1] ?? monday;
  const rows: QotdRow[] = z
    .array(qotdRowSchema)
    .parse(await deps.loadRows(first, last));
  const byDate = new Map(rows.map((r) => [r.qotd_date, r]));
  const missing = missingDates(
    required,
    rows.map((r) => r.qotd_date),
  );
  if (missing.length > 0) {
    deps.log.err(
      `qotd-week: ${week}: NOT POSTED, ${missing.length} day(s) unscheduled: ${missing.join(", ")}`,
    );
    const alert = incompleteWeekAlert(week, missing);
    if (deps.alert) {
      const outcome = await deps.alert(alert);
      deps.log.out(
        `qotd-week: ops alert: slack ${outcome.slack}, email ${outcome.email}`,
      );
    } else {
      deps.log.out(`qotd-week: dry run: would send ops alert "${alert.title}"`);
    }
    return { status: "incomplete", week, missing };
  }

  // The Slack scopes before any work is shown in the channel.
  if (deps.slack) {
    const lacking = await missingBotScopes(
      deps.slack.config,
      WEEK_BOT_SCOPES,
      deps.slack.fetchImpl,
    );
    if (lacking !== null && lacking.length > 0) {
      deps.log.err(
        `qotd-week: ${week}: NOT POSTED: the Slack bot token lacks ${lacking.join(", ")}. Add ${lacking.length === 1 ? "it" : "them"} under the Slack app's OAuth & Permissions > Bot Token Scopes, reinstall the app, then re-run.`,
      );
      return { status: "missing_scope", week, scopes: lacking };
    }
  }

  const days: BuiltDay[] = [];
  const problems: string[] = [];
  try {
    for (const date of weekDates(monday)) {
      const row = byDate.get(date);
      const next = byDate.get(required[required.indexOf(date) + 1] ?? "");
      if (!row || !next) continue; // unreachable: missing was empty
      const result = await buildDay(
        date,
        toArchiveResponse(row),
        toArchiveResponse(next),
        deps.renderer,
      );
      if (result.ok) days.push(result.built);
      else problems.push(...result.problems);
    }
  } finally {
    await closeOnce();
  }
  if (problems.length > 0) {
    // Counts only in the log (a problem can name a future answer; this log is public).
    deps.log.err(
      `qotd-week: ${week}: NOT POSTED, ${problems.length} check problem(s); details posted to #social`,
    );
    if (deps.slack) {
      await postMessage(
        deps.slack.config,
        slackFailureMessage(
          problems,
          deps.runUrl,
          `*QOTD week ${week} NOT posted*: a check failed, so nothing of this week was posted`,
        ),
        deps.slack.fetchImpl,
      );
    }
    return { status: "refused", week, problems };
  }

  const prompt = weekPrompt(days.map((d) => d.day));
  if (!deps.slack) return { status: "dry_run", week, days, prompt };

  const { config, fetchImpl, wait } = deps.slack;
  const ts = await postMessage(config, weekHeader(week), fetchImpl);
  for (const { day, slides } of days) {
    await shareFilesConfirmed(
      config,
      slides.map((s) => ({
        filename: weekSlideFile(day.qotd_date, s.slide),
        bytes: s.bytes,
        altText: `SAT Question of the Day carousel slide ${s.slide} of 3`,
      })),
      dayReplyText(day),
      fetchImpl,
      wait,
      ts,
    );
    deps.log.out(`qotd-week: ${week}: ${day.qotd_date} posted (3 slides)`);
  }
  await postMessage(
    config,
    weekPromptMessage(days.map((d) => d.day)),
    fetchImpl,
    ts,
  );
  deps.log.out(
    `qotd-week: ${week}: posted (${days.length} days and the prompt)`,
  );
  return { status: "posted", week, days, prompt };
}

/** The production renderer: the nightly's card module and renderTiktok, in one work folder. */
export async function chromiumRenderer(workDir: string): Promise<WeekRenderer> {
  const { slides, close } = await loadCardModule();
  return {
    async render(carousel, date) {
      const dir = join(workDir, date);
      mkdirSync(dir, { recursive: true });
      const shot = await renderTiktok(slides, carousel, dir);
      if (shot.unfit.length > 0) return { ok: false, unfit: shot.unfit };
      return {
        ok: true,
        slides: shot.rendered.map((r) => ({
          slide: r.slide,
          bytes: readFileSync(r.file),
          cardText: r.cardText,
        })),
      };
    },
    close,
  };
}

/**
 * The fixture's rows re-dated onto the week, cycling through them so consecutive days differ
 * (pull request dry runs and the tests: real row shapes, no database). Only rows the scheduler
 * could pick today are used: a row the readability rules refuse (e.g. the fixture's grid-in) is
 * never scheduled, so it never reaches a real week.
 */
export function fixtureWeekRows(
  rows: readonly QotdRow[],
  monday: string,
): QotdRow[] {
  const usable = rows.filter(
    (r) =>
      socialInputProblems(socialInputFromArchive(toArchiveResponse(r)))
        .length === 0,
  );
  return requiredDates(monday).map((date, i) => {
    const row = usable[i % usable.length];
    if (!row) throw new Error("the fixture has no schedulable rows");
    return { ...row, qotd_date: date };
  });
}

function arg(argv: readonly string[], name: string): string | null {
  const at = argv.indexOf(name);
  return at >= 0 ? (argv[at + 1] ?? null) : null;
}

/** The command. Returns the exit code. */
export async function main(
  argv: readonly string[],
  env: NodeJS.ProcessEnv,
  log: Log,
): Promise<number> {
  const dryRun = argv.includes("--dry-run");
  const weekArg = arg(argv, "--week");
  const monday = weekArg
    ? isoWeekMonday(weekArg)
    : nextWeekMonday(socialRunToday());
  if (monday === null) {
    log.err(`qotd-week: refused: --week must be YYYY-Www`);
    return 2;
  }
  const fixture = arg(argv, "--fixture");
  let loadRows: WeekDeps["loadRows"];
  if (fixture) {
    const file = z
      .object({
        archive: z.array(qotdRowSchema),
        today: z.array(qotdRowSchema),
      })
      .parse(JSON.parse(readFileSync(fixture, "utf8")));
    const rows = fixtureWeekRows([...file.archive, ...file.today], monday);
    loadRows = () => Promise.resolve(rows);
  } else {
    const url = env.SUPABASE_URL;
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      log.err(
        "qotd-week: refused: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required",
      );
      return 2;
    }
    const db = createClient(url, key, { auth: { persistSession: false } });
    loadRows = async (start, end) => {
      const { data, error } = await db.rpc("qotd_social_week", {
        p_start: start,
        p_end: end,
      });
      if (error)
        throw new Error(`qotd_social_week failed: ${error.code ?? "error"}`);
      return data;
    };
  }

  let slack: WeekDeps["slack"] = null;
  let alert: WeekDeps["alert"] = null;
  if (!dryRun) {
    const config = slackConfig(env);
    if (!config.ok) {
      log.err(`qotd-week: refused: ${config.error}`);
      return 2;
    }
    slack = {
      config: config.value,
      fetchImpl: (u, i) => fetch(u, i),
      wait: DEFAULT_SHARE_WAIT,
    };
    const url = env.SUPABASE_URL;
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      log.err(
        "qotd-week: refused: the ops alert needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY",
      );
      return 2;
    }
    // Loaded only for a real run: the alert path pulls in the server's email transport.
    const { sendOpsAlert } = await import("../../server/lib/ops-alerts");
    const { defaultEmailTransport } =
      await import("../../server/lib/notifications/transport");
    const db = createClient(url, key, { auth: { persistSession: false } });
    alert = (a) =>
      sendOpsAlert(a, {
        db,
        now: new Date(),
        slackWebhookUrl: env.SLACK_ALERTS_WEBHOOK_URL || undefined,
        emailTo: env.OPS_ALERT_EMAIL || undefined,
        transport: defaultEmailTransport(),
        fetchImpl: fetch,
      });
  }

  const out = arg(argv, "--out");
  const workDir = join(out ?? "qotd-week-out", ".render");
  mkdirSync(workDir, { recursive: true });
  let outcome: WeekOutcome;
  try {
    outcome = await runWeek(monday, {
      loadRows,
      renderer: await chromiumRenderer(workDir),
      slack,
      alert,
      runUrl: actionsRunUrl(env),
      log,
    });
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }

  if (outcome.status === "dry_run") {
    if (out && fixture) {
      // Fixture days only: never a production day's slides on disk for an artifact.
      for (const { day, slides } of outcome.days) {
        for (const s of slides)
          writeFileSync(
            join(out, weekSlideFile(day.qotd_date, s.slide)),
            s.bytes,
          );
        writeFileSync(
          join(out, `${day.qotd_date}_reply.txt`),
          `${dayReplyText(day)}\n`,
        );
      }
      writeFileSync(join(out, "prompt.txt"), `${outcome.prompt}\n`);
    }
    log.out(
      `qotd-week: dry run: ${outcome.week}: "${weekHeader(outcome.week)}", ${outcome.days.length} day replies (${outcome.days.length * 3} slides) and the prompt; nothing sent`,
    );
    return 0;
  }
  if (outcome.status === "posted") return 0;
  if (outcome.status === "missing_scope") return 4;
  return 1;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main(process.argv.slice(2), process.env, {
    out: (line) => process.stdout.write(`${line}\n`),
    err: (line) => process.stderr.write(`${line}\n`),
  }).then(
    (code) => process.exit(code),
    (e: unknown) => {
      // The class and Slack's code only: a message could quote content.
      const code =
        e instanceof Error && "code" in e && typeof e.code === "string"
          ? e.code
          : e instanceof Error
            ? e.name
            : "error";
      process.stderr.write(`qotd-week: failed (${code})\n`);
      process.exit(1);
    },
  );
}

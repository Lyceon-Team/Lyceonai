/**
 * The weekly #social QOTD post (scripts/qotd-social/weekly.ts, shared/qotd/social-week.ts).
 *
 * @spec [owner brief "QOTD social output" (Karl, 2026-12-01) item 4: "a fixture week builds 7
 *       day replies plus the prompt; a fixture week with one missing qotd_schedule row posts
 *       nothing and alerts"] | @implemented [2026-12-01]
 *
 * plain English: the fixture week is the real fixture's rows (tests/fixtures/qotd/rows.json, the
 * shape qotd_question_for returns) re-dated onto a December week, through the real projection,
 * carousel builder, decision, captions and Slack client. Only Chromium is replaced: the fake
 * renderer returns a PNG and the slide's visible text built from the same carousel data the
 * slide component draws, so the leak check sees what a slide shows. Slack is a fake that records
 * every call.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse as parseYaml } from "yaml";
import { describe, expect, it } from "vitest";
import { QOTD_ARCHIVE_ROWS, qotdTodayRow } from "../lib/qotd-fixture";
import type { QotdRow } from "../../shared/qotd/projection";
import type { QotdTiktokCarousel } from "../../packages/shared/src/qotd-schema";
import type { FetchLike } from "../../shared/slack/client";
import {
  fixtureWeekRows,
  runWeek,
  WEEK_BOT_SCOPES,
  type WeekRenderer,
} from "../../scripts/qotd-social/weekly";
import {
  isoWeekMonday,
  nextWeekMonday,
  scheduledLabel,
  weekPrompt,
} from "../../shared/qotd/social-week";

const CHANNEL = "C0TESTWEEK";
const MONDAY = "2026-12-07"; // 2026-W50: standard time, so 04:52 UTC is 11:52 PM Eastern.
const WEEK_DATES = [
  "2026-12-07",
  "2026-12-08",
  "2026-12-09",
  "2026-12-10",
  "2026-12-11",
  "2026-12-12",
  "2026-12-13",
];
const PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3,
]);

function realRows(): QotdRow[] {
  return [...QOTD_ARCHIVE_ROWS, qotdTodayRow()];
}

/** What each slide shows, from the carousel data the slide component draws. */
function fakeRenderer(): WeekRenderer & { closed: boolean } {
  const r = {
    closed: false,
    async render(c: QotdTiktokCarousel) {
      const question = [
        c.question.passage ?? "",
        c.question.stem,
        ...c.question.options.map((o) => o.text),
      ].join("\n");
      const answer =
        c.answer.kind === "choice"
          ? `${c.answer.letter}) ${c.answer.text}`
          : c.answer.value;
      return {
        ok: true as const,
        slides: [
          { slide: 1 as const, bytes: PNG, cardText: question },
          {
            slide: 2 as const,
            bytes: PNG,
            cardText: "Pause. Pick your answer.",
          },
          { slide: 3 as const, bytes: PNG, cardText: `${answer}\n${c.why}` },
        ],
      };
    },
    async close() {
      r.closed = true;
    },
  };
  return r;
}

type Call = {
  method: string;
  json?: Record<string, unknown>;
  form?: URLSearchParams;
};

function fakeSlack(scopes: string | null = WEEK_BOT_SCOPES.join(",")): {
  fetch: FetchLike;
  calls: Call[];
} {
  const calls: Call[] = [];
  let n = 0;
  let ts = 0;
  const fetch: FetchLike = async (url, init) => {
    const method = url.replace("https://slack.com/api/", "");
    const body = typeof init.body === "string" ? init.body : "";
    const isJson =
      init.headers?.["Content-Type"]?.startsWith("application/json") ?? false;
    calls.push({
      method: url.startsWith("https://files.slack.com/") ? "upload" : method,
      ...(isJson
        ? { json: JSON.parse(body) as Record<string, unknown> }
        : { form: new URLSearchParams(body) }),
    });
    const reply = (json: unknown, headers: Record<string, string> = {}) => ({
      ok: true,
      status: 200,
      json: async () => json,
      headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
    });
    if (method === "auth.test")
      return reply(
        { ok: true },
        scopes === null ? {} : { "x-oauth-scopes": scopes },
      );
    if (method === "files.getUploadURLExternal") {
      n += 1;
      return reply({
        ok: true,
        upload_url: `https://files.slack.com/upload/v1/t-${n}`,
        file_id: `F${n}`,
      });
    }
    if (url.startsWith("https://files.slack.com/")) return reply({});
    if (method === "files.completeUploadExternal") {
      const files = (JSON.parse(body) as { files: { id: string }[] }).files;
      return reply({ ok: true, files: files.map((f) => ({ id: f.id })) });
    }
    if (method === "files.info") {
      const id = new URLSearchParams(body).get("file") ?? "";
      return reply({
        ok: true,
        file: { id, shares: { public: { [CHANNEL]: [{ ts: "1.1" }] } } },
      });
    }
    if (method === "chat.postMessage") {
      ts += 1;
      return reply({ ok: true, ts: `1765000000.00000${ts}` });
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
  return { fetch, calls };
}

function harness(rows: QotdRow[], scopes?: string | null) {
  const slack = fakeSlack(scopes);
  const logs: string[] = [];
  const renderer = fakeRenderer();
  const deps = {
    loadRows: async () => rows,
    renderer,
    slack: {
      config: { token: "xoxb-test", channel: CHANNEL },
      fetchImpl: slack.fetch,
      wait: { timeoutMs: 0, intervalMs: 0, sleep: async () => undefined },
    },
    runUrl: null,
    log: { out: (l: string) => logs.push(l), err: (l: string) => logs.push(l) },
  };
  return { deps, slack, logs, renderer };
}

describe("the week's dates and the posting time", () => {
  it("a Thursday run covers the Monday 4 days on, named by its ISO week", () => {
    expect(nextWeekMonday("2026-12-03")).toBe("2026-12-07");
    expect(isoWeekMonday("2026-W50")).toBe("2026-12-07");
    expect(isoWeekMonday("2026-W54")).toBeNull();
  });

  it("each day is scheduled 04:52 UTC the next day, shown in Eastern (after the 04:00 UTC close in both seasons)", () => {
    expect(scheduledLabel("2026-12-07")).toBe("Mon Dec 7, 11:52 PM US Eastern");
    // Daylight time: the same instant is 12:52 AM the next day, never 11:52 PM (03:52 UTC, live).
    expect(scheduledLabel("2026-06-08")).toBe("Tue Jun 9, 12:52 AM US Eastern");
  });
});

describe("a fixture week builds 7 day replies plus the prompt", () => {
  it("posts the header, one reply per day with its three named slides and caption blocks, then the prompt", async () => {
    const rows = fixtureWeekRows(realRows(), MONDAY);
    const { deps, slack, logs, renderer } = harness(rows);
    const outcome = await runWeek(MONDAY, deps);
    expect(outcome.status).toBe("posted");
    expect(renderer.closed).toBe(true);

    // The scope check comes before anything is posted.
    expect(slack.calls[0]?.method).toBe("auth.test");

    const posts = slack.calls.filter((c) => c.method === "chat.postMessage");
    const uploads = slack.calls.filter(
      (c) => c.method === "files.completeUploadExternal",
    );
    expect(posts).toHaveLength(2); // the header and the prompt
    expect(uploads).toHaveLength(7); // one reply per day

    const header = posts[0]?.json;
    expect(header?.text).toBe("QOTD week 2026-W50 ready");
    expect(header?.thread_ts).toBeUndefined();
    const headerTs = "1765000000.000001";

    const named = slack.calls
      .filter((c) => c.method === "files.getUploadURLExternal")
      .map((c) => c.form?.get("filename"));
    expect(named).toEqual(
      WEEK_DATES.flatMap((d) =>
        [1, 2, 3].map((n) => `${d}_QOTD_slide-${n}.png`),
      ),
    );

    uploads.forEach((u, i) => {
      expect(u.json?.thread_ts).toBe(headerTs);
      expect(u.json?.channel_id).toBe(CHANNEL);
      expect((u.json?.files as unknown[]).length).toBe(3);
      const comment = String(u.json?.initial_comment);
      expect(comment).toContain(scheduledLabel(WEEK_DATES[i] ?? ""));
      for (const platform of ["*TikTok*", "*Instagram*", "*Facebook*"])
        expect(comment).toContain(platform);
      expect(comment.match(/```/g)?.length).toBe(8); // TikTok caption + keywords, Instagram, Facebook
    });

    const prompt = posts[1]?.json;
    expect(prompt?.thread_ts).toBe(headerTs);
    const text = String(prompt?.text);
    expect(text.startsWith("```\n") && text.endsWith("\n```")).toBe(true);
    expect((text.match(/```/g) ?? []).length).toBe(2); // ONE code block
    expect(outcome.status === "posted" && outcome.days).toHaveLength(7);
    if (outcome.status !== "posted") return;
    expect(outcome.prompt).toBe(weekPrompt(outcome.days.map((d) => d.day)));

    // The brief's fixed wording, verbatim.
    expect(outcome.prompt.split("\n")[0]).toBe(
      "Schedule this week's 7 Question of the Day carousels (slides attached) on TikTok, Instagram and Facebook. Schedule only; don't publish anything right away. Don't like, comment, follow, message, delete or change any setting. If a site asks me to log in or verify, stop and tell me.",
    );
    expect(
      outcome.prompt.endsWith(
        [
          "RULES",
          "- Keep the slide order exactly as listed.",
          "- TikTok: add a popular instrumental sound from TikTok's suggestions.",
          "- If a scheduled time has already passed, schedule it 15 minutes from now.",
          "- If something fails, skip it, carry on, and list it at the end.",
          "",
          "WHEN DONE, give me one table: Date | Platform | Scheduled time | Status (scheduled / failed + why) | Link if shown.",
        ].join("\n"),
      ),
    ).toBe(true);
    // One block per day, in order, with the day's real captions.
    const first = outcome.days[0]?.day;
    expect(first).toBeDefined();
    if (!first) return;
    expect(outcome.prompt).toContain(
      [
        "DATE: Mon Dec 7, 11:52 PM US Eastern",
        "SLIDES (in order): 2026-12-07_QOTD_slide-1.png, 2026-12-07_QOTD_slide-2.png, 2026-12-07_QOTD_slide-3.png",
        "TikTok (photo carousel) caption:",
        first.tiktok_caption,
        "Instagram (carousel post) caption:",
        first.instagram_caption,
        "Facebook (photo post with all slides, on the Lyceon Page, posted separately, not cross-posted from Instagram) caption:",
        first.facebook_caption,
      ].join("\n"),
    );
    expect(outcome.prompt.match(/^DATE: /gm)).toHaveLength(7);
    expect(
      outcome.prompt.match(
        /^DATE: [A-Z][a-z]{2} Dec \d{1,2}, 11:52 PM US Eastern$/gm,
      ),
    ).toHaveLength(7);

    // The log is public (this repository's Actions logs): no question text, no answer.
    const allLogs = logs.join("\n");
    expect(allLogs.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(allLogs).not.toContain(row.stem.slice(0, 40));
      if (row.explanation)
        expect(allLogs).not.toContain(row.explanation.slice(0, 40));
    }
  });
});

describe("a fixture week with one missing qotd_schedule row posts nothing and alerts", () => {
  /** The only Slack call: one top-level #social message, no thread, no file. */
  function expectOnlyAlert(calls: Call[], text: string): void {
    expect(calls.map((c) => c.method)).toEqual(["chat.postMessage"]);
    expect(calls[0]?.json?.text).toBe(text);
    expect(calls[0]?.json?.channel).toBe(CHANNEL);
    expect(calls[0]?.json?.thread_ts).toBeUndefined();
  }

  it.each(WEEK_DATES)(
    "%s missing: no thread, no slides, one #social message naming the day",
    async (gone) => {
      const rows = fixtureWeekRows(realRows(), MONDAY).filter(
        (r) => r.qotd_date !== gone,
      );
      const { deps, slack, renderer } = harness(rows);
      const outcome = await runWeek(MONDAY, deps);
      expect(outcome).toEqual({
        status: "incomplete",
        week: "2026-W50",
        missing: [gone],
      });
      expectOnlyAlert(
        slack.calls,
        `QOTD week 2026-W50 not posted: no qotd_schedule row for ${gone}.`,
      );
      expect(renderer.closed).toBe(true);
    },
  );

  it("several days missing: every date in one message, in order", async () => {
    const gone = ["2026-12-08", "2026-12-12"];
    const rows = fixtureWeekRows(realRows(), MONDAY).filter(
      (r) => !gone.includes(r.qotd_date),
    );
    const { deps, slack } = harness(rows);
    expect((await runWeek(MONDAY, deps)).status).toBe("incomplete");
    expectOnlyAlert(
      slack.calls,
      "QOTD week 2026-W50 not posted: no qotd_schedule row for 2026-12-08, 2026-12-12.",
    );
  });

  it("the Monday after is required too (Sunday's leak check), and alerts the same way", async () => {
    const rows = fixtureWeekRows(realRows(), MONDAY).filter(
      (r) => r.qotd_date !== "2026-12-14",
    );
    const { deps, slack, renderer } = harness(rows);
    expect((await runWeek(MONDAY, deps)).status).toBe("incomplete");
    expectOnlyAlert(
      slack.calls,
      "QOTD week 2026-W50 not posted: no qotd_schedule row for 2026-12-14.",
    );
    expect(renderer.closed).toBe(true);
  });

  it("a dry run posts nothing and prints the message", async () => {
    const rows = fixtureWeekRows(realRows(), MONDAY).filter(
      (r) => r.qotd_date !== "2026-12-09",
    );
    const { deps, slack, logs } = harness(rows);
    expect((await runWeek(MONDAY, { ...deps, slack: null })).status).toBe(
      "incomplete",
    );
    expect(slack.calls).toHaveLength(0);
    expect(logs.join("\n")).toContain(
      "QOTD week 2026-W50 not posted: no qotd_schedule row for 2026-12-09.",
    );
  });
});

describe("the bot token's scopes are checked before anything is posted", () => {
  it("no files:write: stops, names the scope, posts nothing", async () => {
    const { deps, slack, logs, renderer } = harness(
      fixtureWeekRows(realRows(), MONDAY),
      "chat:write,files:read",
    );
    const outcome = await runWeek(MONDAY, deps);
    expect(outcome).toEqual({
      status: "missing_scope",
      week: "2026-W50",
      scopes: ["files:write"],
    });
    expect(slack.calls.map((c) => c.method)).toEqual(["auth.test"]);
    expect(logs.join("\n")).toContain("lacks files:write");
    expect(renderer.closed).toBe(true);
  });
});

describe("the weekly workflow (this repository is public)", () => {
  type Step = {
    name: string;
    if?: string;
    run?: string;
    env?: Record<string, string>;
    uses?: string;
  };
  const wf = readFileSync(
    resolve(process.cwd(), ".github/workflows/qotd-social-weekly.yml"),
    "utf8",
  );
  const doc = parseYaml(wf) as {
    on: { schedule: { cron: string }[] };
    jobs: { week: { steps: Step[] } };
  };
  const steps = doc.jobs.week.steps;

  it("runs on Thursday, after the daily schedule job", () => {
    expect(doc.on.schedule).toEqual([{ cron: "20 18 * * 4" }]);
  });

  it("uploads slides as a run artifact only on pull requests (the fixture), never a real week's", () => {
    const uploads = steps.filter((s) =>
      s.uses?.startsWith("actions/upload-artifact"),
    );
    expect(uploads.length).toBeGreaterThan(0);
    for (const u of uploads)
      expect(u.if).toContain("github.event_name == 'pull_request'");
  });

  it("secrets reach only the real post, never the pull request dry run", () => {
    const withSecrets = steps.filter((s) =>
      JSON.stringify(s).includes("secrets."),
    );
    expect(withSecrets.map((s) => s.name)).toEqual(["Weekly post"]);
    expect(withSecrets[0]?.if).toBe(
      "(github.event_name == 'schedule' || github.event_name == 'workflow_dispatch') && github.ref == 'refs/heads/main'",
    );
    // No new secrets (Karl, 2026-12-01, #1545): the missing-day alert uses the bot token.
    for (const gone of [
      "SLACK_ALERTS_WEBHOOK_URL",
      "OPS_ALERT_EMAIL",
      "RESEND_API_KEY",
      "NOTIFICATION_FROM_EMAIL",
    ])
      expect(wf).not.toContain(gone);
    expect([...new Set(wf.match(/secrets\.[A-Z_]+/g))].sort()).toEqual([
      "secrets.SLACK_BOT_TOKEN",
      "secrets.SUPABASE_SERVICE_ROLE_KEY",
      "secrets.SUPABASE_URL",
    ]);
    const dry = steps.find(
      (s) => s.name === "Weekly post (dry run on the fixture)",
    );
    expect(dry?.run).toContain("--dry-run");
    expect(dry?.run).toContain("--fixture tests/fixtures/qotd/rows.json");
  });
});

/**
 * The one Slack client for repo jobs that post to Slack (the "Lyceon bot" convention).
 *
 * @spec [docs/runbooks/slack.md; owner brief 2026-10-10 (QOTD social assets to Slack: bot token
 *       as a GitHub secret, channel ID as a variable, fail loudly); owner brief "Doc 10B Phase 1"
 *       (Karl, 2026-10-11) scope 4 (batch notification "using the bot-token convention") and
 *       answer 11 ("use one SOCIAL_SLACK_CHANNEL_ID and rename #1186's variable")]
 *       | @implemented [2026-10-11]
 *
 * Moved from scripts/slack/client.ts to shared/slack/client.ts on 2026-10-20 (owner brief
 * "Trustpilot card + Feedback across the site": the server posts new feedback to #social through
 * the same bot), so repo jobs and the server share one client; scripts/slack/client.ts re-exports
 * it unchanged.
 *
 * plain English: extracted from scripts/qotd-social/post-to-slack.ts so every job reads the same
 * two settings the same way and calls Slack the same way:
 *   * `slackConfig(env)`: SLACK_BOT_TOKEN (an `xoxb-` bot token, GitHub secret) and
 *     SLACK_CHANNEL_ID (set in the workflow from the repository variable SOCIAL_SLACK_CHANNEL_ID,
 *     which is #social). Missing or malformed fails; nothing defaults.
 *   * `slackCall`: one Web API call, its response parsed with Zod; a Slack error throws
 *     SlackCallError carrying Slack's error code only (never the token, never the payload).
 *   * `postMessage`: chat.postMessage with link unfurling off.
 *   * `escapeMrkdwn`: Slack's three control characters, and backtick runs inside code blocks.
 */
import { z } from "zod";

export const SLACK_API = "https://slack.com/api";

/** The repository variable that holds the #social channel ID (owner answer 11, 2026-10-11). */
export const SOCIAL_CHANNEL_VARIABLE = "SOCIAL_SLACK_CHANNEL_ID";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export type SlackConfig = { token: string; channel: string };

/**
 * Why `slackConfig` refused, as a code a log can carry (owner brief "Feedback → Slack: log the
 * real reason", Karl 2026-10-21): the human-readable `error` stays for the CLI jobs.
 */
export const SLACK_CONFIG_REASONS = [
  "token_missing",
  "token_not_bot",
  "channel_invalid",
] as const;
export type SlackConfigReason = (typeof SLACK_CONFIG_REASONS)[number];

export type SlackConfigResult =
  | { ok: true; value: SlackConfig }
  | { ok: false; error: string; reason: SlackConfigReason };

/** The bot token and channel from the environment; missing or malformed fails, never defaults. */
export function slackConfig(env: NodeJS.ProcessEnv): SlackConfigResult {
  const token = env.SLACK_BOT_TOKEN?.trim() ?? "";
  const channel = env.SLACK_CHANNEL_ID?.trim() ?? "";
  if (token === "") {
    return {
      ok: false,
      error:
        "SLACK_BOT_TOKEN is not set (GitHub secret SLACK_BOT_TOKEN; see docs/runbooks/slack.md)",
      reason: "token_missing",
    };
  }
  if (!token.startsWith("xoxb-")) {
    return {
      ok: false,
      error: "SLACK_BOT_TOKEN is not a bot token (xoxb-…)",
      reason: "token_not_bot",
    };
  }
  if (!/^[CG][A-Z0-9]{8,}$/.test(channel)) {
    return {
      ok: false,
      error: `SLACK_CHANNEL_ID is not set or is not a channel ID (GitHub variable ${SOCIAL_CHANNEL_VARIABLE}, e.g. C0123456789)`,
      reason: "channel_invalid",
    };
  }
  return { ok: true, value: { token, channel } };
}

/**
 * Slack's mrkdwn escaping: &, < and > are its control characters (also inside code). A run of
 * backticks would close a code block early, so a zero-width space breaks each pair up.
 */
export function escapeMrkdwn(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/`(?=`)/g, "`​");
}

/**
 * escapeMrkdwn undone: the text a reader copies out of a Slack message, for a file written from
 * the same text (the worked examples' captions.md record, whose YouTube link carries "&").
 */
export function unescapeMrkdwn(text: string): string {
  return text
    .replace(/`\u200b/g, "`")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&");
}

export type FetchLike = (
  input: string,
  init: {
    method: string;
    headers?: Record<string, string>;
    body?: string | Uint8Array;
  },
) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  /** Response headers; real fetch has them (auth.test's x-oauth-scopes is read from here). */
  headers?: { get(name: string): string | null };
}>;

/**
 * A failed Slack call. `code` is safe to log: Slack's own error code (`not_in_channel`,
 * `invalid_auth`, …), `http_<status>`, or a fixed word of ours; never the token or the payload.
 */
export class SlackCallError extends Error {
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "SlackCallError";
    this.code = /^[a-z0-9_]{1,64}$/.test(code) ? code : "unrecognised";
  }
}

const slackError = z.object({ ok: z.literal(false), error: z.string() });
export const postMessageOk = z.object({ ok: z.literal(true), ts: z.string() });

/** One Slack Web API call; the parsed success payload, or SlackCallError with Slack's code. */
export async function slackCall<T>(
  fetchImpl: FetchLike,
  token: string,
  method: string,
  body: { json: Record<string, unknown> } | { form: Record<string, string> },
  okSchema: z.ZodType<T>,
): Promise<T> {
  const init =
    "json" in body
      ? {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json; charset=utf-8",
          },
          body: JSON.stringify(body.json),
        }
      : {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams(body.form).toString(),
        };
  const res = await fetchImpl(`${SLACK_API}/${method}`, init);
  if (!res.ok) {
    throw new SlackCallError(
      `${method}: HTTP ${res.status}`,
      `http_${res.status}`,
    );
  }
  const payload: unknown = await res.json();
  const good = okSchema.safeParse(payload);
  if (good.success) return good.data;
  const bad = slackError.safeParse(payload);
  const code = bad.success ? bad.data.error : "unexpected_response";
  throw new SlackCallError(`${method}: ${code}`, code);
}

/**
 * chat.postMessage, link previews off. Returns the message timestamp. With `threadTs` the message
 * is a reply in that message's thread (the weekly worked-example set, Karl 2026-11-14).
 */
export async function postMessage(
  config: SlackConfig,
  text: string,
  fetchImpl: FetchLike,
  threadTs?: string,
): Promise<string> {
  const message = await slackCall(
    fetchImpl,
    config.token,
    "chat.postMessage",
    {
      json: {
        channel: config.channel,
        text,
        unfurl_links: false,
        unfurl_media: false,
        ...(threadTs ? { thread_ts: threadTs } : {}),
      },
    },
    postMessageOk,
  );
  return message.ts;
}

const uploadUrlOk = z.object({
  ok: z.literal(true),
  upload_url: z.string().url(),
  file_id: z.string().min(1),
});
const completeOk = z.object({
  ok: z.literal(true),
  files: z.array(z.object({ id: z.string() })).min(1),
});

/** One file for `shareFiles`: its name, its bytes and (for an image) its alt text. */
export type SlackUpload = {
  filename: string;
  bytes: Uint8Array;
  altText?: string;
};

/**
 * @spec [docs/runbooks/slack.md ("one app, one token, one channel variable and one client");
 *       owner brief "TikTok — October SAT score release" (Karl, 2026-10-16) "posted to #social in
 *       Slack (existing bot)"] | @implemented [2026-10-16] (moved here from
 *       scripts/qotd-social/post-to-slack.ts so the QOTD images and the social video share it)
 *
 * plain English: Slack's standard external upload. For each file, files.getUploadURLExternal,
 * then the bytes to the returned URL (only ever an https *.slack.com host; the token never goes
 * there); then one files.completeUploadExternal shares them all in the channel with one comment.
 * Returns the IDs of the files Slack accepted. Any failure throws SlackCallError with no token or
 * payload.
 */
async function uploadAndComplete(
  config: SlackConfig,
  files: readonly SlackUpload[],
  initialComment: string,
  fetchImpl: FetchLike,
  threadTs?: string,
): Promise<string[]> {
  const fileIds: { id: string; title: string }[] = [];
  for (const file of files) {
    const form: Record<string, string> = {
      filename: file.filename,
      length: String(file.bytes.length),
    };
    if (file.altText !== undefined) form.alt_txt = file.altText;
    const target = await slackCall(
      fetchImpl,
      config.token,
      "files.getUploadURLExternal",
      { form },
      uploadUrlOk,
    );
    const uploadUrl = new URL(target.upload_url);
    if (
      uploadUrl.protocol !== "https:" ||
      !uploadUrl.hostname.endsWith(".slack.com")
    ) {
      throw new SlackCallError(
        "files.getUploadURLExternal: upload_url is not a Slack https URL",
        "bad_upload_url",
      );
    }
    const put = await fetchImpl(target.upload_url, {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream" },
      body: new Uint8Array(file.bytes),
    });
    if (!put.ok) {
      throw new SlackCallError(
        `upload of ${file.filename}: HTTP ${put.status}`,
        `http_${put.status}`,
      );
    }
    fileIds.push({ id: target.file_id, title: file.filename });
  }
  const shared = await slackCall(
    fetchImpl,
    config.token,
    "files.completeUploadExternal",
    {
      json: {
        files: fileIds,
        channel_id: config.channel,
        initial_comment: initialComment,
        ...(threadTs ? { thread_ts: threadTs } : {}),
      },
    },
    completeOk,
  );
  return shared.files.map((f) => f.id);
}

/** Upload and share files in the channel; returns how many Slack shared (see uploadAndComplete). */
export async function shareFiles(
  config: SlackConfig,
  files: readonly SlackUpload[],
  initialComment: string,
  fetchImpl: FetchLike,
): Promise<number> {
  return (await uploadAndComplete(config, files, initialComment, fetchImpl))
    .length;
}

const shareList = z.record(z.string(), z.array(z.object({ ts: z.string() })));
const fileInfoOk = z.object({
  ok: z.literal(true),
  file: z.object({
    id: z.string(),
    shares: z
      .object({ public: shareList.optional(), private: shareList.optional() })
      .optional(),
  }),
});

/** How long to wait for Slack to finish sharing an upload, and how often to look. */
export type ShareWait = {
  timeoutMs: number;
  intervalMs: number;
  sleep: (ms: number) => Promise<void>;
};

export const DEFAULT_SHARE_WAIT: ShareWait = {
  timeoutMs: 60_000,
  intervalMs: 1_000,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/**
 * Upload and share files, then wait until Slack reports every one of them shared in the channel
 * before returning.
 *
 * @spec [owner brief "QOTD #social posts: fixed order, numbered labels" (Karl, 2026-10-26):
 *       "each message (including file uploads) must be fully posted and confirmed before the
 *       next starts"] | @implemented [2026-10-26]
 *
 * plain English: files.completeUploadExternal returns before Slack has posted the files in the
 * channel (the share is finished in the background), which is why the images used to land after
 * messages sent later. So each file is looked up with files.info until its `shares` list the
 * channel. Needs the bot scope `files:read` (docs/runbooks/slack.md); without it Slack answers
 * `missing_scope` and the call throws, loudly, rather than posting out of order. Not confirmed
 * within the wait: throws `share_not_confirmed`. Returns the shared file IDs, in upload order.
 */
export async function shareFilesConfirmed(
  config: SlackConfig,
  files: readonly SlackUpload[],
  initialComment: string,
  fetchImpl: FetchLike,
  wait: ShareWait = DEFAULT_SHARE_WAIT,
  threadTs?: string,
): Promise<string[]> {
  const ids = await uploadAndComplete(
    config,
    files,
    initialComment,
    fetchImpl,
    threadTs,
  );
  for (const id of ids) {
    let waited = 0;
    for (;;) {
      const info = await slackCall(
        fetchImpl,
        config.token,
        "files.info",
        { form: { file: id } },
        fileInfoOk,
      );
      const shares = info.file.shares;
      const inChannel =
        (shares?.public?.[config.channel]?.length ?? 0) > 0 ||
        (shares?.private?.[config.channel]?.length ?? 0) > 0;
      if (inChannel) break;
      if (waited >= wait.timeoutMs) {
        throw new SlackCallError(
          `files.info: ${id} not shared in the channel after ${wait.timeoutMs}ms`,
          "share_not_confirmed",
        );
      }
      await wait.sleep(wait.intervalMs);
      waited += wait.intervalMs;
    }
  }
  return ids;
}

const authTestOk = z.object({ ok: z.literal(true) });

/**
 * The bot scopes the token lacks, from `needed`. Null when Slack did not say which scopes the
 * token has (no x-oauth-scopes header), so the caller cannot tell and goes on.
 *
 * @spec [owner brief "QOTD social output" (Karl, 2026-12-01): "If the bot token lacks
 *       files:write, stop and tell me the scope to add"] | @implemented [2026-12-01]
 *
 * plain English: auth.test is the cheapest authenticated call; Slack answers it with the token's
 * granted scopes in the `x-oauth-scopes` response header. Checked BEFORE anything is posted, so a
 * missing scope stops the run with the scope's name rather than half-posting a thread. An invalid
 * token throws SlackCallError (`invalid_auth`) as any other call does.
 */
export async function missingBotScopes(
  config: SlackConfig,
  needed: readonly string[],
  fetchImpl: FetchLike,
): Promise<string[] | null> {
  const res = await fetchImpl(`${SLACK_API}/auth.test`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "",
  });
  if (!res.ok) {
    throw new SlackCallError(
      `auth.test: HTTP ${res.status}`,
      `http_${res.status}`,
    );
  }
  const payload: unknown = await res.json();
  if (!authTestOk.safeParse(payload).success) {
    const bad = slackError.safeParse(payload);
    const code = bad.success ? bad.data.error : "unexpected_response";
    throw new SlackCallError(`auth.test: ${code}`, code);
  }
  const header = res.headers?.get("x-oauth-scopes") ?? null;
  if (header === null) return null;
  const granted = new Set(header.split(",").map((s) => s.trim()));
  return needed.filter((scope) => !granted.has(scope));
}

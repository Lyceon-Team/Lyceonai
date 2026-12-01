/**
 * The weekly #social QOTD post: which days, what each thread reply says, and the scheduling
 * prompt. Pure; scripts/qotd-social/weekly.ts does the reading, rendering and posting.
 *
 * @spec [owner brief "QOTD social output" (Karl, 2026-12-01): one weekly post, sent Thursday,
 *       covering next Mon-Sun; top message "QOTD week <YYYY-Www> ready"; one thread reply per day
 *       with that day's carousel slides as files named <YYYY-MM-DD>_QOTD_slide-<n>.png plus the
 *       nightly post's caption blocks; last reply one code block with the scheduling prompt, its
 *       wording fixed by the brief; Karl's ruling 2026-12-01 (in session): the scheduled time is
 *       04:52 UTC the day after, shown in US Eastern]
 *       | @implemented [2026-12-01]
 *
 * plain English:
 *   * The week is the Monday after the run day through the Sunday after that (ISO week naming).
 *     A Thursday run covers the Monday 4 days later.
 *   * Each day D is posted once D's question has closed: 04:00 UTC on D+1 ends day D, so the
 *     carousel, whose third slide is D's answer, goes out at 04:52 UTC on D+1. In US Eastern that
 *     is 11:52 PM on D in winter (EST) and 12:52 AM on D+1 in summer (EDT): the label says which,
 *     so the answer never goes out while D's question is live. (Karl's text said 11:52 PM
 *     Eastern; in daylight time that is 03:52 UTC, before the close. Ruled 2026-12-01: keep the
 *     UTC time, show it in Eastern.)
 *   * The prompt's text is the brief's, word for word; only the {…} parts are filled.
 */
import { escapeMrkdwn } from "../slack/client";
import { isoWeekCycle } from "../content/schedule";
import {
  qotdDateSchema,
  qotdSocialWeekDaySchema,
  type QotdSocialWeekDay,
} from "../../packages/shared/src/qotd-schema";

/** The posting time, UTC, on the day AFTER the question's day (after the 04:00 UTC close). */
export const QOTD_WEEK_POST_UTC = "04:52";
export const QOTD_WEEK_SLIDES = [1, 2, 3] as const;

function addDays(date: string, days: number): string {
  const d = new Date(`${qotdDateSchema.parse(date)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The first Monday strictly after `today` (a Thursday gives the Monday 4 days on). */
export function nextWeekMonday(today: string): string {
  const weekday = new Date(
    `${qotdDateSchema.parse(today)}T00:00:00Z`,
  ).getUTCDay();
  // getUTCDay: Sunday 0 ... Saturday 6. Days to the NEXT Monday: Mon 7, Tue 6, ..., Sun 1.
  return addDays(today, (8 - weekday) % 7 || 7);
}

/** The Monday of an ISO week "YYYY-Www", or null when the name is not one. */
export function isoWeekMonday(week: string): string | null {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!m) return null;
  const year = Number(m[1]);
  const n = Number(m[2]);
  // Week 1 holds January 4th; its Monday is the Monday on or before it.
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Weekday = jan4.getUTCDay() === 0 ? 7 : jan4.getUTCDay();
  jan4.setUTCDate(jan4.getUTCDate() - (jan4Weekday - 1) + (n - 1) * 7);
  const monday = jan4.toISOString().slice(0, 10);
  return n >= 1 && isoWeekCycle(monday) === week ? monday : null;
}

/** The ISO week name of a Monday, e.g. "2026-W50". */
export function weekName(monday: string): string {
  return isoWeekCycle(monday);
}

/** Monday to Sunday. */
export function weekDates(monday: string): string[] {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday, i));
}

/**
 * The days whose rows the post needs: the seven, plus the Monday after (Sunday's carousel goes
 * out once that Monday is live, and the leak check compares Sunday's slides against it).
 */
export function requiredDates(monday: string): string[] {
  return [...weekDates(monday), addDays(monday, 7)];
}

/** Required days with no row, in date order. Empty = the week can be posted. */
export function missingDates(
  required: readonly string[],
  rowDates: readonly string[],
): string[] {
  const have = new Set(rowDates);
  return required.filter((d) => !have.has(d));
}

/** The Slack file name of slide n of day `date`. */
export function weekSlideFile(date: string, n: number): string {
  return `${qotdDateSchema.parse(date)}_QOTD_slide-${n}.png`;
}

/**
 * When day `date`'s carousel is scheduled, in US Eastern: "Mon Dec 7, 11:52 PM US Eastern"
 * (04:52 UTC on the next day; "Tue Jun 9, 12:52 AM US Eastern" in daylight time).
 */
export function scheduledLabel(date: string): string {
  const at = new Date(`${addDays(date, 1)}T${QOTD_WEEK_POST_UTC}:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(at);
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("weekday")} ${part("month")} ${part("day")}, ${part("hour")}:${part("minute")} ${part("dayPeriod")} US Eastern`;
}

/** The top-level message. */
export function weekHeader(week: string): string {
  return `QOTD week ${week} ready`;
}

/** A copy block: Slack shows a copy button on it. */
function copyBlock(text: string): string {
  return ["```", escapeMrkdwn(text), "```"].join("\n");
}

/**
 * One day's thread reply (the comment on its three slides): the date and scheduled time, then
 * the nightly post's caption blocks, each opened by its one-word platform line (Karl's rulings
 * 2026-11-02): TikTok caption and keywords, Instagram caption, Facebook caption.
 */
export function dayReplyText(day: QotdSocialWeekDay): string {
  const d = qotdSocialWeekDaySchema.parse(day);
  return [
    `*${escapeMrkdwn(scheduledLabel(d.qotd_date))}*`,
    "*TikTok*",
    copyBlock(d.tiktok_caption),
    copyBlock(d.tiktok_keywords.join("\n")),
    "*Instagram*",
    copyBlock(d.instagram_caption),
    "*Facebook*",
    copyBlock(d.facebook_caption),
  ].join("\n");
}

/** The scheduling prompt, plain text, exactly the brief's wording with the {…} parts filled. */
export function weekPrompt(days: readonly QotdSocialWeekDay[]): string {
  const parsed = days.map((d) => qotdSocialWeekDaySchema.parse(d));
  const blocks = parsed.map((d) =>
    [
      `DATE: ${scheduledLabel(d.qotd_date)}`,
      `SLIDES (in order): ${d.slides.join(", ")}`,
      "TikTok (photo carousel) caption:",
      d.tiktok_caption,
      "Instagram (carousel post) caption:",
      d.instagram_caption,
      "Facebook (photo post with all slides, on the Lyceon Page, posted separately, not cross-posted from Instagram) caption:",
      d.facebook_caption,
    ].join("\n"),
  );
  return [
    `Schedule this week's ${parsed.length} Question of the Day carousels (slides attached) on TikTok, Instagram and Facebook. Schedule only; don't publish anything right away. Don't like, comment, follow, message, delete or change any setting. If a site asks me to log in or verify, stop and tell me.`,
    "",
    blocks.join("\n\n"),
    "",
    "RULES",
    "- Keep the slide order exactly as listed.",
    "- TikTok: add a popular instrumental sound from TikTok's suggestions.",
    "- If a scheduled time has already passed, schedule it 15 minutes from now.",
    "- If something fails, skip it, carry on, and list it at the end.",
    "",
    "WHEN DONE, give me one table: Date | Platform | Scheduled time | Status (scheduled / failed + why) | Link if shown.",
  ].join("\n");
}

/** The last thread reply: the prompt as ONE code block. */
export function weekPromptMessage(days: readonly QotdSocialWeekDay[]): string {
  return copyBlock(weekPrompt(days));
}

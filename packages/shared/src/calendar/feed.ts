/**
 * The study-calendar subscription feed: its wire schemas and the pure mapping from derived
 * calendar days to calendar events.
 *
 * @spec [owner brief "Study Calendar Export (iCal / Google Calendar / Outlook)" (2026-12-08);
 *        owner rulings of 2026-12-08 on that brief (SCL-291): the
 *        secret-URL feed is an allowed calendar read (Doc 05F §7.12, Doc 01 §7), one ALL-DAY event
 *        per study day (Doc 05F §17.1: "a block has no clock time"), students 13+ only, events
 *        link to `/calendar?date=`, horizon = the plan's own (R-08-02) plus the test date]
 *        | @implemented [2026-12-08]
 *
 * plain English: the feed shows what the student's calendar already shows, through the same
 * derivation. This module only TURNS derived `CalendarDay`s into events; it reads nothing and
 * derives no plan state of its own. Each study day with blocks becomes one all-day event, named
 * from the same `titleOf` the app's cards use, with a check mark on each completed block. The
 * test date is one more all-day event. Nothing personal goes in: no name, email, score or
 * target score, only block titles, the domains a block practises, and links into the app.
 *
 * Expected outcome: a calendar app shows the same days and blocks as the in-app calendar, on
 * the same local dates. Trade-offs: all-day events cannot be wrong about time zones or DST,
 * because they carry no time; the cost is no time of day, which the plan does not have.
 *
 * Event identity: `UID` is the local date plus the feed's own random id. The same day keeps
 * the same UID however often the plan regenerates, so a calendar app updates the event in
 * place; a day that loses all its blocks drops out of the feed and out of the app. The feed id
 * is a random row id, not the student id, so the UID identifies no one. Resetting the link
 * makes a new feed id, and so a new set of UIDs for the new subscription.
 */
import { z } from "zod";
import { addDaysToLocalDate, type LocalDate } from "./time.js";
import { titleOf } from "./labels.js";
import type { CalendarDay } from "./read-model.js";

// ── Wire schemas ────────────────────────────────────────────────────────────

/**
 * The feed secret: 32 random bytes, base64url, no padding (43 characters). A request whose
 * token does not have this shape is answered exactly like an unknown token (404).
 */
export const calendarFeedTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export type CalendarFeedToken = z.infer<typeof calendarFeedTokenSchema>;

/** `GET /api/public/calendar/study-plan.ics?t=<token>` — the token rides in the query, never the path. */
export const calendarFeedQuerySchema = z
  .object({ t: calendarFeedTokenSchema })
  .strict();

/** `GET /api/calendar/feed` — whether the student has a live link, never the link itself. */
export const calendarFeedStatusResponseSchema = z.discriminatedUnion("status", [
  z
    .object({ status: z.literal("active"), created_at: z.string().min(1) })
    .strict(),
  z.object({ status: z.literal("none") }).strict(),
]);
export type CalendarFeedStatusResponse = z.infer<
  typeof calendarFeedStatusResponseSchema
>;

/**
 * `POST /api/calendar/feed` — a new link, replacing any old one. The ONLY time the URL is ever
 * sent: the server keeps a hash, so it cannot show the link again.
 */
export const calendarFeedIssueResponseSchema = z
  .object({
    status: z.literal("active"),
    created_at: z.string().min(1),
    /** The https URL of the feed. Subscribe links are derived from it (`feedSubscribeLinks`). */
    url: z.string().url(),
  })
  .strict();
export type CalendarFeedIssueResponse = z.infer<
  typeof calendarFeedIssueResponseSchema
>;

// ── Subscribe links ─────────────────────────────────────────────────────────

export type FeedSubscribeLinks = {
  /** Google Calendar "add by URL". */
  google: string;
  /** Apple Calendar (and most desktop clients): the same feed over `webcal://`. */
  apple: string;
  /** Outlook on the web: add a subscribed calendar from a URL. */
  outlook: string;
  /** The plain https URL, for anything else. */
  copy: string;
};

/** The four ways to subscribe, all from the one feed URL. */
export function feedSubscribeLinks(feedUrl: string): FeedSubscribeLinks {
  const webcal = feedUrl.replace(/^https?:\/\//, "webcal://");
  return {
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    apple: webcal,
    outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feedUrl)}&name=${encodeURIComponent(CALENDAR_FEED_NAME)}`,
    copy: feedUrl,
  };
}

// ── Events ──────────────────────────────────────────────────────────────────

export const CALENDAR_FEED_NAME = "Lyceon Study Plan";

/** One all-day event, as the server serialises it (RFC 5545 VEVENT). */
export type FeedEvent = {
  uid: string;
  /** All-day: the event's local date, and the exclusive end date (the next day). */
  start: LocalDate;
  end: LocalDate;
  summary: string;
  description: string;
  url: string;
};

export type FeedEventsInput = {
  /** The student's derived days, as the calendar read returns them. */
  days: readonly CalendarDay[];
  /** The student's own today, in their calendar zone. Earlier days are left out. */
  today: LocalDate;
  /** The effective SAT date, or null. Shown only when it is today or later. */
  testDate: LocalDate | null;
  /** The feed's random id (never the student id): the UID suffix. */
  feedId: string;
  /** The app's public origin, without a trailing slash, e.g. https://lyceon.ai. */
  siteUrl: string;
};

const CHECK = "✓";

/** The link that opens the in-app calendar on that day. */
export function feedDayUrl(siteUrl: string, date: LocalDate): string {
  return `${siteUrl}/calendar?date=${date}`;
}

function blockLine(entry: CalendarDay["blocks"][number]): string {
  const title = titleOf(entry.block);
  return entry.status === "completed" ? `${CHECK} ${title}` : title;
}

function blockDetail(entry: CalendarDay["blocks"][number]): string {
  const block = entry.block;
  if (block.block_type === "practice" && block.scope.level === "domain") {
    const mix = block.scope.mix
      .map((item) => `${item.domain} ${item.count}`)
      .join(", ");
    return `${blockLine(entry)} (${mix})`;
  }
  return blockLine(entry);
}

/**
 * One all-day event per study day that has blocks, from `today` on, plus the test day.
 * Days are emitted in date order; a day with no blocks (rest, cleared, or not planned) has no
 * event, so a block that leaves the plan leaves the calendar app too.
 */
export function feedEvents(input: FeedEventsInput): FeedEvent[] {
  const events: FeedEvent[] = [];
  const days = [...input.days]
    .filter((day) => day.local_date >= input.today && day.blocks.length > 0)
    .sort((a, b) => (a.local_date < b.local_date ? -1 : 1));
  for (const day of days) {
    const url = feedDayUrl(input.siteUrl, day.local_date);
    const lines = day.blocks.map(blockDetail);
    events.push({
      uid: `day-${day.local_date}-${input.feedId}@lyceon.ai`,
      start: day.local_date,
      end: addDaysToLocalDate(day.local_date, 1),
      summary: `Lyceon · ${day.blocks.map(blockLine).join(", ")}`,
      description: [...lines, "", `Open in Lyceon: ${url}`].join("\n"),
      url,
    });
  }
  if (input.testDate !== null && input.testDate >= input.today) {
    const url = feedDayUrl(input.siteUrl, input.testDate);
    events.push({
      uid: `sat-${input.testDate}-${input.feedId}@lyceon.ai`,
      start: input.testDate,
      end: addDaysToLocalDate(input.testDate, 1),
      summary: "SAT test day",
      description: `Your SAT. Open your plan in Lyceon: ${url}`,
      url,
    });
  }
  return events;
}

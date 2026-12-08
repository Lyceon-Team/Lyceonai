/**
 * The calendar subscription feed's pure parts: days → events, the subscribe links, the token
 * shape, and the RFC 5545 text the server sends.
 *
 * @spec [owner brief "Study Calendar Export" (2026-12-08); SCL-291] | @implemented [2026-12-08]
 *
 * plain English: the days come from the pinned golden student read
 * (`__golden__/calendar-read.student.json`), which is REAL output of the calendar's derivation
 * over the three-zone fixture, never a hand-built day. Each property the brief names is one
 * test: one event per planned day from today, none for an empty day, a UID that survives plan
 * regeneration and identifies no one, a ✓ on completed blocks, the test day, nothing personal,
 * and text a strict RFC 5545 reader accepts (CRLF, 75-octet folding that never splits a
 * character, required properties, all-day dates).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  calendarDaySchema,
  calendarFeedQuerySchema,
  calendarFeedTokenSchema,
  feedEvents,
  feedSubscribeLinks,
  titleOf,
  type CalendarDay,
} from "../../packages/shared/src/calendar";
import { renderCalendarFeed } from "../../server/services/calendar/feed-service";
import { newCalendarFeedToken } from "../../server/lib/calendar-feed-tokens";

const golden = z
  .object({ days: z.array(calendarDaySchema), profile: z.unknown() })
  .passthrough()
  .parse(
    JSON.parse(
      readFileSync(
        join(__dirname, "__golden__/calendar-read.student.json"),
        "utf8",
      ),
    ),
  );
const DAYS: CalendarDay[] = golden.days;
const FEED_ID = "f0f0f0f0-0000-4000-8000-000000000001";
const SITE = "https://lyceon.ai";
const TODAY = "2026-09-19";
const STAMP = new Date("2026-09-19T17:00:00.000Z");

function events(
  days: readonly CalendarDay[] = DAYS,
  testDate: string | null = null,
) {
  return feedEvents({
    days,
    today: TODAY,
    testDate,
    feedId: FEED_ID,
    siteUrl: SITE,
  });
}

/** RFC 5545 §3.1: undo line folding (CRLF followed by one space or tab). */
function unfold(text: string): string[] {
  return text.replace(/\r\n[ \t]/g, "").split("\r\n");
}

describe("feedEvents over the real student read", () => {
  it("one event per planned day from today, in date order; none before today or for an empty day", () => {
    const planned = DAYS.filter(
      (d) => d.local_date >= TODAY && d.blocks.length > 0,
    );
    // Presence first: the fixture has planned days on both sides of today, and empty days.
    expect(planned.length).toBeGreaterThan(1);
    expect(DAYS.some((d) => d.local_date < TODAY && d.blocks.length > 0)).toBe(
      true,
    );
    expect(
      DAYS.some((d) => d.local_date >= TODAY && d.blocks.length === 0),
    ).toBe(true);
    const out = events();
    expect(out.map((e) => e.start)).toEqual(planned.map((d) => d.local_date));
  });

  it("each event is all day: it ends the next day, and names every block with the app's own title", () => {
    for (const event of events()) {
      const day = DAYS.find((d) => d.local_date === event.start);
      expect(day).toBeDefined();
      const next = new Date(`${event.start}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      expect(event.end).toBe(next.toISOString().slice(0, 10));
      for (const entry of day?.blocks ?? []) {
        expect(event.summary).toContain(titleOf(entry.block));
      }
      expect(event.url).toBe(`${SITE}/calendar?date=${event.start}`);
      expect(event.description).toContain(event.url);
    }
  });

  it("a completed block carries a ✓, and a block that is not completed does not", () => {
    const day = DAYS.find(
      (d) =>
        d.local_date >= TODAY && d.blocks.some((b) => b.status === "completed"),
    );
    expect(day).toBeDefined();
    const event = events().find((e) => e.start === day?.local_date);
    const done = day?.blocks.find((b) => b.status === "completed");
    expect(event?.summary).toContain(`✓ ${titleOf(done!.block)}`);
    const open = events().find((e) =>
      DAYS.find((d) => d.local_date === e.start)?.blocks.every(
        (b) => b.status !== "completed",
      ),
    );
    expect(open).toBeDefined();
    expect(open?.summary).not.toContain("✓");
  });

  it("a regenerated plan (new block ids, same days) keeps every UID; a day that loses its blocks drops out", () => {
    const before = events();
    const regenerated = DAYS.map((d) => ({
      ...d,
      blocks: d.blocks.map((b) => ({
        ...b,
        block: { ...b.block, block_id: crypto.randomUUID() },
      })),
    }));
    expect(events(regenerated).map((e) => e.uid)).toEqual(
      before.map((e) => e.uid),
    );
    const dropped = before[0]!.start;
    const cleared = DAYS.map((d) =>
      d.local_date === dropped ? { ...d, blocks: [] } : d,
    );
    const after = events(cleared);
    expect(after.map((e) => e.start)).not.toContain(dropped);
    expect(after).toHaveLength(before.length - 1);
  });

  it("UIDs are unique, carry the feed id, and carry no block id", () => {
    const out = events(DAYS, "2026-11-07");
    expect(new Set(out.map((e) => e.uid)).size).toBe(out.length);
    const blockIds = DAYS.flatMap((d) => d.blocks.map((b) => b.block.block_id));
    expect(blockIds.length).toBeGreaterThan(0);
    for (const event of out) {
      expect(event.uid.endsWith(`-${FEED_ID}@lyceon.ai`)).toBe(true);
      for (const id of blockIds) expect(event.uid).not.toContain(id);
    }
  });

  it("the test day is one more all-day event, and a test date already past is left out", () => {
    const withTest = events(DAYS, "2026-11-07");
    const sat = withTest.find((e) => e.uid.startsWith("sat-"));
    expect(sat).toMatchObject({
      start: "2026-11-07",
      end: "2026-11-08",
      summary: "SAT test day",
    });
    expect(
      events(DAYS, "2026-09-01").some((e) => e.uid.startsWith("sat-")),
    ).toBe(false);
    expect(events(DAYS, null).some((e) => e.uid.startsWith("sat-"))).toBe(
      false,
    );
  });

  it("an empty plan is an empty list, not an error", () => {
    expect(events([])).toEqual([]);
  });
});

describe("renderCalendarFeed: RFC 5545", () => {
  const text = renderCalendarFeed(events(DAYS, "2026-11-07"), STAMP);
  const physical = text.split("\r\n");
  const lines = unfold(text);

  it("every line ends with CRLF, the last included; no bare LF", () => {
    expect(text.endsWith("\r\n")).toBe(true);
    expect(text.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
  });

  it("no physical line is longer than 75 octets, and folding never splits a character", () => {
    // Presence: the fixture's descriptions are long enough to fold, and hold "·" (2 octets).
    expect(physical.some((l) => l.startsWith(" "))).toBe(true);
    expect(text).toContain("·");
    for (const line of physical) {
      expect(Buffer.byteLength(line, "utf8"), line).toBeLessThanOrEqual(75);
      expect(line).not.toContain("�");
    }
    // Unfolding gives back every summary exactly as built.
    for (const event of events(DAYS, "2026-11-07")) {
      expect(lines).toContain(`SUMMARY:${event.summary.replace(/,/g, "\\,")}`);
    }
  });

  it("one VCALENDAR with VERSION:2.0 and PRODID; every VEVENT has UID, DTSTAMP and all-day DTSTART < DTEND", () => {
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines.at(-2)).toBe("END:VCALENDAR");
    expect(lines).toContain("VERSION:2.0");
    expect(lines.some((l) => l.startsWith("PRODID:"))).toBe(true);
    expect(lines).toContain("X-WR-CALNAME:Lyceon Study Plan");
    const begins = lines.filter((l) => l === "BEGIN:VEVENT").length;
    expect(begins).toBe(lines.filter((l) => l === "END:VEVENT").length);
    expect(begins).toBe(events(DAYS, "2026-11-07").length);
    let block: string[] = [];
    for (const line of lines) {
      if (line === "BEGIN:VEVENT") block = [];
      else if (line === "END:VEVENT") {
        const get = (p: string) => block.find((l) => l.startsWith(p));
        expect(get("UID:")).toBeDefined();
        expect(get("DTSTAMP:")).toMatch(/^DTSTAMP:\d{8}T\d{6}Z$/);
        const start = get("DTSTART;VALUE=DATE:")?.slice(-8);
        const end = get("DTEND;VALUE=DATE:")?.slice(-8);
        expect(start).toMatch(/^\d{8}$/);
        expect(end).toMatch(/^\d{8}$/);
        expect(Number(end)).toBeGreaterThan(Number(start));
      } else block.push(line);
    }
  });

  it("an all-day date is the same whatever zone the server runs in", () => {
    const original = process.env.TZ;
    try {
      process.env.TZ = "Pacific/Kiritimati";
      const far = renderCalendarFeed(events(), STAMP);
      process.env.TZ = "America/Los_Angeles";
      expect(renderCalendarFeed(events(), STAMP)).toBe(far);
    } finally {
      process.env.TZ = original;
    }
  });
});

describe("subscribe links and the token", () => {
  const url = `${SITE}/api/public/calendar/study-plan.ics?t=${"a".repeat(43)}`;

  it("Google adds the webcal URL by cid; Apple is the webcal URL; Outlook adds the https URL; Copy is the URL", () => {
    const links = feedSubscribeLinks(url);
    const webcal = url.replace("https://", "webcal://");
    expect(links.apple).toBe(webcal);
    expect(links.google).toBe(
      `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    );
    expect(new URL(links.outlook).searchParams.get("url")).toBe(url);
    expect(new URL(links.outlook).searchParams.get("name")).toBe(
      "Lyceon Study Plan",
    );
    expect(links.copy).toBe(url);
  });

  it("a new token is 43 base64url characters, matches the schema, and hashes to 64 hex", () => {
    const { token, tokenHash } = newCalendarFeedToken();
    expect(calendarFeedTokenSchema.safeParse(token).success).toBe(true);
    expect(tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(newCalendarFeedToken().token).not.toBe(token);
  });

  it("the query refuses a malformed token and any extra parameter", () => {
    expect(calendarFeedQuerySchema.safeParse({ t: "short" }).success).toBe(
      false,
    );
    expect(
      calendarFeedQuerySchema.safeParse({ t: `${"a".repeat(42)}!` }).success,
    ).toBe(false);
    expect(
      calendarFeedQuerySchema.safeParse({ t: "a".repeat(43), x: "1" }).success,
    ).toBe(false);
    expect(
      calendarFeedQuerySchema.safeParse({ t: "a".repeat(43) }).success,
    ).toBe(true);
  });
});

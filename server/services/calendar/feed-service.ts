/**
 * The calendar subscription feed: who may have one, and the iCalendar document itself.
 *
 * @spec [owner brief "Study Calendar Export (iCal / Google Calendar / Outlook)" (2026-12-08);
 *        owner rulings of 2026-12-08 on it (SCL-291): the secret-URL read is allowed
 *        (Doc 05F §7.12, Doc 01 §7), students 13+ only (Privacy Policy v7 §4.3), one all-day event
 *        per study day; Doc 05F INV-08-11 (`calendar_access` on every calendar read), INV-08-10
 *        (no question content), R-08-09 / §16 (lapse: no access, rows retained); SCL-187 (the
 *        under-13 rule, here stricter: no feed at all)] | @implemented [2026-12-08]
 *
 * plain English: a calendar app fetching the link carries no session, so the checks the
 * signed-in calendar gets from middleware are made here, on EVERY fetch, from the database:
 * the link's owner is a student, is known to be 13 or over, has no deletion requested, and has
 * `calendar_access` today. Any "no" makes the feed not exist (the route answers 404, the same
 * as a revoked or unknown link), so a lapsed or deleted account's link simply stops working.
 * The days come from `readFeedDays` (the student calendar's own derivation) and become events
 * through the shared `feedEvents`; `ical-generator` writes the RFC 5545 text.
 *
 * Trade-offs: the entitlement and age checks cost two reads per fetch; calendar apps poll every
 * few hours and the route is rate-limited per feed, so this is cheap, and a cached answer would
 * keep a lapsed account's feed alive. Edge cases: a student with no finished setup gets a valid,
 * empty calendar; a profile whose age is unknown is refused (fail closed, as the under-13 gate
 * does with `PROFILE_INCOMPLETE`).
 */
import ical from "ical-generator";
import { z } from "zod";
import { CALENDAR_FEED_NAME, feedEvents, type FeedEvent } from "@lyceon/shared";
import type { EntitlementFeatureKey } from "../../../packages/shared/src/entitlement-denial";
import { supabaseServer } from "../../../apps/api/src/lib/supabase-server";
import { EntitlementService } from "../entitlement-service";
import { readFeedDays } from "./read-service";

/** The entitlement feature the whole calendar surface sits behind (INV-08-11, R-08-09). */
export const CALENDAR_FEED_FEATURE_KEY =
  "calendar_access" satisfies EntitlementFeatureKey;

export type CalendarFeedRefusal =
  | "no_profile"
  | "not_student"
  | "age_unknown"
  | "under_13"
  | "deletion_requested"
  | "not_entitled";

const feedOwnerSchema = z.object({
  role: z.string().nullable(),
  is_under_13: z.boolean().nullable(),
  deleted_at: z.string().nullable(),
});

/**
 * Whether this student may have a live feed right now. Read fresh on every call; never cached.
 * Throws on a read failure (the route answers 500, never a feed).
 */
export async function calendarFeedRefusal(
  studentId: string,
): Promise<CalendarFeedRefusal | null> {
  const { data, error } = await supabaseServer
    .from("profiles")
    .select("role, is_under_13, deleted_at")
    .eq("id", studentId)
    .maybeSingle();
  if (error) {
    throw new Error(
      `calendar feed owner read failed (${error.code ?? "unknown"})`,
    );
  }
  if (data === null) return "no_profile";
  const owner = feedOwnerSchema.parse(data);
  if (owner.role !== "student") return "not_student";
  if (owner.deleted_at !== null) return "deletion_requested";
  if (owner.is_under_13 === null) return "age_unknown";
  if (owner.is_under_13) return "under_13";
  const entitled = await EntitlementService.canAccessFeature(
    studentId,
    CALENDAR_FEED_FEATURE_KEY,
  );
  return entitled ? null : "not_entitled";
}

/** RFC 5545 text for a list of all-day events. */
export function renderCalendarFeed(
  events: readonly FeedEvent[],
  stamp: Date,
): string {
  const calendar = ical({
    name: CALENDAR_FEED_NAME,
    prodId: { company: "Lyceon", product: "Study Plan", language: "EN" },
  });
  for (const event of events) {
    calendar.createEvent({
      id: event.uid,
      allDay: true,
      start: event.start,
      end: event.end,
      stamp,
      sequence: 0,
      summary: event.summary,
      description: event.description,
      url: event.url,
    });
  }
  // RFC 5545 §3.1: every content line ends with CRLF, the last one included. ical-generator
  // omits the final one after END:VCALENDAR, and a strict validator flags it.
  const text = calendar.toString();
  return text.endsWith("\r\n") ? text : `${text}\r\n`;
}

/** The whole feed for a student whose access has already been checked. */
export async function buildCalendarFeed(input: {
  studentId: string;
  feedId: string;
  siteUrl: string;
  now: Date;
}): Promise<string> {
  const read = await readFeedDays({
    student_id: input.studentId,
    now: input.now,
  });
  const events =
    read === null
      ? []
      : feedEvents({
          days: read.days,
          today: read.today,
          testDate: read.test_date,
          feedId: input.feedId,
          siteUrl: input.siteUrl,
        });
  return renderCalendarFeed(events, input.now);
}

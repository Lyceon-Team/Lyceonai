/**
 * @spec [Doc_05F_Study_Calendar, §8.2 local dates, R-08-30 Monday-anchored local ISO week]
 * @implemented [2026-09-23]
 *
 * plain English: local-date arithmetic for the week and month grids. Expected outcome: the
 * week the student sees starts on a Monday and the dates never shift by a day.
 *
 * EVERY DATE HERE IS A LOCAL `YYYY-MM-DD` STRING AND NOTHING ELSE. §8.2 says a plan date is
 * the student's LOCAL date, which is not a moment in time — `2026-09-21` in Chicago and
 * `2026-09-21` in Tokyo are the same plan day and different instants. Parsing one into a
 * local `Date` is the classic way to land a day early or late, so these functions parse to
 * UTC midnight, do the arithmetic there, and format back. The `Date` never leaves this
 * module and is never rendered from.
 *
 * trade-offs: no date library. The operations are add-days, start-of-week, month-grid and
 * format; a dependency for that would be a dependency to audit, and the owner's approval
 * this round covers @dnd-kit only.
 *
 * edge cases: `startOfWeek` is Monday-anchored per R-08-30, which is NOT what
 * `Date.getUTCDay()` gives (it puts Sunday at 0) — hence the `(dow + 6) % 7` shift.
 */

import {
  isValidLocalDate,
  startOfLocalWeek,
} from "@lyceon/shared/calendar/time";
import { formatDate } from "@/lib/format-date";

/** UTC midnight for a local date string. Never exported: see the module note. */
function parse(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1));
}

function format(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const value = parse(date);
  value.setUTCDate(value.getUTCDate() + days);
  return format(value);
}

/** 0 = Sunday, as `getUTCDay` gives it. Used only where the Postgres DOW convention applies. */
function dayOfWeek(date: string): number {
  return parse(date).getUTCDay();
}

/**
 * R-08-30: the local ISO week starts on MONDAY. The rule lives once, in the shared calendar time
 * module, so the server (the review prompt's study-week moment) and this grid cannot disagree on
 * which week a date is in.
 */
export function startOfWeek(date: string): string {
  return startOfLocalWeek(date);
}

/** The first of the month `date` falls in. */
export function startOfMonth(date: string): string {
  return `${date.slice(0, 8)}01`;
}

export function dayOfMonth(date: string): number {
  return parse(date).getUTCDate();
}

export function isSameMonth(a: string, b: string): boolean {
  return a.slice(0, 7) === b.slice(0, 7);
}

/** Whole days from `from` to `to`, negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);
}

const WEEK_LENGTH = 7;
/** Six rows of seven — the month grid always has the same shape, so it never reflows. */
const MONTH_GRID_LENGTH = 42;

/** The seven local dates of the week containing `date`, Monday first. */
export function weekDates(date: string): readonly string[] {
  const first = startOfWeek(date);
  return Array.from({ length: WEEK_LENGTH }, (_, index) =>
    addDays(first, index),
  );
}

/**
 * The 42 dates of the month grid containing `date` — the Monday on or before the 1st, then
 * six full weeks. Fixed length on purpose: a grid that is five rows in one month and six in
 * the next makes the page jump as the student pages through it.
 */
export function monthGridDates(date: string): readonly string[] {
  const first = startOfWeek(startOfMonth(date));
  return Array.from({ length: MONTH_GRID_LENGTH }, (_, index) =>
    addDays(first, index),
  );
}

/**
 * The range one query must cover for a view. The month grid spills into the neighbouring
 * months, so the read has to span the whole grid or the first and last rows render empty and
 * look like rest days.
 */
/**
 * Step a cursor by whole days / whole months.
 *
 * These were private to `CalendarView`, which was fine while it was the only caller. The
 * §17.7 adjacent-range prefetch needs the SAME arithmetic to name the week either side, and
 * a second copy of a date helper is how two surfaces end up disagreeing about which week is
 * next. `shiftMonths` normalises to the first of the month first, so stepping from the 31st
 * cannot skip a short month.
 */
export function shiftDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function shiftMonths(date: string, months: number): string {
  const value = new Date(`${startOfMonth(date)}T00:00:00Z`);
  value.setUTCMonth(value.getUTCMonth() + months);
  return value.toISOString().slice(0, 10);
}

export function rangeForView(
  view: "week" | "month",
  cursor: string,
): { from: string; to: string } {
  if (view === "week") {
    const dates = weekDates(cursor);
    return { from: dates[0] ?? cursor, to: dates[dates.length - 1] ?? cursor };
  }
  const dates = monthGridDates(cursor);
  return { from: dates[0] ?? cursor, to: dates[dates.length - 1] ?? cursor };
}

/**
 * @spec [Doc_05F_Study_Calendar §17.7 (Week/Month toggle); design/prototype/Calendar.dc.html
 *        (its month view opens on today's month); production QA 2026-10-07 item 11(a)]
 * | @implemented [2026-10-07]
 * | plain English: the date the month view opens on when the student switches from a week.
 * The week view's cursor is its Monday, and a week that starts in one month and ends in the
 * next (28 September – 4 October) used to open the PREVIOUS month: on 1 October the student got
 * the September grid, whose read ends on 11 October, so the rest of their plan never showed.
 * The month is today's when the week holds today (the prototype's month opens on today's), and
 * otherwise the month of the week's Thursday — the ISO rule for which month a week belongs to,
 * so a week is never shown inside a month it barely touches.
 */
export function monthCursorForWeek(cursor: string, today: string): string {
  const monday = startOfWeek(cursor);
  if (today >= monday && today <= addDays(monday, WEEK_LENGTH - 1)) {
    return today;
  }
  return addDays(monday, 3);
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS_SHORT = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

/** Monday-first column headers, matching the grids. */
export const WEEKDAY_HEADERS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export function shortWeekday(date: string): string {
  return WEEKDAYS_SHORT[dayOfWeek(date)] ?? "";
}

export function monthName(date: string): string {
  return MONTHS[parse(date).getUTCMonth()] ?? "";
}

/*
 * THE CALENDAR'S SENTENCE DATES (owner ruling OQ-66 (g), Karl, 2026-10-07: "US date format,
 * \"Fri, Sep 25\", through the shared formatter. Re-check every date surface.")
 * | @implemented [2026-10-07]: the three helpers below are the student formatter's US forms
 * (`@/lib/format-date`), where they used to assemble the prototypes' day-first forms here. They
 * keep their names because their callers (the student header's ★ test-date pill, the free
 * calendar, the block sheets, the suppression banner, the cadence sentence) are unchanged. The
 * guardian calendar's read-only block sheet shares `longDate` (one component for both viewers),
 * so it reads month-first too. Not changed: the compact grid labels (`numericRangeLabel`'s
 * `M/D – M/D`, the column heads, the day numbers, the month title "October 2026"), which are
 * not dates in a sentence, and the guardian-only rail and top bar (`shortDate`, `rangeLabel`).
 */

/** "Monday, September 28" — the student header's test-date pill and the free calendar. */
export function weekdayDayMonth(date: string): string {
  return formatDate(date, "weekday-month-day") ?? "";
}

/** "Monday, September 21" — the block sheets' date line. */
export function longDate(date: string): string {
  return formatDate(date, "weekday-month-day") ?? "";
}

/**
 * "December 5" — month and day, no weekday and no year, for a date read inside a sentence
 * ("about 5 practice tests before December 5").
 *
 * Here rather than in the component that needed it first: the settings sheet had its own
 * copy, with its own month array, which is the duplication this file exists to prevent.
 */
export function dayAndMonth(date: string): string {
  return formatDate(date, "month-day") ?? "";
}

/** "Mon 21 Sep" — compact, for toasts and the move picker. */
export function shortDate(date: string): string {
  return `${shortWeekday(date)} ${dayOfMonth(date)} ${monthName(date).slice(0, 3)}`;
}

/**
 * The top bar's range label: "21 – 27 September" inside one month, "28 Sep – 4 Oct" across
 * two, and "September 2026" in month view.
 */
export function rangeLabel(view: "week" | "month", cursor: string): string {
  if (view === "month") return `${monthName(cursor)} ${cursor.slice(0, 4)}`;
  const dates = weekDates(cursor);
  const first = dates[0] ?? cursor;
  const last = dates[dates.length - 1] ?? cursor;
  if (isSameMonth(first, last)) {
    return `${dayOfMonth(first)} – ${dayOfMonth(last)} ${monthName(first)}`;
  }
  return `${dayOfMonth(first)} ${monthName(first).slice(0, 3)} – ${dayOfMonth(last)} ${monthName(last).slice(0, 3)}`;
}

/**
 * The student calendar's centred title (UI-55; DESIGN.md §4 Calendar, `M/D – M/D`):
 * "9/28 – 10/4" in week view, as `Calendar.dc.html` formats it, and "September 2026" in month
 * view, as `rangeLabel` does. The guardian's header keeps `rangeLabel`.
 */
export function numericRangeLabel(
  view: "week" | "month",
  cursor: string,
): string {
  if (view === "month") return rangeLabel("month", cursor);
  const dates = weekDates(cursor);
  const md = (date: string): string =>
    `${parse(date).getUTCMonth() + 1}/${dayOfMonth(date)}`;
  return `${md(dates[0] ?? cursor)} – ${md(dates[dates.length - 1] ?? cursor)}`;
}

/**
 * Today in the viewer's browser zone, as `YYYY-MM-DD`. Moved here from the guardian calendar
 * page (G4-03) so the guardian Dashboard's countdown and week use the same "today" as the
 * calendar tab. Every day's status is still the server's, in the student's zone.
 */
export function browserLocalToday(now: Date = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

/**
 * The `?date=YYYY-MM-DD` a calendar subscription event links with (owner brief "Study Calendar
 * Export", 2026-12-08), when it names a real local date; otherwise null.
 */
export function linkedDate(search: string): string | null {
  const value = new URLSearchParams(search).get("date");
  return value !== null && isValidLocalDate(value) ? value : null;
}

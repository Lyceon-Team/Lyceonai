/**
 * `GET /api/public/calendar/study-plan.ics?t=<token>` — the student's study calendar as an
 * iCalendar subscription feed, for Google Calendar, Apple Calendar and Outlook.
 *
 * @spec [owner brief "Study Calendar Export (iCal / Google Calendar / Outlook)" (2026-12-08);
 *        owner rulings of 2026-12-08 on it (SCL-291): the secret-URL read is allowed
 *        (Doc 05F §7.12, Doc 01 §7), students 13+ only; Doc 05F INV-08-11; Doc 01A §14 (tokens
 *        never logged)] | @implemented [2026-12-08]
 *
 * plain English: UNAUTHENTICATED BY DESIGN. A calendar app cannot sign in, so the link's secret
 * is the credential. In order: the token's shape (a malformed one is answered like an unknown
 * one); the live link it opens; whether the link's student may have a feed today (student,
 * 13+, no deletion requested, `calendar_access`); the per-feed rate limit; then the calendar.
 * EVERY "no" before the rate limit is the same 404 with the same body, so a revoked, reset,
 * unknown, lapsed, deleted or under-13 link cannot be told apart from outside.
 *
 * THE TOKEN IS NEVER IN A PATH. The request logger writes `req.path`, which excludes the query
 * string; nothing here logs the token or its hash. Logs carry the request id, the refusal
 * reason and the student profile id (which the logger digests).
 *
 * Response: `text/calendar; charset=utf-8`, `Cache-Control: private, max-age=900` (a calendar
 * app's own poll interval is hours; 15 minutes bounds how long a reset or lapse can be served
 * from a cache), `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer`.
 */
import { Router, type Request, type Response } from "express";
import { calendarFeedQuerySchema } from "@lyceon/shared";
import { logger } from "../logger";
import {
  applyRateLimitHeaders,
  checkProfileBucket,
  denyRateLimited,
} from "../middleware/rate-limit";
import { lookupCalendarFeed } from "../lib/calendar-feed-tokens";
import {
  buildCalendarFeed,
  calendarFeedRefusal,
  type CalendarFeedRefusal,
} from "../services/calendar/feed-service";
import { siteUrlFromEnv } from "../lib/notifications/templates";
import { RateLimitUnavailableError } from "../../packages/shared/src/services/rate-limit-ledger";
import type { RateLimitResult } from "../../packages/shared/src/services/rate-limit-ledger";

const COMPONENT = "CALENDAR_FEED";
export const CALENDAR_FEED_FETCH_BUCKET = "calendar_feed_fetch";
export const CALENDAR_FEED_PATH = "/api/public/calendar/study-plan.ics";

export type CalendarFeedRouteDeps = {
  lookup: (
    token: string,
  ) => Promise<{ feedId: string; studentId: string } | null>;
  refusal: (studentId: string) => Promise<CalendarFeedRefusal | null>;
  checkBucket: (studentId: string) => Promise<RateLimitResult>;
  build: (input: {
    studentId: string;
    feedId: string;
    siteUrl: string;
    now: Date;
  }) => Promise<string>;
  siteUrl: () => string;
  now: () => Date;
};

const DEFAULT_DEPS: CalendarFeedRouteDeps = {
  lookup: lookupCalendarFeed,
  refusal: calendarFeedRefusal,
  checkBucket: (studentId) =>
    checkProfileBucket(studentId, CALENDAR_FEED_FETCH_BUCKET),
  build: buildCalendarFeed,
  siteUrl: () => siteUrlFromEnv(),
  now: () => new Date(),
};

/** The one answer for every link that does not open a feed. */
function notFound(res: Response): Response {
  return res
    .status(404)
    .set("Cache-Control", "no-store")
    .type("text/plain")
    .send("Not found");
}

export function createPublicCalendarFeedRouter(
  overrides: Partial<CalendarFeedRouteDeps> = {},
): Router {
  const deps: CalendarFeedRouteDeps = { ...DEFAULT_DEPS, ...overrides };
  const router = Router();

  router.get("/study-plan.ics", async (req: Request, res: Response) => {
    const requestId = req.requestId;
    res.set("X-Robots-Tag", "noindex");
    res.set("Referrer-Policy", "no-referrer");

    const parsed = calendarFeedQuerySchema.safeParse(req.query);
    if (!parsed.success) return notFound(res);

    try {
      const feed = await deps.lookup(parsed.data.t);
      if (feed === null) return notFound(res);

      const refused = await deps.refusal(feed.studentId);
      if (refused !== null) {
        logger.info(COMPONENT, "feed_refused", "Calendar feed not served", {
          requestId,
          reason: refused,
          studentProfileId: feed.studentId,
        });
        return notFound(res);
      }

      let limited: RateLimitResult;
      try {
        limited = await deps.checkBucket(feed.studentId);
      } catch (err: unknown) {
        logger.error(
          COMPONENT,
          "rate_limit_unavailable",
          "Calendar feed rate limit check failed",
          {
            requestId,
            reason:
              err instanceof RateLimitUnavailableError
                ? "unavailable"
                : "error",
          },
        );
        return res
          .status(503)
          .set("Cache-Control", "no-store")
          .type("text/plain")
          .send("Unavailable");
      }
      applyRateLimitHeaders(res, limited);
      if (!limited.allowed) {
        denyRateLimited(res, CALENDAR_FEED_FETCH_BUCKET, limited, requestId);
        return res;
      }

      const siteUrl = deps.siteUrl();
      if (!siteUrl) {
        logger.error(
          COMPONENT,
          "feed_unconfigured",
          "PUBLIC_SITE_URL is not set; cannot build event links",
          {
            requestId,
          },
        );
        return res
          .status(503)
          .set("Cache-Control", "no-store")
          .type("text/plain")
          .send("Unavailable");
      }

      const body = await deps.build({
        studentId: feed.studentId,
        feedId: feed.feedId,
        siteUrl,
        now: deps.now(),
      });
      return res
        .status(200)
        .set("Cache-Control", "private, max-age=900")
        .set("Content-Disposition", 'inline; filename="lyceon-study-plan.ics"')
        .type("text/calendar; charset=utf-8")
        .send(body);
    } catch (err: unknown) {
      logger.error(COMPONENT, "feed_failed", "Calendar feed failed", {
        requestId,
        reason: err instanceof Error ? err.message : "unknown",
      });
      return res
        .status(500)
        .set("Cache-Control", "no-store")
        .type("text/plain")
        .send("Error");
    }
  });

  return router;
}

export default createPublicCalendarFeedRouter();

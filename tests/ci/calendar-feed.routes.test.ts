/**
 * The calendar subscription feed's routes: the public feed, and the student's own link routes.
 *
 * @spec [owner brief "Study Calendar Export" (2026-12-08): "Revoked or rotated tokens return
 *        404", "Losing entitlement or deleting the account turns the feed off", "Rate-limit the
 *        endpoint", "Content-Type: text/calendar; charset=utf-8"; SCL-291 (13+ only); Doc 01A §14
 *        (tokens never logged)] | @implemented [2026-12-08]
 *
 * plain English: the public route is built with its dependencies handed in, so each denial is
 * one test and the order of the checks is observable (a malformed token never reaches the
 * database; a refused feed is never rate-limited or built). Every link that does not open a feed
 * gets the SAME 404 body. No log line carries the token. The link routes run the real
 * `calendarRouter` with its token store and the shared refusal check mocked: the button refuses
 * exactly whom the feed refuses, the URL appears only when a link is made, and turning a link
 * off needs no entitlement.
 */
import express from "express";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  calendarFeedIssueResponseSchema,
  calendarFeedStatusResponseSchema,
} from "../../packages/shared/src/calendar";

const STUDENT = "11111111-1111-1111-1111-111111111111";
const FEED_ID = "f0f0f0f0-0000-4000-8000-000000000001";
const TOKEN = "Zm9vYmFyYmF6cXV4Zm9vYmFyYmF6cXV4Zm9vYmFyYmF";

const issueMock = vi.fn();
const revokeMock = vi.fn();
const createdAtMock = vi.fn();
const refusalMock = vi.fn();
const logged: unknown[] = [];

vi.mock("../../server/logger", () => {
  const record =
    (level: string) =>
    (...args: unknown[]) => {
      logged.push([level, ...args]);
    };
  return {
    logger: {
      info: record("info"),
      warn: record("warn"),
      error: record("error"),
      debug: record("debug"),
    },
  };
});

vi.mock("../../server/lib/calendar-feed-tokens", () => ({
  issueCalendarFeed: issueMock,
  revokeCalendarFeed: revokeMock,
  calendarFeedCreatedAt: createdAtMock,
  lookupCalendarFeed: vi.fn(),
}));

vi.mock("../../server/services/calendar/feed-service", () => ({
  calendarFeedRefusal: refusalMock,
  buildCalendarFeed: vi.fn(),
}));

let entitled = true;
vi.mock("../../server/services/entitlement-service", () => ({
  EntitlementService: { canAccessFeature: vi.fn(async () => entitled) },
}));

const rateLimitCalls: string[] = [];
vi.mock("../../server/middleware/rate-limit", () => ({
  singleBucketRateLimit:
    (bucketKey: string) => (_req: unknown, _res: unknown, next: () => void) => {
      rateLimitCalls.push(bucketKey);
      next();
    },
  checkProfileBucket: vi.fn(),
  applyRateLimitHeaders: (
    res: { setHeader: (h: string, v: string) => void },
    result: { limit: number; remaining: number },
  ) => {
    res.setHeader("X-RateLimit-Limit", String(result.limit));
    res.setHeader("X-RateLimit-Remaining", String(result.remaining));
  },
  denyRateLimited: (res: {
    status: (n: number) => { json: (b: unknown) => void };
  }) => {
    res.status(429).json({ error: "rate_limited" });
  },
}));

const { createPublicCalendarFeedRouter, CALENDAR_FEED_PATH } =
  await import("../../server/routes/public-calendar-feed-routes");
const { calendarRouter } = await import("../../server/routes/calendar-routes");

const ICS = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nEND:VCALENDAR\r\n";

function allowed() {
  return {
    allowed: true,
    limit: 60,
    remaining: 59,
    resetAt: new Date("2026-12-08T13:00:00Z"),
    softWarning: false,
  };
}

function feedApp(overrides: Record<string, unknown> = {}) {
  const deps = {
    lookup: vi.fn(async (t: string) =>
      t === TOKEN ? { feedId: FEED_ID, studentId: STUDENT } : null,
    ),
    refusal: vi.fn(async () => null),
    checkBucket: vi.fn(async () => allowed()),
    build: vi.fn(async () => ICS),
    siteUrl: () => "https://lyceon.ai",
    now: () => new Date("2026-12-08T12:00:00Z"),
    ...overrides,
  };
  const app = express();
  app.use((req, _res, next) => {
    req.requestId = "req-feed";
    next();
  });
  app.use("/api/public/calendar", createPublicCalendarFeedRouter(deps));
  return { app, deps };
}

beforeEach(() => {
  logged.length = 0;
  rateLimitCalls.length = 0;
  entitled = true;
  vi.clearAllMocks();
});

afterEach(() => {
  delete process.env.PUBLIC_SITE_URL;
});

describe("GET /api/public/calendar/study-plan.ics", () => {
  it("serves the feed: 200, text/calendar; charset=utf-8, private cache, noindex, built for the link's student", async () => {
    const { app, deps } = feedApp();
    const res = await request(app).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toBe("text/calendar; charset=utf-8");
    expect(res.headers["cache-control"]).toBe("private, max-age=900");
    expect(res.headers["x-robots-tag"]).toBe("noindex");
    expect(res.headers["referrer-policy"]).toBe("no-referrer");
    expect(res.text).toBe(ICS);
    expect(deps.build).toHaveBeenCalledWith({
      studentId: STUDENT,
      feedId: FEED_ID,
      siteUrl: "https://lyceon.ai",
      now: new Date("2026-12-08T12:00:00Z"),
    });
    expect(deps.checkBucket).toHaveBeenCalledWith(STUDENT);
  });

  it("a missing or malformed token is 404 and never reaches the database", async () => {
    const { app, deps } = feedApp();
    for (const query of ["", "?t=short", `?t=${TOKEN}&x=1`, `?t=${TOKEN}!`]) {
      const res = await request(app).get(`${CALENDAR_FEED_PATH}${query}`);
      expect(res.status, query).toBe(404);
      expect(res.text).toBe("Not found");
    }
    expect(deps.lookup).not.toHaveBeenCalled();
  });

  it("an unknown, revoked or reset token is the same 404", async () => {
    const { app, deps } = feedApp({ lookup: vi.fn(async () => null) });
    const res = await request(app).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    expect(res.status).toBe(404);
    expect(res.text).toBe("Not found");
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(deps.build).not.toHaveBeenCalled();
  });

  for (const reason of [
    "no_profile",
    "not_student",
    "age_unknown",
    "under_13",
    "deletion_requested",
    "not_entitled",
  ] as const) {
    it(`a live link whose student is refused (${reason}) is the same 404, not rate-limited, not built`, async () => {
      const { app, deps } = feedApp({ refusal: vi.fn(async () => reason) });
      const res = await request(app).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
      expect(res.status).toBe(404);
      expect(res.text).toBe("Not found");
      expect(deps.checkBucket).not.toHaveBeenCalled();
      expect(deps.build).not.toHaveBeenCalled();
    });
  }

  it("over the per-feed limit is 429 and is not built", async () => {
    const { app, deps } = feedApp({
      checkBucket: vi.fn(async () => ({
        ...allowed(),
        allowed: false,
        remaining: 0,
      })),
    });
    const res = await request(app).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    expect(res.status).toBe(429);
    expect(deps.build).not.toHaveBeenCalled();
  });

  it("an unreadable rate-limit ledger fails closed with 503", async () => {
    const { app, deps } = feedApp({
      checkBucket: vi.fn(async () => {
        throw new Error("ledger down");
      }),
    });
    const res = await request(app).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    expect(res.status).toBe(503);
    expect(deps.build).not.toHaveBeenCalled();
  });

  it("no public site URL is 503, never a feed with broken links", async () => {
    const { app, deps } = feedApp({ siteUrl: () => "" });
    const res = await request(app).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    expect(res.status).toBe(503);
    expect(deps.build).not.toHaveBeenCalled();
  });

  it("no log line carries the token, on success, refusal or failure", async () => {
    await request(feedApp().app).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    await request(feedApp({ refusal: vi.fn(async () => "under_13") }).app).get(
      `${CALENDAR_FEED_PATH}?t=${TOKEN}`,
    );
    await request(
      feedApp({
        build: vi.fn(async () => {
          throw new Error("read failed");
        }),
      }).app,
    ).get(`${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    // Presence first: something was logged (the refusal and the failure).
    expect(logged.length).toBeGreaterThanOrEqual(2);
    expect(JSON.stringify(logged)).not.toContain(TOKEN);
  });
});

function linkApp() {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    req.requestId = "req-link";
    req.user = {
      id: STUDENT,
      email: "s@example.test",
      display_name: null,
      role: "student",
      isAdmin: false,
      isGuardian: false,
      actor_id: STUDENT,
    };
    next();
  });
  app.use("/api/calendar", calendarRouter);
  return app;
}

describe("/api/calendar/feed (the student's link)", () => {
  it("GET says whether a link is live, never the link", async () => {
    refusalMock.mockResolvedValue(null);
    createdAtMock.mockResolvedValueOnce("2026-12-08T12:00:00.000Z");
    const live = await request(linkApp()).get("/api/calendar/feed");
    expect(live.status).toBe(200);
    expect(calendarFeedStatusResponseSchema.parse(live.body)).toEqual({
      status: "active",
      created_at: "2026-12-08T12:00:00.000Z",
    });
    createdAtMock.mockResolvedValueOnce(null);
    const none = await request(linkApp()).get("/api/calendar/feed");
    expect(calendarFeedStatusResponseSchema.parse(none.body)).toEqual({
      status: "none",
    });
  });

  it("GET without calendar_access is the calendar's 402", async () => {
    refusalMock.mockResolvedValueOnce("not_entitled");
    const res = await request(linkApp()).get("/api/calendar/feed");
    expect(res.status).toBe(402);
    expect(createdAtMock).not.toHaveBeenCalled();
  });

  it("GET refuses exactly whom the feed refuses: under 13 is 403, and no link is read", async () => {
    refusalMock.mockResolvedValueOnce("under_13");
    const res = await request(linkApp()).get("/api/calendar/feed");
    expect(res.status).toBe(403);
    expect(res.body.error?.code ?? res.body.code).toBe(
      "CALENDAR_FEED_UNAVAILABLE",
    );
    expect(createdAtMock).not.toHaveBeenCalled();
  });

  it("POST makes the link and is the only response with its URL: the public path with the token in the query", async () => {
    process.env.PUBLIC_SITE_URL = "https://lyceon.ai";
    refusalMock.mockResolvedValueOnce(null);
    issueMock.mockResolvedValueOnce({
      token: TOKEN,
      feedId: FEED_ID,
      createdAt: "2026-12-08T12:00:00.000Z",
    });
    const res = await request(linkApp()).post("/api/calendar/feed");
    expect(res.status).toBe(201);
    expect(res.headers["cache-control"]).toBe("no-store");
    const body = calendarFeedIssueResponseSchema.parse(res.body);
    expect(body.url).toBe(`https://lyceon.ai${CALENDAR_FEED_PATH}?t=${TOKEN}`);
    expect(issueMock).toHaveBeenCalledWith(STUDENT, "req-link");
    expect(rateLimitCalls).toEqual(["calendar_feed_issue"]);
    expect(JSON.stringify(logged)).not.toContain(TOKEN);
  });

  for (const reason of [
    "under_13",
    "age_unknown",
    "deletion_requested",
    "not_student",
  ] as const) {
    it(`POST for a student the feed would refuse (${reason}) is 403 and makes no link`, async () => {
      process.env.PUBLIC_SITE_URL = "https://lyceon.ai";
      refusalMock.mockResolvedValueOnce(reason);
      const res = await request(linkApp()).post("/api/calendar/feed");
      expect(res.status).toBe(403);
      expect(res.body.error?.code ?? res.body.code).toBe(
        "CALENDAR_FEED_UNAVAILABLE",
      );
      expect(issueMock).not.toHaveBeenCalled();
    });
  }

  it("POST without calendar_access is the calendar's 402 and makes no link", async () => {
    refusalMock.mockResolvedValueOnce("not_entitled");
    const res = await request(linkApp()).post("/api/calendar/feed");
    expect(res.status).toBe(402);
    expect(issueMock).not.toHaveBeenCalled();
  });

  it("DELETE turns the link off, and needs no calendar_access", async () => {
    entitled = false;
    revokeMock.mockResolvedValueOnce(true);
    const res = await request(linkApp()).delete("/api/calendar/feed");
    expect(res.status).toBe(200);
    expect(calendarFeedStatusResponseSchema.parse(res.body)).toEqual({
      status: "none",
    });
    expect(revokeMock).toHaveBeenCalledWith(STUDENT, "req-link");
  });
});

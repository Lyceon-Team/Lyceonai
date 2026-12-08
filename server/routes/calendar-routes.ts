/**
 * The §15 calendar API surface — the student's routes. Two carry no entitlement gate at
 * all: the profile write (SCL-130) and the profile read (OQ-25, 2026-10-03); `GET /` serves
 * only its pre-setup state before the gate. §15's streak route is retired (SCL-212, owner
 * ruling 2026-10-05, OQ-61 (a)): no client called it; the streak is served inside the
 * calendar payloads and `kpi/overall` instead.
 *
 * @spec [Doc-05F_V1.0 §15 (API surface), §15.1 (launch), §16 (entitlement),
 *        §18 (observability, failure modes), §12.1–§12.7;
 *        Doc_05F_formula_sheet.md §8 items 11, 18, 20;
 *        lyceon-coding-standards §8.1 (thin handlers), §8.2, §8.3]
 * | @implemented [2026-09-21]
 *
 * plain English: every handler in this file is auth → role → entitlement → Zod → delegate →
 * map. There is no workflow here. The `calendar/*` services decide what happens; these
 * functions decide what HTTP status says it.
 *
 * WHERE THE ZOD PARSE IS. §8.1 puts it third in the handler and this file does that for
 * params and simple bodies. The profile upsert and the two reads are the exception: their
 * schemas are FACTORIES over `calendar_runtime_config` bounds and the student's local today,
 * which take database reads to obtain, so the parse happens at the service boundary with
 * `unknown` in — which is what §7.1 actually requires. Those services return
 * `{ kind: "invalid", details }` and the handler renders it as the same 400 it would have
 * written itself. Doing the reads here instead would put IO and workflow in the handler.
 *
 * THE GUARDIAN CALENDAR IS NOT IN THIS FILE. Sheet item 14 routes it to
 * `GET /api/students/:studentId/calendar`, through the existing `resolveSubject` pattern in
 * `student-resources.ts`. `scripts/ci/subject-resolver-chokepoint-gate.mjs` fails the build
 * if any file registering an `/api/students/:studentId` route so much as mentions the
 * caller's role — and this file is full of role gates, which is exactly why the two cannot
 * share a module.
 *
 * ERRORS (§15): 400 · 401 · 402 shared CTA payload · 404 · 409 past date / already complete ·
 * 429 · 500 with an ERROR log and a correlation id. A policy denial is a DECISION: it gets a
 * structured log and its own status, never a 500 and never a silent one.
 */
import { Router, type Request, type Response } from "express";
import {
  acknowledgeBodySchema,
  blockParamsSchema,
  moveBlockBodySchema,
  type MoveRefusalReason,
  dayEditBodySchema,
  dayParamsSchema,
  idempotentMutationBodySchema,
  launchBodySchema,
  profileReadResponseSchema,
  completedStudyProfile,
  type CalendarFeedIssueResponse,
  type CalendarFeedStatusResponse,
} from "@lyceon/shared";
import { logger } from "../logger";
import { logRejectedRequest, routeOf } from "../lib/validation-log";
import { sendPaymentRequired } from "../lib/http-errors";
import { timedRoute, timedStep } from "../lib/step-timer";
import type { EntitlementFeatureKey } from "../../packages/shared/src/entitlement-denial";
import { singleBucketRateLimit } from "../middleware/rate-limit";
import { EntitlementService } from "../services/entitlement-service";
import { loadCalendarConfig } from "../services/calendar/config";
import {
  acknowledgeVersion,
  moveBlock,
  doItNow,
  editDay,
  regenerateDay,
  regeneratePlan,
  type PlanFailure,
  type PlanWriteResult,
} from "../services/calendar/plan-service";
import {
  readCalendar,
  type ReadFailure,
} from "../services/calendar/read-service";
import {
  upsertStudyProfile,
  type ProfileFailure,
  readStudyProfile,
} from "../services/calendar/profile-service";
import {
  launchBlock,
  type LaunchFailure,
} from "../services/calendar/launch-service";
import { liveLaunchDeps } from "../services/calendar/launch-deps";
import {
  calendarFeedCreatedAt,
  issueCalendarFeed,
  revokeCalendarFeed,
} from "../lib/calendar-feed-tokens";
import { calendarFeedRefusal } from "../services/calendar/feed-service";
import { CALENDAR_FEED_PATH } from "./public-calendar-feed-routes";
import { siteUrlFromEnv } from "../lib/notifications/templates";

export const calendarRouter = Router();

/** §16: the one feature key this surface gates on. Never the entitlement predicate directly. */
export const CALENDAR_FEATURE_KEY =
  "calendar_access" satisfies EntitlementFeatureKey;

/** §7 / §15: the two rate-limited surfaces, seeded by `20260917140000`. */
export const CALENDAR_PLAN_REGENERATE_BUCKET = "calendar_plan_regenerate";
export const CALENDAR_DAY_REGENERATE_BUCKET = "calendar_day_regenerate";

const planRegenerateRateLimit = singleBucketRateLimit(
  CALENDAR_PLAN_REGENERATE_BUCKET,
  "calendar_plan_regenerate",
);
const dayRegenerateRateLimit = singleBucketRateLimit(
  CALENDAR_DAY_REGENERATE_BUCKET,
  "calendar_day_regenerate",
);

/** Making or resetting the subscription link (owner brief 2026-12-08), seeded by `20261212000000`. */
export const CALENDAR_FEED_ISSUE_BUCKET = "calendar_feed_issue";
const feedIssueRateLimit = singleBucketRateLimit(
  CALENDAR_FEED_ISSUE_BUCKET,
  "calendar_feed_issue",
);

// ── The response shapes (§8.2) ──────────────────────────────────────────────

/**
 * EVERY 400 FROM THIS SURFACE NAMES ITS FAILING FIELD IN THE LOG.
 *
 * This is the one place the calendar writes an error response, so it is the one place the
 * rule has to hold — a per-handler log would be eleven chances to forget it, and the handler
 * that forgot would be the one being diagnosed. Brief 16 Step 4.
 *
 * The cost of not having it was measured: eight consecutive 400s on a new student's setup
 * save, and the only way to learn WHICH field was rejected was to reproduce the request.
 * `fieldErrors` was already in the response body the student's browser received; it was
 * simply never written down on the server side, so the operator diagnosing it had the
 * refusal and not the reason.
 *
 * `logRejectedRequest` lives in `server/lib/validation-log.ts` and is shared with every
 * other router that has a single error-writing chokepoint. It reads field PATHS only, never
 * Zod's message strings — those quote the rejected value on an enum failure (§12.1).
 */
function sendError(
  res: Response,
  status: number,
  message: string,
  code: string,
  requestId: string | undefined,
  details?: unknown,
): Response {
  if (status === 400) {
    logRejectedRequest("CALENDAR_ROUTES", details, {
      code,
      requestId,
      ...routeOf(res),
    });
  }
  return res.status(status).json({
    error:
      details === undefined ? { message, code } : { message, code, details },
    requestId,
  });
}

/**
 * The 500. It is the ONLY place this file writes one, so "never a silent 500" is a property
 * of one function rather than a convention across eleven handlers. §15 requires the
 * correlation id, and §18's "never logged" list is why the caught value is classified rather
 * than spread: an error from a write can carry the row that failed.
 */
function sendServerError(
  res: Response,
  operation: string,
  error: unknown,
  requestId: string | undefined,
): Response {
  logger.error(
    "CALENDAR_ROUTES",
    `${operation}_failed`,
    "a calendar route failed",
    {
      operation,
      requestId,
      reason: error instanceof Error ? error.message : "unknown",
    },
  );
  return sendError(
    res,
    500,
    "Something went wrong.",
    "CALENDAR_ERROR",
    requestId,
  );
}

// ── Auth and entitlement (§8.1 steps 1 and 2) ───────────────────────────────

type Caller = { studentId: string; actorId: string; role: string | undefined };

/**
 * The authenticated student. Server-authoritative: the id comes from the verified session,
 * never from a body or a param, so there is no route on this surface that can be pointed at
 * another student's plan.
 */
function callerOf(req: Request, res: Response): Caller | null {
  const user = req.user;
  if (user === undefined) {
    sendError(
      res,
      401,
      "Sign in to continue.",
      "UNAUTHENTICATED",
      req.requestId,
    );
    return null;
  }
  return { studentId: user.id, actorId: user.actor_id, role: user.role };
}

/**
 * §16. Premium: the full surface. Free or lapsed: 402 with the shared CTA payload, and
 * NOTHING is deleted. `canAccessFeature` fails closed on every error path, so a read failure
 * cannot accidentally open the paid surface.
 *
 * A denial is a decision and is logged as one — at INFO, because a free student opening the
 * calendar is normal operation and not a fault.
 */
async function entitled(
  req: Request,
  res: Response,
  studentId: string,
): Promise<boolean> {
  return entitledOrDenied(
    req,
    res,
    await EntitlementService.canAccessFeature(studentId, CALENDAR_FEATURE_KEY),
  );
}

/**
 * `entitled`'s decision for a `canAccessFeature` answer the caller already holds — GET
 * /api/calendar asks it in parallel with the profile read (2026-10-13, owner brief first-run
 * activation item 2). The same log line and the same 402; one implementation of the denial.
 */
function entitledOrDenied(
  req: Request,
  res: Response,
  canAccess: boolean,
): boolean {
  if (canAccess) {
    return true;
  }
  logger.info(
    "CALENDAR_ROUTES",
    "entitlement_denied",
    "a caller without calendar_access was shown the upgrade CTA",
    { path: req.path, requestId: req.requestId },
  );
  // SCL-185 (UI-01): same 402 and flat shape; the body names the refused feature.
  sendPaymentRequired(res, CALENDAR_FEATURE_KEY, req.requestId);
  return false;
}

// ── Failure → status (§15's error list) ─────────────────────────────────────

/**
 * §12.2. Three OUTCOMES, not errors, so each carries its own code: the client already
 * mirrors all three, and when the server disagrees the reason is what tells the UI which of
 * its assumptions was stale. 409 rather than 400 — the request was well-formed; the plan's
 * state is what refused it.
 *
 * Its own function rather than a nested switch, so the outer switch has one `return` per arm
 * and cannot fall through — a nested switch whose every arm returns still reads as a
 * fallthrough to both the linter and to the next person editing it.
 */
function sendMoveRefusal(
  res: Response,
  reason: MoveRefusalReason,
  requestId: string | undefined,
): Response {
  switch (reason) {
    case "block_started":
      return sendError(
        res,
        409,
        "You have already started that block, so it stays where it is.",
        "CALENDAR_BLOCK_STARTED",
        requestId,
      );
    case "date_in_past":
      return sendError(
        res,
        409,
        "Work cannot be moved into the past.",
        "CALENDAR_PAST_DATE",
        requestId,
      );
    case "same_date":
      return sendError(
        res,
        409,
        "That block is already on that day.",
        "CALENDAR_SAME_DATE",
        requestId,
      );
  }
}

function sendPlanFailure(
  res: Response,
  failure: PlanFailure,
  requestId: string | undefined,
): Response {
  switch (failure.kind) {
    case "past_date":
      // §12.2: a past date is never owned and never edited. The student's route out is
      // "Do it now", which is a different endpoint, so this is 409 and not 400.
      return sendError(
        res,
        409,
        "A past day cannot be replanned.",
        "CALENDAR_PAST_DATE",
        requestId,
      );
    case "beyond_horizon":
      return sendError(
        res,
        404,
        "That day is not planned yet.",
        "CALENDAR_BEYOND_HORIZON",
        requestId,
      );
    case "no_profile":
      // NOT the pre-setup read state. `GET /api/calendar` answers that with 200
      // `setup_required` (owner ruling on addendum item 26). This arm is a MUTATION —
      // regenerate, edit, do-it-now — against a student who has no study profile at all,
      // which a correct client never issues. Its own code, so the two cannot be conflated.
      return sendError(
        res,
        404,
        "Finish setting up your calendar first.",
        "CALENDAR_NO_PROFILE",
        requestId,
      );
    case "not_found":
      return sendError(
        res,
        404,
        "That block is no longer on your plan.",
        "CALENDAR_NOT_FOUND",
        requestId,
      );
    case "rejected":
      // The PRIOR PLAN STANDS either way, so the message is the same. The STATUS is not.
      //
      // §15: "A policy denial is a decision, not a fault", and its 409 list already covers
      // the neighbouring case ("editing a past date"). A day edit the validator refuses is
      // the same kind of answer — the student described a day the rules do not allow — so
      // it settles at 409 with the violations, the way every other refusal on this surface
      // already does. Serving it as 500 told the client to retry something that can only
      // fail again, and told the operator an outage was in progress.
      //
      // A `system`-authored rejection stays 500: there the generator WE run produced an
      // invalid plan, the student asked for nothing wrong, and §18's alert should fire.
      if (failure.authored === "student") {
        return sendError(
          res,
          409,
          "That day could not be saved as described. Your current plan is unchanged.",
          "CALENDAR_PLAN_REJECTED",
          requestId,
          // The rule id AND the sentence, because a rule id alone is unactionable and the
          // detail is what says which day and by how much. No plan scope, no target score,
          // no timezone — §18's "never logged" list is about logs, but the same fields are
          // the ones worth not echoing.
          { violations: failure.violations },
        );
      }
      return sendError(
        res,
        500,
        "Your plan could not be updated. Your current plan is unchanged.",
        "CALENDAR_PLAN_REJECTED",
        requestId,
      );
    case "move_refused":
      return sendMoveRefusal(res, failure.reason, requestId);
    case "write_failed":
      return sendError(
        res,
        500,
        "Something went wrong.",
        "CALENDAR_ERROR",
        requestId,
      );
  }
}

function sendReadFailure(
  res: Response,
  failure: ReadFailure,
  requestId: string | undefined,
): Response {
  switch (failure.kind) {
    case "invalid_query":
      return sendError(
        res,
        400,
        "Invalid request.",
        "INVALID_QUERY",
        requestId,
        failure.details,
      );
    case "read_failed":
      return sendError(
        res,
        500,
        "Something went wrong.",
        "CALENDAR_ERROR",
        requestId,
      );
  }
}

function sendProfileFailure(
  res: Response,
  failure: ProfileFailure,
  requestId: string | undefined,
): Response {
  switch (failure.kind) {
    case "invalid":
      return sendError(
        res,
        400,
        "Invalid request.",
        "INVALID_BODY",
        requestId,
        failure.details,
      );
    case "incomplete":
      return sendError(
        res,
        400,
        "Your study days and daily time are needed to start.",
        "CALENDAR_SETUP_INCOMPLETE",
        requestId,
        {
          missing: failure.missing,
        },
      );
    case "write_failed":
      return sendError(
        res,
        500,
        "Something went wrong.",
        "CALENDAR_ERROR",
        requestId,
      );
  }
}

function sendLaunchFailure(
  res: Response,
  failure: LaunchFailure,
  requestId: string | undefined,
): Response {
  switch (failure.kind) {
    case "not_found":
      return sendError(
        res,
        404,
        "That block is no longer on your plan.",
        "CALENDAR_NOT_FOUND",
        requestId,
      );
    // `not_today` / CALENDAR_NOT_TODAY is RETIRED (R-08-34, owner ruling 2026-09-29). The
    // service no longer refuses a block for its date, so there is no arm to map. The code
    // string is deliberately not kept as a dead branch: this switch is exhaustive over
    // `LaunchFailure`, so removing the union member is what made tsc point here.
    case "already_complete":
      return sendError(
        res,
        409,
        "You have already finished this one.",
        "CALENDAR_ALREADY_COMPLETE",
        requestId,
      );
    case "engine_unavailable":
      // Fail OPEN as data, per §5A. The calendar rendered; this one block cannot start yet.
      return sendError(
        res,
        409,
        "This is not available yet.",
        "CALENDAR_ENGINE_UNAVAILABLE",
        requestId,
        { engine: failure.engine },
      );
    case "engine_error":
      // §18 "Engine create fails | No link; 502 retry; block `scheduled`."
      return sendError(
        res,
        502,
        "Could not start your session. Try again.",
        "CALENDAR_ENGINE_ERROR",
        requestId,
      );
    case "link_failed":
      // §18 "Created but link failed | Retry → same engine key → same session → link." The
      // engine session EXISTS, so this is retryable and the retry is free.
      return sendError(
        res,
        502,
        "Could not start your session. Try again.",
        "CALENDAR_ENGINE_ERROR",
        requestId,
      );
  }
}

/** Every plan write answers `{ version_no }` (§15), so the mapping is written once. */
function sendPlanWrite(
  res: Response,
  result: PlanWriteResult,
  requestId: string | undefined,
): Response {
  if (!result.ok) return sendPlanFailure(res, result.error, requestId);
  return res
    .status(200)
    .json({ version_no: result.value.version_no, requestId });
}

// ── GET /api/calendar ───────────────────────────────────────────────────────

calendarRouter.get(
  "/",
  timedRoute("calendar.read", async (req: Request, res: Response) => {
    const caller = callerOf(req, res);
    if (caller === null) return;

    // @spec [owner brief 2026-10-13 "first-run activation fixes" item 2] | @implemented [2026-10-13]
    // plain English: the profile and the entitlement answer are independent reads, and BOTH
    // branches below consult both (the pre-setup branch reports `entitled`; the set-up branch
    // gates on it), so they are read together, once. The profile is then handed to
    // `readCalendar`, which used to read it a second time. Order of DECISIONS is unchanged:
    // setup still runs before the gate (SCL-130), and a free student who has set up still meets
    // the 402 before any plan is read or generated. `canAccessFeature` fails closed and never
    // throws, so asking it early cannot open or break anything.
    const [stored, canAccessPlan] = await Promise.all([
      timedStep("profile", () =>
        readStudyProfile(caller.studentId, req.requestId),
      ),
      timedStep("entitlement", () =>
        EntitlementService.canAccessFeature(
          caller.studentId,
          CALENDAR_FEATURE_KEY,
        ),
      ),
    ]);

    // ── SETUP RUNS BEFORE THE ENTITLEMENT GATE (owner ruling 2026-09-24, SCL-130) ──
    //
    // A student with no profile gets `setup_required` whether or not they are entitled, so
    // the §17.5 popup renders for a free student and they can answer. Production is the
    // argument: 104 students, ONE study profile, because the only surface in the product
    // that collects a test date or a target score sat behind `calendar_access` — a free
    // student could not reach it, so nobody had the data, so Doc 05C had no target to
    // compare against and no student saw a countdown.
    //
    // THE PLAN PAYLOAD STAYS GATED. This only moves the boundary: pre-setup is not the paid
    // surface, it is a form and a set of `defaults` read from `calendar_runtime_config`. The
    // moment a profile exists the read below assembles a real plan, and `entitled` runs
    // first — so a free student who has answered still meets the 402, and meets it with
    // their answers saved. §16 loses nothing; it applies to the plan rather than to the
    // question.
    //
    // Checked directly rather than by calling `readCalendar` and inspecting the result:
    // `readCalendar` runs `generateOnFirstOpen` (R-08-04), and generating a plan for a
    // student who is not entitled to one is exactly what the gate is for.
    // SCL-223: "has a profile" means "has completed setup"; a dates-only row is pre-setup.
    const hasProfile = completedStudyProfile(stored) !== null;
    if (!hasProfile) {
      try {
        const result = await readCalendar({
          student_id: caller.studentId,
          query: req.query,
          stored_profile: stored,
          ...(req.requestId === undefined ? {} : { request_id: req.requestId }),
        });
        if (!result.ok)
          return sendReadFailure(res, result.error, req.requestId);
        // The popup's last press differs for a free student, so it has to be told. Computed
        // rather than inferred from the absence of a 402, which this branch no longer sends.
        return res.status(200).json({
          ...result.value,
          entitled: canAccessPlan,
          requestId: req.requestId,
        });
      } catch (error) {
        return sendServerError(res, "calendar_read", error, req.requestId);
      }
    }

    if (!entitledOrDenied(req, res, canAccessPlan)) return;

    try {
      const result = await readCalendar({
        student_id: caller.studentId,
        query: req.query,
        stored_profile: stored,
        ...(req.requestId === undefined ? {} : { request_id: req.requestId }),
      });
      if (!result.ok) return sendReadFailure(res, result.error, req.requestId);
      // The service already parsed this against `calendarResponseSchema`'s own shape; the
      // spread here adds `requestId` and nothing else.
      return res
        .status(200)
        .json({ ...result.value, requestId: req.requestId });
    } catch (error) {
      return sendServerError(res, "calendar_read", error, req.requestId);
    }
  }),
);

// ── GET /api/calendar/profile ───────────────────────────────────────────────

/**
 * @spec [Doc-05F_V1.0 §15 (API surface), §16 (entitlement applies to the plan); SCL-130
 *        (owner ruling 2026-09-24: setup renders before the entitlement gate); owner ruling
 *        OQ-25 (Karl, 2026-10-02, clarified: "An ungated `GET /api/calendar/profile` returns
 *        the study profile only ... never plan blocks"), docs/plans/student-ui/
 *        student-ui-vertical.md §9; lyceon-coding-standards §8.1, §8.2]
 * | @implemented [2026-10-03]
 *
 * plain English: the student's own study profile — test date, target score and schedule —
 * read without `calendar_access`, so a free student who has saved their setup can see what
 * they saved. Before this, once a profile existed the only read was `GET /api/calendar`,
 * which answers a free student 402, so the setup form could not show the answers it had
 * just collected (wiring-table §9, OQ-25).
 *
 * expected outcome: 200 `{ profile: StudyProfile | null, requestId }` for any tier. `null`
 * is the pre-setup state. (The SAT-date bound is NOT here: it is served role-agnostically by
 * `GET /api/sat-dates/bound`, owner ruling 2026-10-12 on #1211.) 401 without a session. A
 * guardian never reaches this handler:
 * the `/api/calendar` mount runs `requireStudentOrAdmin` (server/index.ts), which answers a
 * guardian 403 — the same as `PUT /profile`. A guardian sees the exam date and target score
 * through the guardian calendar (`GET /api/students/:studentId/calendar`), which carries the
 * link-active AND entitlement-active derivation; opening this route to guardians would need
 * that derivation here, so it is deliberately student-only.
 *
 * WHAT THIS DOES NOT OPEN. No plan: it never calls `readCalendar`, so it never runs
 * `generateOnFirstOpen` (R-08-04) and never touches plan versions, blocks or facts. The
 * body is built from `profileReadResponseSchema` (`.strict()` over the `.strict()`
 * `studyProfileSchema`), and the value comes from `readStudyProfile`, which NAMES its nine
 * columns — so a plan field cannot be spread in by a later edit; it would fail the parse
 * and answer 500 rather than reach the wire.
 *
 * trade-offs: dream schools are not on this response — they are not a profile column, are
 * served by `GET /api/profile/background`, and OQ-37 keeps them off the calendar for now.
 *
 * edge cases: the subject is `caller.studentId` from the verified session, never a param or
 * a query value, so there is no way to point this read at another student.
 */
calendarRouter.get("/profile", async (req: Request, res: Response) => {
  const caller = callerOf(req, res);
  if (caller === null) return;

  try {
    const profile = await readStudyProfile(caller.studentId, req.requestId);
    const body = profileReadResponseSchema.safeParse({ profile });
    if (!body.success) {
      // Unreachable while `readStudyProfile` parses through the same strict schema; if it
      // ever is reached, a 500 beats serving a shape the contract does not name.
      return sendServerError(
        res,
        "profile_read",
        new Error("profile_read_response_shape_unexpected"),
        req.requestId,
      );
    }
    return res.status(200).json({ ...body.data, requestId: req.requestId });
  } catch (error) {
    return sendServerError(res, "profile_read", error, req.requestId);
  }
});

// ── PUT /api/calendar/profile ───────────────────────────────────────────────

// SETUP IS NOT GATED (owner ruling 2026-09-24, SCL-130). A free student who answers the
// §17.5 popup has their answers SAVED — "their answers are saved either way". Gating this
// would make the popup a form that discards what it collects, which is worse than not
// showing it: the student would answer twice and notice.
//
// What this does NOT open: the profile row is the student's own schedule and targets, not
// a plan. Every surface that serves a PLAN still runs `entitled` first, and this route
// writes exactly the columns `studyProfileUpsertSchema` names, for `caller.studentId` and
// nobody else.
calendarRouter.put("/profile", async (req: Request, res: Response) => {
  const caller = callerOf(req, res);
  if (caller === null) return;

  try {
    const result = await upsertStudyProfile(
      caller.studentId,
      req.body,
      req.requestId,
    );
    if (!result.ok) return sendProfileFailure(res, result.error, req.requestId);
    return res.status(200).json({ ...result.value, requestId: req.requestId });
  } catch (error) {
    return sendServerError(res, "profile_upsert", error, req.requestId);
  }
});

// ── POST /api/calendar/plan/regenerate ──────────────────────────────────────

calendarRouter.post(
  "/plan/regenerate",
  planRegenerateRateLimit,
  async (req: Request, res: Response) => {
    const caller = callerOf(req, res);
    if (caller === null) return;
    if (!(await entitled(req, res, caller.studentId))) return;

    const body = idempotentMutationBodySchema.safeParse(req.body);
    if (!body.success) {
      return sendError(
        res,
        400,
        "Invalid request.",
        "INVALID_BODY",
        req.requestId,
        body.error.flatten(),
      );
    }

    try {
      const config = await loadCalendarConfig();
      return sendPlanWrite(
        res,
        await regeneratePlan(
          {
            student_id: caller.studentId,
            // §12.1: the student pressing `Refresh plan` is `student_refresh`, not
            // `weekly`. The trigger records WHO asked, and the banner copy is keyed by it.
            trigger: "student_refresh",
            initiated_by: "student",
            generator_version: config.generatorVersion,
            idempotency_key: body.data.idempotency_key,
          },
          req.requestId,
        ),
        req.requestId,
      );
    } catch (error) {
      return sendServerError(res, "plan_regenerate", error, req.requestId);
    }
  },
);

// ── POST /api/calendar/days/:date/regenerate and /reset ─────────────────────

/**
 * §12.1 lists `day_regenerate` and `day_reset` as separate triggers with identical date
 * ownership, so they are one handler taking the trigger as an argument. Two copies of this
 * body would be two chances to get the ownership rule wrong.
 */
function dayRegenerateHandler(trigger: "day_regenerate" | "day_reset") {
  return async (req: Request, res: Response): Promise<Response | undefined> => {
    const caller = callerOf(req, res);
    if (caller === null) return;
    if (!(await entitled(req, res, caller.studentId))) return;

    const params = dayParamsSchema.safeParse(req.params);
    if (!params.success) {
      return sendError(
        res,
        400,
        "Invalid date.",
        "INVALID_DATE",
        req.requestId,
        params.error.flatten(),
      );
    }
    const body = idempotentMutationBodySchema.safeParse(req.body);
    if (!body.success) {
      return sendError(
        res,
        400,
        "Invalid request.",
        "INVALID_BODY",
        req.requestId,
        body.error.flatten(),
      );
    }

    try {
      const config = await loadCalendarConfig();
      return sendPlanWrite(
        res,
        await regenerateDay(
          {
            student_id: caller.studentId,
            date: params.data.date,
            trigger,
            generator_version: config.generatorVersion,
            idempotency_key: body.data.idempotency_key,
          },
          req.requestId,
        ),
        req.requestId,
      );
    } catch (error) {
      return sendServerError(res, trigger, error, req.requestId);
    }
  };
}

calendarRouter.post(
  "/days/:date/regenerate",
  dayRegenerateRateLimit,
  dayRegenerateHandler("day_regenerate"),
);
calendarRouter.post(
  "/days/:date/reset",
  dayRegenerateRateLimit,
  dayRegenerateHandler("day_reset"),
);

// ── PUT /api/calendar/days/:date ────────────────────────────────────────────

calendarRouter.put("/days/:date", async (req: Request, res: Response) => {
  const caller = callerOf(req, res);
  if (caller === null) return;
  if (!(await entitled(req, res, caller.studentId))) return;

  const params = dayParamsSchema.safeParse(req.params);
  if (!params.success) {
    return sendError(
      res,
      400,
      "Invalid date.",
      "INVALID_DATE",
      req.requestId,
      params.error.flatten(),
    );
  }
  const body = dayEditBodySchema.safeParse(req.body);
  if (!body.success) {
    return sendError(
      res,
      400,
      "Invalid request.",
      "INVALID_BODY",
      req.requestId,
      body.error.flatten(),
    );
  }

  try {
    const config = await loadCalendarConfig();
    const written = await editDay(
      {
        student_id: caller.studentId,
        date: params.data.date,
        // §12.4: the FULL desired member list, empty array included. The server injects any
        // started block the client omitted (V-12) — inside the RPC, not here.
        members: body.data.members,
        generator_version: config.generatorVersion,
        idempotency_key: body.data.idempotency_key,
      },
      req.requestId,
    );
    if (!written.ok) return sendPlanFailure(res, written.error, req.requestId);

    // §15 returns `{ version_no, day }`. The day is READ BACK rather than built from the
    // edit: the RPC may have injected a started block the client omitted, and echoing the
    // request would show the student a day the database does not hold.
    const after = await readCalendar({
      student_id: caller.studentId,
      query: { from: params.data.date, to: params.data.date },
      ...(req.requestId === undefined ? {} : { request_id: req.requestId }),
    });
    if (!after.ok) return sendReadFailure(res, after.error, req.requestId);
    // The edit just succeeded, so the student HAS a profile and the read is `ready`. The
    // compiler cannot know that, and narrowing beats casting: if it is somehow
    // `setup_required`, the profile vanished between the write and the read, which is an
    // anomaly worth a 500 and a log rather than a confident `as`.
    if (after.value.status !== "ready") {
      return sendServerError(
        res,
        "day_edit_readback",
        new Error("calendar not ready after edit"),
        req.requestId,
      );
    }
    const day = after.value.days[0];
    if (day === undefined) {
      return sendServerError(
        res,
        "day_edit_readback",
        new Error("no day returned"),
        req.requestId,
      );
    }
    return res.status(200).json({
      version_no: written.value.version_no,
      day,
      requestId: req.requestId,
    });
  } catch (error) {
    return sendServerError(res, "day_edit", error, req.requestId);
  }
});

// ── POST /api/calendar/blocks/:id/launch (§15.1) ────────────────────────────

calendarRouter.post(
  "/blocks/:id/launch",
  async (req: Request, res: Response) => {
    const caller = callerOf(req, res);
    if (caller === null) return;
    if (!(await entitled(req, res, caller.studentId))) return;

    const params = blockParamsSchema.safeParse(req.params);
    if (!params.success) {
      return sendError(
        res,
        404,
        "That block is no longer on your plan.",
        "CALENDAR_NOT_FOUND",
        req.requestId,
      );
    }
    // §15.1: no `idempotency_key` in the body. `CalendarLaunchService` owns the engine key,
    // and a client-supplied one would break INV-08-18.
    const body = launchBodySchema.safeParse(req.body);
    if (!body.success) {
      return sendError(
        res,
        400,
        "Invalid request.",
        "INVALID_BODY",
        req.requestId,
        body.error.flatten(),
      );
    }

    try {
      const result = await launchBlock(
        {
          student_id: caller.studentId,
          actor_id: caller.actorId,
          role: caller.role,
          block_id: params.data.id,
          client_instance_id: body.data.client_instance_id,
          platform: body.data.platform,
        },
        liveLaunchDeps,
      );
      if (!result.ok)
        return sendLaunchFailure(res, result.error, req.requestId);
      return res
        .status(200)
        .json({ ...result.value, requestId: req.requestId });
    } catch (error) {
      return sendServerError(res, "block_launch", error, req.requestId);
    }
  },
);

// ── POST /api/calendar/blocks/:id/do-it-now (§12.6) ─────────────────────────

calendarRouter.post(
  "/blocks/:id/do-it-now",
  async (req: Request, res: Response) => {
    const caller = callerOf(req, res);
    if (caller === null) return;
    if (!(await entitled(req, res, caller.studentId))) return;

    const params = blockParamsSchema.safeParse(req.params);
    if (!params.success) {
      return sendError(
        res,
        404,
        "That block is no longer on your plan.",
        "CALENDAR_NOT_FOUND",
        req.requestId,
      );
    }
    const body = idempotentMutationBodySchema.safeParse(req.body);
    if (!body.success) {
      return sendError(
        res,
        400,
        "Invalid request.",
        "INVALID_BODY",
        req.requestId,
        body.error.flatten(),
      );
    }

    try {
      const config = await loadCalendarConfig();
      const written = await doItNow(
        {
          student_id: caller.studentId,
          block_id: params.data.id,
          generator_version: config.generatorVersion,
          idempotency_key: body.data.idempotency_key,
        },
        req.requestId,
      );
      if (!written.ok)
        return sendPlanFailure(res, written.error, req.requestId);

      // §15 returns `{ version_no, block }` — the block the RPC APPENDED to today, which only
      // a read back can identify: it is the highest-ordinal block on today with
      // `source = 'student'`, and the RPC clamped a review target the client never sent.
      const today = await readCalendar({
        student_id: caller.studentId,
        query: {},
        ...(req.requestId === undefined ? {} : { request_id: req.requestId }),
      });
      if (!today.ok) return sendReadFailure(res, today.error, req.requestId);
      if (today.value.status !== "ready") {
        return sendServerError(
          res,
          "do_it_now_readback",
          new Error("calendar not ready after do-it-now"),
          req.requestId,
        );
      }
      const blocks = today.value.days[0]?.blocks ?? [];
      const appended = [...blocks]
        .reverse()
        .find((entry) => entry.block.source === "student");
      if (appended === undefined) {
        return sendServerError(
          res,
          "do_it_now_readback",
          new Error("no appended block"),
          req.requestId,
        );
      }
      return res.status(200).json({
        version_no: written.value.version_no,
        block: appended.block,
        requestId: req.requestId,
      });
    } catch (error) {
      return sendServerError(res, "do_it_now", error, req.requestId);
    }
  },
);

// ── POST /api/calendar/blocks/:id/move (§12.2, §12.4) ───────────────────────

/**
 * @spec [Doc_05F_Study_Calendar, §12.2 protected state, §12.4 day edit]
 * @implemented [2026-09-23]
 * plain English: moves one block to another date. Expected outcome: 200 `{ version_no }`
 * for the single version that now owns both dates. Trade-offs: rate-limited under the
 * EXISTING `calendar_day_regenerate` bucket rather than a new one — a move is a day-scoped
 * plan write and shares the abuse profile of the other two, and a second bucket would let a
 * caller spend twice the day-scoped budget. Edge cases: a started block, a past date at
 * either end, and a move to the day the block is already on all answer 409 with their own
 * code, because the client needs to tell them apart to say the right thing.
 */
calendarRouter.post(
  "/blocks/:id/move",
  dayRegenerateRateLimit,
  async (req: Request, res: Response) => {
    const caller = callerOf(req, res);
    if (caller === null) return;
    if (!(await entitled(req, res, caller.studentId))) return;

    const params = blockParamsSchema.safeParse(req.params);
    if (!params.success) {
      return sendError(
        res,
        404,
        "That block is no longer on your plan.",
        "CALENDAR_NOT_FOUND",
        req.requestId,
      );
    }
    const body = moveBlockBodySchema.safeParse(req.body);
    if (!body.success) {
      return sendError(
        res,
        400,
        "Invalid request.",
        "INVALID_BODY",
        req.requestId,
        body.error.flatten(),
      );
    }

    try {
      const config = await loadCalendarConfig();
      const written = await moveBlock(
        {
          student_id: caller.studentId,
          block_id: params.data.id,
          to_date: body.data.to_date,
          generator_version: config.generatorVersion,
          idempotency_key: body.data.idempotency_key,
        },
        req.requestId,
      );
      if (!written.ok)
        return sendPlanFailure(res, written.error, req.requestId);
      return res.status(200).json({
        version_no: written.value.version_no,
        requestId: req.requestId,
      });
    } catch (error) {
      return sendServerError(res, "move_block", error, req.requestId);
    }
  },
);

// ── POST /api/calendar/acknowledge (§12.7) ──────────────────────────────────

calendarRouter.post("/acknowledge", async (req: Request, res: Response) => {
  const caller = callerOf(req, res);
  if (caller === null) return;
  if (!(await entitled(req, res, caller.studentId))) return;

  const body = acknowledgeBodySchema.safeParse(req.body);
  if (!body.success) {
    return sendError(
      res,
      400,
      "Invalid request.",
      "INVALID_BODY",
      req.requestId,
      body.error.flatten(),
    );
  }

  try {
    const result = await acknowledgeVersion(
      caller.studentId,
      body.data.version_no,
      req.requestId,
    );
    if (!result.ok) return sendPlanFailure(res, result.error, req.requestId);
    return res.status(200).json({ ok: true, requestId: req.requestId });
  } catch (error) {
    return sendServerError(res, "acknowledge", error, req.requestId);
  }
});

// ── The subscription link (owner brief "Study Calendar Export", 2026-12-08) ──

/**
 * @spec [owner brief "Study Calendar Export" (2026-12-08): "Sync to your calendar", "Reset link:
 *        rotating the token makes the old URL stop working immediately", "Losing entitlement or
 *        deleting the account turns the feed off"; owner rulings of 2026-12-08 (SCL-291):
 *        students 13+ only] | @implemented [2026-12-08]
 *
 * plain English: GET says whether the student has a live link (and since when), never the link,
 * and refuses exactly whom POST and the feed refuse (`feedAllowed`; spec audit 2026-12-08).
 * POST makes one, revoking any live link first, and is the ONLY response that ever carries the
 * URL: the server keeps a hash, so it cannot show it again. DELETE turns the link off and is
 * allowed even without `calendar_access` (a lapsed student may still switch it off). That last
 * point is a design choice NOT among Karl's rulings of 2026-12-08: it only ever removes access,
 * and it is put to him for ratification on the pull request (SCL-291 IS 4). Making a
 * link runs the SAME `calendarFeedRefusal` the feed runs on every fetch, so the button and the
 * feed cannot disagree about who may have one: a student under 13, of unknown age or with a
 * deletion requested gets 403 `CALENDAR_FEED_UNAVAILABLE`; without `calendar_access`, the
 * calendar's own 402.
 */
/**
 * The one answer to "may this student have a link", shared by GET and POST: the SAME
 * `calendarFeedRefusal` the public feed runs on every fetch. Without `calendar_access`, the
 * calendar's own 402; under 13, unknown age, deletion requested or not a student, 403
 * `CALENDAR_FEED_UNAVAILABLE`. Returns true when the caller may go on.
 */
async function feedAllowed(
  req: Request,
  res: Response,
  studentId: string,
): Promise<boolean> {
  const refused = await calendarFeedRefusal(studentId);
  if (refused === null) return true;
  if (refused === "not_entitled") return entitledOrDenied(req, res, false);
  logger.info(
    "CALENDAR_ROUTES",
    "feed_refused",
    "calendar sync is not available to this caller",
    { reason: refused, path: req.path, requestId: req.requestId },
  );
  sendError(
    res,
    403,
    "Calendar sync isn't available for this account.",
    "CALENDAR_FEED_UNAVAILABLE",
    req.requestId,
  );
  return false;
}

calendarRouter.get("/feed", async (req: Request, res: Response) => {
  const caller = callerOf(req, res);
  if (caller === null) return;
  try {
    if (!(await feedAllowed(req, res, caller.studentId))) return;
    const createdAt = await calendarFeedCreatedAt(caller.studentId);
    const body: CalendarFeedStatusResponse =
      createdAt === null
        ? { status: "none" }
        : { status: "active", created_at: createdAt };
    return res.status(200).json(body);
  } catch (error) {
    return sendServerError(res, "feed_status", error, req.requestId);
  }
});

calendarRouter.post(
  "/feed",
  feedIssueRateLimit,
  async (req: Request, res: Response) => {
    const caller = callerOf(req, res);
    if (caller === null) return;
    try {
      if (!(await feedAllowed(req, res, caller.studentId))) return;
      const siteUrl = siteUrlFromEnv();
      if (!siteUrl) {
        return sendServerError(
          res,
          "feed_issue",
          new Error("PUBLIC_SITE_URL is not configured"),
          req.requestId,
        );
      }
      const issued = await issueCalendarFeed(caller.studentId, req.requestId);
      const body: CalendarFeedIssueResponse = {
        status: "active",
        created_at: issued.createdAt,
        url: `${siteUrl}${CALENDAR_FEED_PATH}?t=${issued.token}`,
      };
      res.set("Cache-Control", "no-store");
      return res.status(201).json(body);
    } catch (error) {
      return sendServerError(res, "feed_issue", error, req.requestId);
    }
  },
);

calendarRouter.delete("/feed", async (req: Request, res: Response) => {
  const caller = callerOf(req, res);
  if (caller === null) return;
  try {
    await revokeCalendarFeed(caller.studentId, req.requestId);
    const body: CalendarFeedStatusResponse = { status: "none" };
    return res.status(200).json(body);
  } catch (error) {
    return sendServerError(res, "feed_revoke", error, req.requestId);
  }
});

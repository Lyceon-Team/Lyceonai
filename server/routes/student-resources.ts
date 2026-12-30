/**
 * @spec [Doc 05B §10.3 single-route contract + RB-05B-V1-05 (no role branching in handlers),
 *   §10.4 empty-list semantics, §10.5 column projection, §10.7 no pagination; Doc 05C §10.2;
 *   Doc 05 Parent AC#19/#20; owner rulings 2026-08-26 R3/R5/R6 and 2026-08-27 OQ1/OQ3/OQ4
 *   and the PR 2 build list] | @implemented [2026-08-27]
 *
 * plain English: the subject-scoped resources. ONE route per resource, served to the student
 * and to a linked guardian by the same handler. Nothing below `resolveSubject` knows who is
 * calling — every handler reads `req.subject.studentId` and nothing else about the caller.
 *
 * WHY THIS REPLACES FOUR SEPARATE FAMILIES. The retired student mastery routes, the guardian
 * weaknesses route and the guardian summary each served a resource that also had a student
 * twin (see scripts/ci/retired-endpoints-gate.mjs for the full list), and every
 * collapse of such a twin in this vertical has produced a privilege divergence: a hardcoded
 * `includeHistoricalTrends = true`, a `reportAvailable` with no entitlement term, and a
 * metric allowlist that gave the guardian of a PAYING student less than the student. Three
 * for three. One route cannot disagree with itself.
 *
 * THE ONE PERMITTED ROLE-AWARE BRANCH IS ABOVE THE HANDLERS. RB-05B-V1-05 allows exactly one
 * — the path-layer authorization check — and `resolveSubject` is it. Handlers that differ by
 * caller read `req.subject.via` (the KPI routes' guardian projection, SCL-188; the exam
 * report's guardian shape, SCL-189; the student-only link routes), and that value was decided
 * by the resolver, not re-derived here. `/mastery/skills` refuses a guardian before the
 * resolver runs (SCL-194). `scripts/ci/subject-resolver-chokepoint-gate.mjs` fails the build if
 * any handler in this file references the caller's role or a guardian link table.
 */
import { Router, type Request, type Response } from "express";
import { z } from "zod";
import {
  STUDENT_EXAM_PATHS,
  STUDENT_LINK_PATHS,
  STUDENT_RESOURCE_PATHS,
  guardianKpiOverallSchema,
  isLinkCodeLive,
  type MasterySection,
} from "../../packages/shared/src/index";
import {
  getActiveGuardianLinksForStudent,
  getGuardianLinkById,
  revokeGuardianLink,
} from "../lib/account";
import {
  issueStudentLinkCode,
  readStudentLinkCode,
} from "../lib/student-link-code";
import { getStudentLinkCodeTtlSeconds } from "../lib/auth-runtime-config";
import {
  applyGuardianInviteRateLimit,
  studentLinkCodeRegenerationRateLimit,
} from "../middleware/guardian-link-rate-limit";
import { inviteGuardianRequestSchema } from "../../packages/shared/src/student-link-code-schema";
import { parentShareRecordedRequestSchema } from "../../packages/shared/src/parent-share";
import { emitInviteParentShared } from "../lib/analytics/parent-share-events";
import {
  endProgramSeat,
  readStudentProgram,
} from "../services/program-service";
import { sendGuardianLinkInviteEmail } from "../lib/notifications/direct-sends";
import { dispatchQueuedMessages } from "../lib/notifications/dispatch";
import { notificationEventId } from "../lib/notifications/event-id";
import { supabaseServer } from "../../apps/api/src/lib/supabase-server";
import {
  GUARDIAN_LINK_ERROR,
  guardianLinkRevokeSchema,
} from "../../packages/shared/src/guardian-link-schema";
import { masterySectionSchema } from "../../packages/shared/src/mastery-levels";
import {
  readDomainMasteryView,
  readSkillCatalogView,
} from "../../apps/api/src/services/mastery-view";
import {
  readDomainKpi,
  readSectionKpi,
} from "../../apps/api/src/services/kpi-rollup-read";
import {
  readDiagnosticProjection,
  readProjectionSnapshots,
  readSectionProjections,
} from "../../apps/api/src/services/projection-read";
import { LIVE_PROJECTION_FEATURE_KEY } from "../../packages/shared/src/diagnostic-projection";
import {
  buildStudentKpiViewFromCanonical,
  readGuardianKpiOverall,
  toStudentKpiOverallWire,
} from "../services/canonical-runtime-views";
import { resolveHistoricalTrendsAccess } from "../services/kpi-access";
import { EntitlementService } from "../services/entitlement-service";
import { logger } from "../logger";
import { resolveSubject, sendNotFound } from "../middleware/subject-resolver";
import type { Subject } from "../../packages/shared/src/guardian-subject";
import {
  requireGuardianLinkForUnder13,
  requireStudentOrAdmin,
} from "../middleware/supabase-auth";
import { readGuardianCalendar } from "../services/calendar/read-service";
import { sendPaymentRequired } from "../lib/http-errors";
import type { EntitlementFeatureKey } from "../../packages/shared/src/entitlement-denial";
import {
  toGuardianExamList,
  toGuardianExamReport,
} from "../../packages/shared/src/exam-guardian-report-schema";
import { toStudentExamReport } from "../../packages/shared/src/exam-student-report-schema";
import {
  EXAM_FEATURE_KEY,
  listExamFormsWithCompletion,
} from "../services/exam-runtime-service";
import {
  ReportIntegrityError,
  readExamReport,
} from "../services/exam-report-service";

const router = Router({ mergeParams: true });

/**
 * @spec [Doc-01_V8 §27.2 entitlement_features; owner ruling 2026-08-28 step 7 — "route-table
 *        requiresEntitlement, one canAccessFeature('mastery_detail') call site, no new keys,
 *        never the entitlement_active predicate directly"] | @implemented [2026-08-28]
 *
 * PER-RESOURCE ENTITLEMENT POSTURE, IN ONE TABLE — and this time the table is the mechanism.
 *
 * WHAT WAS WRONG WITH THE VERSION THIS REPLACES. It was `Record<string, boolean>` and it
 * gated nothing. Its only two `true` entries were `masteryDomains` and `masterySkills`, and
 * neither of those routes goes through `resource()` — they are declared with their own
 * `router.get` because they parse query params and shape their own payloads. Every path that
 * DID go through `resource()` was `false`. So the `=== true` branch inside `resource()` never
 * executed in any request, ever, and the two routes the table claimed to describe were gated
 * by hand-written `subjectEntitlementActive` calls copied into each handler.
 *
 * That is the failure this vertical keeps finding, one layer down: a mechanism that reads as
 * the single source of truth, is typed, is documented, and is not consulted. A table nobody
 * queries is a comment with a type annotation.
 *
 * WHAT IT IS NOW. Path -> the `entitlement_features` key that gates it, or `null` for open.
 * Every gated route reads it through `entitlementGate`, which is the ONLY place
 * `canAccessFeature` is called on this surface.
 *
 * WHY A FEATURE KEY AND NOT A BOOLEAN. `canAccessFeature` consults `entitlement_features`
 * (`required_tier`, `enabled`), so the mastery paywall becomes a row an operator can turn off
 * rather than a boolean only a deploy can change. `mastery_detail` is seeded by genesis
 * (`00000000000000_genesis.sql:206` — premium, enabled by column default). No key is
 * introduced here.
 *
 * POSTURE PRESERVED EXACTLY, so this step moves the mechanism and not who can see what:
 *   - mastery/*      402 unless the subject can access `mastery_detail`
 *   - kpi/*          served to everyone; `/kpi/overall` carries its own `gating.historicalTrends`
 *                    block, which is how a reader tells WITHHELD from zero
 *   - projections/sections  served to everyone, but WHICH projection depends on the subject
 *                    (SCL-235): one who can access `LIVE_PROJECTION_FEATURE_KEY`
 *                    (`mastery_detail`) gets `kind: "live"`, one who cannot gets
 *                    `kind: "diagnostic"` — the stored diagnostic projection and nothing else.
 *                    The choice is made by `subjectCanAccess`, the same call as the gate.
 *   - projections/snapshots 402 unless the subject can access `mastery_detail`: the history of
 *                    the live projection is part of the live projection (SCL-235).
 *   (Until 2026-10-17 this line read "projections/* served to everyone; the paid/unpaid split
 *   is inside the payload". There was no split in either payload: both served the live rows to
 *   everyone. Corrected with the split that makes it true.)
 *
 * THERE IS A KNOWN ASYMMETRY HERE AND IT IS NOT MINE TO SETTLE — see owner question 2.
 * `guardian_view_decision` requires an active student entitlement for EVERY resource, so a
 * free student sees their own `/kpi/overall` while their guardian gets 402 for the same
 * student. Making the gate uniform would fix the asymmetry and would also take
 * `/kpi/overall` away from free students, which is a product decision. Changing it is one
 * edit to this table.
 */
// Keys typed against the shared Doc 01 §26.1 enum (SCL-185): the key is also the denial's
// `details.feature`, so a table entry naming a non-existent feature fails to compile.
export const requiresEntitlement: Record<string, EntitlementFeatureKey | null> =
  {
    [STUDENT_RESOURCE_PATHS.masteryDomains]: "mastery_detail",
    [STUDENT_RESOURCE_PATHS.masterySkills]: "mastery_detail",
    [STUDENT_RESOURCE_PATHS.kpiSections]: null,
    [STUDENT_RESOURCE_PATHS.kpiDomains]: null,
    [STUDENT_RESOURCE_PATHS.kpiOverall]: null,
    // SCL-235: sections is open, with the live/diagnostic choice made inside the handler by
    // `subjectCanAccess(LIVE_PROJECTION_FEATURE_KEY, ...)`; snapshots are Premium-only.
    [STUDENT_RESOURCE_PATHS.projectionsSections]: null,
    [STUDENT_RESOURCE_PATHS.projectionsSnapshots]: LIVE_PROJECTION_FEATURE_KEY,
    // Doc 05F §16: the calendar is premium for the SUBJECT. A guardian reading it is gated on
    // that student's entitlement, which is the same term `guardian_view_decision` uses — so a
    // lapsed student and their guardian lose the view together, and nothing is deleted.
    [STUDENT_RESOURCE_PATHS.calendar]: "calendar_access",
    // G1 (Doc 04C §2.6 condition 2): exam results need the SUBJECT's full-length feature,
    // not merely any entitlement — `guardian_view_decision` answers the latter, this the
    // former. The key is the one the student's own /api/tests surface already gates on.
    [STUDENT_EXAM_PATHS.tests]: EXAM_FEATURE_KEY,
    [STUDENT_EXAM_PATHS.testReport]: EXAM_FEATURE_KEY,
  };
/** `req.subject` is set by the resolver; reaching a handler without it is a wiring bug. */
function requireSubject(req: Request, res: Response): Subject | null {
  if (!req.subject) {
    logger.error(
      "STUDENT_RESOURCES",
      "subject_missing",
      "handler reached without req.subject; the resolver is not mounted on this route",
      { path: req.path, requestId: req.requestId },
    );
    res
      .status(500)
      .json({ error: "Internal server error", requestId: req.requestId });
    return null;
  }
  return req.subject;
}

/**
 * THE ONE ENTITLEMENT CALL SITE ON THIS SURFACE: does the SUBJECT have this feature?
 * `entitlementGate` (below) asks it for the table's 402s; `/projections/sections` asks it to
 * choose between the live and the diagnostic projection (SCL-235). One question, one place.
 *
 * It asks `canAccessFeature`, never the canonical entitlement_active predicate directly. That
 * predicate is reachable from exactly one file (`entitlement-service.ts`, SP25-001) and
 * `canAccessFeature` is the feature-aware layer above it. Going straight to the predicate
 * would gate on "is this profile paying" and lose "is this feature premium, and is it
 * switched on" — which is the question a per-resource table is asking.
 *
 * (The two sentences above deliberately do NOT spell that predicate as a call expression.
 * `entitlement.single-evaluator.contract.test.ts` enforces SP25-001 with a line scan, and a
 * comment written in call syntax is indistinguishable from a call to it. The scan is right to
 * be strict — loosening it to parse comments would trade a real invariant for prose comfort —
 * so the awkward phrasing stays. Do not "fix" it back.)
 *
 * Applied to the SUBJECT, never to the caller: a guardian reading a student's mastery is
 * gated on THAT STUDENT's entitlement, the same term `guardian_view_decision` uses.
 *
 * FAIL-CLOSED comes from `canAccessFeature` itself — unknown key, disabled feature, DB error
 * and read error all return false. Nothing here turns a failure into access.
 *
 * The predicate this replaces, `isEntitlementActiveForProfile`, is still the right one for
 * `guardian_view_decision`'s own term; it is simply not the right one for a per-FEATURE table.
 */
async function subjectCanAccess(
  featureKey: EntitlementFeatureKey,
  studentId: string,
): Promise<boolean> {
  return EntitlementService.canAccessFeature(studentId, featureKey);
}

/** The table-driven gate: the 402 is written here when `subjectCanAccess` says no. */
async function entitlementGate(
  path: string,
  studentId: string,
  res: Response,
  requestId?: string,
): Promise<boolean> {
  const featureKey = requiresEntitlement[path];
  if (!featureKey) return true;

  if (await subjectCanAccess(featureKey, studentId)) {
    return true;
  }
  // SCL-185 (UI-01): the 402 names the refused key as `details.feature`.
  sendPaymentRequired(res, featureKey, requestId);
  return false;
}

/**
 * One wrapper for the fixed handler order: subject -> entitlement -> read -> serialize.
 * A thrown read is a 500 and is never rendered as an empty result (Coding Standards §13).
 *
 * G2-04: every LEARNING read on this router (this wrapper, mastery, calendar, tests, test report)
 * carries `requireGuardianLinkForUnder13` straight after the resolver, so an under-13 student with
 * no active guardian link is refused their own learning data. It reads the CALLER, so a linked
 * guardian passes. The linking routes further down (link code, regenerate, invite, the guardian
 * list, unlink) deliberately do not carry it: they are how the student gets a link.
 */
function resource<T>(
  path: string,
  read: (subject: Subject) => Promise<T>,
): void {
  router.get(
    `/:studentId${path}`,
    resolveSubject,
    requireGuardianLinkForUnder13,
    async (req: Request, res: Response) => {
      const subject = requireSubject(req, res);
      if (!subject) return;

      try {
        if (
          !(await entitlementGate(path, subject.studentId, res, req.requestId))
        ) {
          return;
        }
        const body = await read(subject);
        return res.json({ ok: true, ...body, requestId: req.requestId });
      } catch (err) {
        logger.error(
          "STUDENT_RESOURCES",
          "read_failed",
          "Subject-scoped read failed",
          {
            path,
            err,
            requestId: req.requestId,
          },
        );
        return res
          .status(500)
          .json({ error: "Internal server error", requestId: req.requestId });
      }
    },
  );
}

/** `?section=M|RW` is accepted on the domain view, as the route it replaces did. */
function parseSection(
  value: unknown,
): { ok: true; section: MasterySection | undefined } | { ok: false } {
  const parsed = masterySectionSchema.optional().safeParse(value);
  return parsed.success ? { ok: true, section: parsed.data } : { ok: false };
}

// --- mastery ---------------------------------------------------------------

router.get(
  `/:studentId${STUDENT_RESOURCE_PATHS.masteryDomains}`,
  resolveSubject,
  requireGuardianLinkForUnder13,
  async (req: Request, res: Response) => {
    const subject = requireSubject(req, res);
    if (!subject) return;

    const section = parseSection(req.query.section);
    if (!section.ok) {
      return res.status(400).json({
        error: { message: "Invalid section", code: "INVALID_SECTION" },
        requestId: req.requestId,
      });
    }

    try {
      if (
        !(await entitlementGate(
          STUDENT_RESOURCE_PATHS.masteryDomains,
          subject.studentId,
          res,
          req.requestId,
        ))
      ) {
        return;
      }
      const { domains } = await readDomainMasteryView({
        studentId: subject.studentId,
        section: section.section,
      });
      return res.json({ ok: true, domains, requestId: req.requestId });
    } catch (err) {
      logger.error(
        "STUDENT_RESOURCES",
        "mastery_domains_failed",
        "Domain view failed",
        {
          err,
          requestId: req.requestId,
        },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId: req.requestId });
    }
  },
);

/**
 * @spec [Doc 05B §10.4 as amended by SCL-194; owner ruling 2026-10-01 (#1013 review, item 2:
 *       "Guardians see no skills, anywhere"); Doc 05A :73; Doc 05 Parent criterion #19]
 *       | @implemented [2026-10-01]
 *
 * plain English: a skill-level read, for the student (and admin) only. A guardian is refused
 * with 403 by `requireStudentOrAdmin`, which logs `guardian_blocked` (AUTH) — the platform's
 * one student-only gate, so the G1-11 sweep finds this route by the gate's identity and sends
 * it a guardian session.
 *
 * WHY THE GATE RUNS BEFORE THE RESOLVER. The refusal is the caller's ROLE, not anything about
 * the student, so it is decided before the resolver reads a link or an entitlement: a
 * guardian gets the same 403 for a linked, an unlinked and an unentitled student, and the
 * answer says nothing about any of them. (Before SCL-194, §10.4 answered a guardian `200`
 * with `skills: []` after the entitlement gate; that branch is gone.) The gate also ends in
 * the under-13 link gate (G2-04), which `requireGuardianLinkForUnder13` ran here before.
 *
 * edge cases: an admin passes the gate and the resolver decides as before; a student reads
 * their own skills unchanged.
 */
router.get(
  `/:studentId${STUDENT_RESOURCE_PATHS.masterySkills}`,
  requireStudentOrAdmin,
  resolveSubject,
  async (req: Request, res: Response) => {
    const subject = requireSubject(req, res);
    if (!subject) return;

    try {
      if (
        !(await entitlementGate(
          STUDENT_RESOURCE_PATHS.masterySkills,
          subject.studentId,
          res,
          req.requestId,
        ))
      ) {
        return;
      }

      const view = await readSkillCatalogView({ studentId: subject.studentId });
      return res.json({ ok: true, ...view, requestId: req.requestId });
    } catch (err) {
      logger.error(
        "STUDENT_RESOURCES",
        "mastery_skills_failed",
        "Skill view failed",
        {
          err,
          requestId: req.requestId,
        },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId: req.requestId });
    }
  },
);

// --- KPI rollups -----------------------------------------------------------

/**
 * @spec [Doc 05B §10 as amended by SCL-188 (§10.3 RB-05B-V1-05 gains one role-aware projection:
 *   the KPI routes); Guardian_Closure_Plan G3-01, owner ruling R3] | @implemented [2026-09-30]
 *
 * plain English: a guardian gets the STREAK from the KPI routes and nothing else. R3 removed
 * the 7-day questions and 7-day accuracy tiles, and "remove" means the server stops sending
 * the counters, not that the client stops drawing them. So, for any caller but the student
 * (`via !== 'self'`: a linked guardian, or program staff since SCL-292):
 *   - `kpi/overall` is `{ currentStreakDays }`, read by a SELECT of that one column;
 *   - `kpi/sections` and `kpi/domains` are empty lists — every row they carry is a count or an
 *     accuracy — with §10.4's empty-list semantics: 200 and `[]`, never a 403 that would say
 *     the rows exist. (`mastery/skills` carried the same semantics until SCL-194; it now
 *     refuses a guardian outright, since no skill is ever a guardian's to read.)
 * The student's own calls are unchanged. The branch is the resolver's `via`, never a client
 * claim. Edge case: a guardian of a student with no KPI row sees a streak of 0, as the student
 * would.
 */
resource(STUDENT_RESOURCE_PATHS.kpiSections, async (subject) => ({
  sections:
    subject.via !== "self"
      ? []
      : await readSectionKpi({ studentId: subject.studentId }),
}));

resource(STUDENT_RESOURCE_PATHS.kpiDomains, async (subject) => ({
  domains:
    subject.via !== "self"
      ? []
      : await readDomainKpi({ studentId: subject.studentId }),
}));

/**
 * The overall KPI envelope. For the student, unchanged in shape; the historical-trends term is
 * resolved for the SUBJECT — the hardcoded `true` once on the guardian side was privilege
 * divergence #1 (#644). The guardian branch parses STRICT: a field added to it is a 500, never
 * a leak. The student branch parses with STRIP and logs a dropped key once
 * (`toStudentKpiOverallWire`; owner ruling 2026-09-30, #994), so a builder field added without
 * a schema update fails CI's wire-contract test rather than a student's dashboard.
 */
resource(STUDENT_RESOURCE_PATHS.kpiOverall, async (subject) => {
  if (subject.via !== "self") {
    return guardianKpiOverallSchema.parse(
      await readGuardianKpiOverall(subject.studentId),
    );
  }
  const includeHistoricalTrends = await resolveHistoricalTrendsAccess(
    subject.studentId,
  );
  return toStudentKpiOverallWire(
    await buildStudentKpiViewFromCanonical(
      subject.studentId,
      includeHistoricalTrends,
    ),
  );
});

// --- projections -----------------------------------------------------------

/**
 * @spec [SCL-235 (Doc 02B §12 as amended), SCL-236 (Doc 05C §12A); owner rulings 2026-10-16
 *        (1: free sees only the diagnostic projection; 4: paid sees only the live one) and
 *        2026-10-17 (constraint 5: one diagnostic read; D3: `mastery_detail`)]
 *        | @implemented [2026-10-17]
 *
 * plain English: one route, two exclusive payloads, chosen by the SUBJECT's entitlement. The
 * other projection is never read, so it cannot be spread into the response by mistake.
 * FAIL-CLOSED: `canAccessFeature` returns false on any failure, which serves the diagnostic
 * payload — never the live one.
 */
resource(STUDENT_RESOURCE_PATHS.projectionsSections, async (subject) => {
  if (await subjectCanAccess(LIVE_PROJECTION_FEATURE_KEY, subject.studentId)) {
    return {
      kind: "live" as const,
      sections: await readSectionProjections({ studentId: subject.studentId }),
    };
  }
  const diagnostic = await readDiagnosticProjection({
    studentId: subject.studentId,
  });
  return {
    kind: "diagnostic" as const,
    status: diagnostic.status,
    sections: diagnostic.sections,
  };
});

resource(STUDENT_RESOURCE_PATHS.projectionsSnapshots, async (subject) => ({
  snapshots: await readProjectionSnapshots({ studentId: subject.studentId }),
}));

// --- calendar (Doc 05F §16, formula sheet §8 item 14) ----------------------

/**
 * The guardian calendar read, and the student's own narrow view of the same rows.
 *
 * WHY IT IS DECLARED HERE AND NOT THROUGH `resource()`. It takes `?from&to`, which
 * `resource()` does not pass through — the same reason `/mastery/domains` has its own
 * registration. The order is still the file's fixed one: subject → entitlement → read →
 * serialize.
 *
 * WHAT MAKES IT SAFE TO SERVE THIS ONE PAYLOAD TO BOTH CALLERS. `readGuardianCalendar`
 * parses its result through `guardianCalendarResponseSchema`, which is `.strict()` and was
 * built as its own union rather than by sanitising the student shape — so `explanation_key`,
 * `version_no`, `is_user_override` and the profile are absent by construction at BOTH levels
 * (the block and the per-domain entries inside a practice mix), not stripped on the way out.
 * The spread below therefore carries exactly `days`, `facts` and `streak`.
 *
 * Nothing here reads `subject.via`. §16 gives a guardian no controls and this payload has
 * none to withhold, so there is no branch to make — which is the chokepoint gate's point.
 */
router.get(
  `/:studentId${STUDENT_RESOURCE_PATHS.calendar}`,
  resolveSubject,
  requireGuardianLinkForUnder13,
  async (req: Request, res: Response) => {
    const subject = requireSubject(req, res);
    if (!subject) return;

    try {
      if (
        !(await entitlementGate(
          STUDENT_RESOURCE_PATHS.calendar,
          subject.studentId,
          res,
          req.requestId,
        ))
      ) {
        return;
      }
      const result = await readGuardianCalendar({
        student_id: subject.studentId,
        query: req.query,
        ...(req.requestId === undefined ? {} : { request_id: req.requestId }),
      });
      if (!result.ok) {
        // `setup_required` is NOT a failure here — it comes back as an ok value with
        // `status: "setup_required"` and is served as a 200, the same as on the student
        // surface (owner ruling on addendum item 26). A guardian looking at a student who
        // has not set up sees an empty calendar, not a broken one.
        if (result.error.kind === "invalid_query") {
          return res.status(400).json({
            error: {
              message: "Invalid request",
              code: "INVALID_QUERY",
              details: result.error.details,
            },
            requestId: req.requestId,
          });
        }
        return res
          .status(500)
          .json({ error: "Internal server error", requestId: req.requestId });
      }
      return res.json({ ok: true, ...result.value, requestId: req.requestId });
    } catch (err) {
      logger.error(
        "STUDENT_RESOURCES",
        "calendar_read_failed",
        "Subject-scoped calendar read failed",
        { err, requestId: req.requestId },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId: req.requestId });
    }
  },
);

// --- full-length exam results (G1; Doc 04C §12 as amended by SCL-181) ---------

/**
 * @spec [Doc-04C §2.6, §12.2, §12.3; Doc 04 Parent Q9 as amended by SCL-180; SCL-181]
 *   | @implemented [2026-09-27]
 *
 * plain English: a linked guardian's read of a student's exam results — the list of forms
 * sat (latest attempt each) and one attempt's report. Same order as every route in this
 * file: subject → entitlement → parse → read → serialize.
 *
 * WHAT MAKES ONE PAYLOAD SAFE FOR BOTH CALLERS. The body is `toGuardianExamReport` /
 * `toGuardianExamList` output: each state is its own `.strict()` schema built from named
 * fields, so no answer, explanation, skill, module, routing path, raw count, pacing or
 * review flag can be on it. The list carries no count of any kind, so it serves both
 * callers as-is.
 *
 * SELF READS THE STUDENT PROJECTION (SCL-180 amended 2026-09-29, owner ruling 7;
 * Doc 04C §8.1/§9.1; @implemented [2026-09-29]). The guardian report carries per-domain
 * correct/total (SCL-180); a student must never receive those, on any path. So a student
 * reading their own id (`subject.via === "self"`) gets `toStudentExamReport` — seven
 * segments per domain, parsed against the strict student schema — and every other caller
 * gets `toGuardianExamReport`, exactly as before. The branch is on the server-resolved
 * subject, never on anything the client says.
 *
 * WHAT A GUARDIAN CANNOT DO. There is no write route on this path, and the review surface
 * (/api/tests/sessions/:id/review…) is the student's own `/api/tests` family, which
 * resolves the caller as the subject — a guardian there is simply not the owner (§12.3).
 *
 * DENIALS. No link, revoked link, and a session that is not this student's all answer the
 * resolver's byte-identical 404 (anti-enumeration: a guardian cannot tell "not linked" from
 * "no such exam"). Student without an active entitlement: the resolver's 402. Entitled
 * student without the full-length feature: `entitlementGate`'s 402.
 */
router.get(
  `/:studentId${STUDENT_EXAM_PATHS.tests}`,
  resolveSubject,
  requireGuardianLinkForUnder13,
  async (req: Request, res: Response) => {
    const subject = requireSubject(req, res);
    if (!subject) return;

    try {
      if (
        !(await entitlementGate(
          STUDENT_EXAM_PATHS.tests,
          subject.studentId,
          res,
          req.requestId,
        ))
      ) {
        return;
      }
      const forms = await listExamFormsWithCompletion(subject.studentId);
      if (!forms.ok) {
        throw new Error(`exam_list_forms refused with ${forms.error.status}`);
      }
      return res.json({
        ok: true,
        ...toGuardianExamList(forms.value.forms, forms.value.sessions),
        requestId: req.requestId,
      });
    } catch (err) {
      logger.error(
        "STUDENT_RESOURCES",
        "exam_list_failed",
        "Subject-scoped exam list failed",
        { err, requestId: req.requestId },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId: req.requestId });
    }
  },
);

const examReportParamSchema = z.object({ sessionId: z.string().uuid() });

router.get(
  `/:studentId${STUDENT_EXAM_PATHS.testReport}`,
  resolveSubject,
  requireGuardianLinkForUnder13,
  async (req: Request, res: Response) => {
    const subject = requireSubject(req, res);
    if (!subject) return;

    try {
      if (
        !(await entitlementGate(
          STUDENT_EXAM_PATHS.testReport,
          subject.studentId,
          res,
          req.requestId,
        ))
      ) {
        return;
      }
      const params = examReportParamSchema.safeParse(req.params);
      if (!params.success) {
        return res.status(400).json({
          error: { message: "Invalid session id", code: "INVALID_SESSION_ID" },
          requestId: req.requestId,
        });
      }
      const read = await readExamReport(
        subject.studentId,
        params.data.sessionId,
        () =>
          EntitlementService.canAccessFeature(
            subject.studentId,
            EXAM_FEATURE_KEY,
          ),
      );
      if (read.kind === "forbidden") return sendNotFound(res, req.requestId);
      return res.json({
        ok: true,
        report:
          subject.via === "self"
            ? toStudentExamReport(read.payload)
            : toGuardianExamReport(read.payload),
        requestId: req.requestId,
      });
    } catch (err) {
      // A ReportIntegrityError is logged by kind only: its message names an invariant,
      // never a score or an answer.
      logger.error(
        "STUDENT_RESOURCES",
        err instanceof ReportIntegrityError
          ? "report_data_integrity_violation"
          : "exam_report_failed",
        "Subject-scoped exam report failed",
        { err, requestId: req.requestId },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId: req.requestId });
    }
  },
);

// --- link lifecycle --------------------------------------------------------

const linkIdParamSchema = z.object({ linkId: z.string().uuid() });

/**
 * GET /api/students/:studentId/link-code — the student's own code, for sharing.
 *
 * @spec [SCL-080 — the code replaces §36.1's two email-addressed initiation paths;
 *        owner rulings 2026-08-27 Q3 (mount on the subject-scoped topology, require
 *        `via === 'self'`)] | @implemented [2026-09-01]
 *
 * plain English: returns the student's current code and when it expires, issuing one on first
 * read. Expected outcome: a student opening settings always has something to share.
 *
 * WHY A READ ISSUES. A student who has never had a code would otherwise see an empty panel
 * with a button, and the panel's whole job is to hand them six characters. Issuing on read is
 * idempotent in the way that matters — a live code is returned unchanged, and only an absent
 * or expired one is replaced — so refreshing the page does not invalidate a code the student
 * has already read out.
 *
 * WHY `via === 'self'` AND NOT A ROLE CHECK. `resolveSubject` has already turned the
 * principal into a subject, so `via` is a resolved fact rather than the caller's role
 * re-tested here — the shape `scripts/ci/subject-resolver-chokepoint-gate.mjs` enforces. A
 * guardian is not denied information; they are on the wrong route, and 404 keeps "not your
 * route" and "no such student" indistinguishable.
 */
router.get(
  `/:studentId${STUDENT_LINK_PATHS.linkCode}`,
  resolveSubject,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const subject = requireSubject(req, res);
    if (!subject) return;
    if (subject.via !== "self") return sendNotFound(res, requestId);

    const ttlSeconds = await getStudentLinkCodeTtlSeconds();
    if (ttlSeconds === null) {
      // Fail closed: without a TTL nothing can say whether a code is live, and serving one
      // that cannot be judged is worse than serving none.
      return res.status(503).json({
        error: {
          message: "Link codes are not configured.",
          code: "LINK_CODE_UNCONFIGURED",
        },
        requestId,
      });
    }

    const current = await readStudentLinkCode(subject.studentId);
    if (current === null) {
      return res.status(503).json({
        error: {
          message: "Could not read your link code.",
          code: "LINK_CODE_UNAVAILABLE",
        },
        requestId,
      });
    }

    if (isLinkCodeLive(current.issuedAt, new Date(), ttlSeconds)) {
      return res.json({
        data: {
          code: current.code,
          expiresAt: new Date(
            current.issuedAt!.getTime() + ttlSeconds * 1000,
          ).toISOString(),
        },
        requestId,
      });
    }

    const issued = await issueStudentLinkCode(subject.studentId);
    if (!issued) {
      return res.status(503).json({
        error: {
          message: "Could not issue a link code.",
          code: "LINK_CODE_UNAVAILABLE",
        },
        requestId,
      });
    }
    return res.json({
      data: {
        code: issued.code,
        expiresAt: new Date(
          new Date(issued.issuedAt).getTime() + ttlSeconds * 1000,
        ).toISOString(),
      },
      requestId,
    });
  },
);

/**
 * POST /api/students/:studentId/link-code/regenerate — invalidate and reissue.
 *
 * @spec [SCL-080] | @implemented [2026-09-01]
 *
 * plain English: the student showed the code to the wrong person, or simply wants a new one.
 * The old code stops working the instant this returns. Expected outcome: a guardian mid-entry
 * with the old code gets the standard not-redeemable response (edge case 5), which is the
 * same response an invalid code gets — the rotation is invisible to them, deliberately.
 *
 * Rate-limited on its own bucket (`student_link_code_regeneration`): regeneration is the churn
 * surface, and it is a different quantity from code ENTRY, which is the guessing surface.
 */
router.post(
  `/:studentId${STUDENT_LINK_PATHS.linkCodeRegenerate}`,
  resolveSubject,
  studentLinkCodeRegenerationRateLimit,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const subject = requireSubject(req, res);
    if (!subject) return;
    if (subject.via !== "self") return sendNotFound(res, requestId);

    const ttlSeconds = await getStudentLinkCodeTtlSeconds();
    if (ttlSeconds === null) {
      return res.status(503).json({
        error: {
          message: "Link codes are not configured.",
          code: "LINK_CODE_UNCONFIGURED",
        },
        requestId,
      });
    }

    const issued = await issueStudentLinkCode(subject.studentId);
    if (!issued) {
      return res.status(503).json({
        error: {
          message: "Could not issue a link code.",
          code: "LINK_CODE_UNAVAILABLE",
        },
        requestId,
      });
    }

    return res.json({
      data: {
        code: issued.code,
        expiresAt: new Date(
          new Date(issued.issuedAt).getTime() + ttlSeconds * 1000,
        ).toISOString(),
      },
      requestId,
    });
  },
);

/**
 * GET /api/students/:studentId/links — the student's ACTIVE guardian links.
 *
 * @spec [Doc-01_V8 §36.3 Revocation ("Student profile → Remove guardian → confirmation"),
 *   §35 (a student may hold links to more than one guardian); owner ruling 2026-08-27 Q3
 *   (subject-scoped mount, `via === 'self'`)] | @implemented [2026-09-15]
 *
 * plain English: the list the "Remove guardian" control is drawn from. Without it the
 * student-side revoke route (below, addressed by link id) had no caller: the profile panel
 * promised removal and could not name a link. Expected outcome: link id, the guardian's
 * display name and when the link went active — identity only, nothing about the guardian's
 * account beyond a name. Edge case: `via === 'guardian'` is a 404, not a 403 — a guardian
 * reading a student's OTHER guardians is on the wrong route and learns nothing.
 * 2026-10-21 (SCL-238): also `guardian_notified`, the accountability loop's recipient rule
 * asked of the database, which the calendar's confirmation dialog reads.
 */
router.get(
  `/:studentId${STUDENT_LINK_PATHS.links}`,
  resolveSubject,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const subject = requireSubject(req, res);
    if (!subject) return;
    if (subject.via !== "self") return sendNotFound(res, requestId);

    let links;
    try {
      links = await getActiveGuardianLinksForStudent(subject.studentId);
    } catch (readError: unknown) {
      logger.error("STUDENT_RESOURCES", "links_read", "Failed to read links", {
        requestId,
        reason: readError instanceof Error ? readError.message : "unknown",
      });
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
    }

    const guardianIds = links.map((l) => l.guardian_profile_id);
    const names = new Map<string, string>();
    if (guardianIds.length > 0) {
      const { data, error } = await supabaseServer
        .from("profiles")
        .select("id, display_name")
        .in("id", guardianIds);
      if (error) {
        logger.error(
          "STUDENT_RESOURCES",
          "links_read",
          "Failed to read guardian names",
          { requestId, reason: error.message },
        );
        return res
          .status(500)
          .json({ error: "Internal server error", requestId });
      }
      for (const row of (data ?? []) as ReadonlyArray<{
        id: string;
        display_name: string | null;
      }>) {
        names.set(row.id, row.display_name ?? "");
      }
    }

    // SCL-238 (owner brief 2026-10-21, Part A): whether a recorded plan change reaches a
    // guardian NOW is the accountability loop's own recipient rule, asked of the database —
    // active link AND student entitlement (`guardian_view_decision`) — so the calendar's
    // confirmation can never disagree with who is actually told. Fails closed to a 500: a
    // guessed `false` would let a change reach a guardian unannounced.
    let guardianNotified = false;
    if (links.length > 0) {
      const { data: recipients, error: recipientsError } =
        await supabaseServer.rpc("accountability_guardian_recipients", {
          p_student_id: subject.studentId,
        });
      if (recipientsError) {
        logger.error(
          "STUDENT_RESOURCES",
          "links_read",
          "Failed to read guardian recipients",
          { requestId, reason: recipientsError.message },
        );
        return res
          .status(500)
          .json({ error: "Internal server error", requestId });
      }
      guardianNotified = Array.isArray(recipients) && recipients.length > 0;
    }

    // SCL-293 (Program_View_Plan.md P2-5): the program row in Settings.
    let program: Awaited<ReturnType<typeof readStudentProgram>>;
    try {
      program = await readStudentProgram(subject.studentId);
    } catch (readError: unknown) {
      logger.error(
        "STUDENT_RESOURCES",
        "links_read",
        "Failed to read program",
        {
          requestId,
          reason: readError instanceof Error ? readError.message : "unknown",
        },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
    }

    return res.json({
      data: {
        links: links.map((l) => ({
          link_id: l.id,
          guardian_display_name: names.get(l.guardian_profile_id) ?? "",
          linked_at: l.accepted_at ?? l.created_at,
        })),
        guardian_notified: guardianNotified,
        ...(program ? { program } : {}),
      },
      requestId,
    });
  },
);

/**
 * POST /api/students/:studentId/link-code/invite — send the student's CURRENT code by email.
 *
 * @spec [Doc-01_V8 §36.2 Rate limiting (per-guardian 10/day, per-email 3/day, via Doc 01A
 *   `RateLimitLedger`), §38.1 (nothing beyond identity before or after the link exists);
 *   contracts/notifications.contract.md §0.4 (direct send — the recipient has no profile
 *   row); SCL-080 (the code is the credential and keeps its lifecycle)]
 *   | @implemented [2026-09-15]
 *
 * plain English: instead of reading the code aloud, the student types an email address and
 * the address receives the same code plus a link to the redeem page with the code prefilled.
 * Nothing about REDEEMING changes: the guardian must still sign in (or create an account)
 * and submit the code, so a forwarded email or a prefetching mail scanner cannot link
 * anyone. Expected outcome: 202 with the same body whether or not the address belongs to an
 * account — the address is never looked up, so there is nothing to enumerate. Trade-offs:
 * (a) the idempotency key is derived from the student id, the code's issue time and a hash
 * of the address, because no `guardian_links` row exists before redemption — a repeated
 * submit for the same live code and address is one email at Resend; (b) the limits are the
 * two §36.2 already seeds (`guardian_link_attempts_daily` 10/day per student,
 * `guardian_link_email_attempts` 3/day per (student, address)) — a student typing arbitrary
 * addresses makes Lyceon a sender of unsolicited mail, so the per-address bucket is the one
 * that matters and it is consumed, not rebuilt. Edge case: an expired code is re-issued
 * first (as the GET does), so the email never carries a code that is already dead.
 */
router.post(
  `/:studentId${STUDENT_LINK_PATHS.linkCodeInvite}`,
  resolveSubject,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const subject = requireSubject(req, res);
    if (!subject) return;
    if (subject.via !== "self") return sendNotFound(res, requestId);

    const parsed = inviteGuardianRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({
        error: {
          message: "Enter a valid email address.",
          code: "INVITE_EMAIL_INVALID",
        },
        requestId,
      });
    }
    const guardianEmail = parsed.data.email;

    const ttlSeconds = await getStudentLinkCodeTtlSeconds();
    if (ttlSeconds === null) {
      return res.status(503).json({
        error: {
          message: "Link codes are not configured.",
          code: "LINK_CODE_UNCONFIGURED",
        },
        requestId,
      });
    }

    // §36.2 — both controls, before anything is read or sent. Writes the 429 itself.
    const denied = await applyGuardianInviteRateLimit(
      res,
      subject.studentId,
      guardianEmail,
      requestId,
    );
    if (denied) return;

    const current = await readStudentLinkCode(subject.studentId);
    if (current === null) {
      return res.status(503).json({
        error: {
          message: "Could not read your link code.",
          code: "LINK_CODE_UNAVAILABLE",
        },
        requestId,
      });
    }
    let code: string;
    let issuedAt: string;
    if (
      current.code &&
      isLinkCodeLive(current.issuedAt, new Date(), ttlSeconds)
    ) {
      code = current.code;
      issuedAt = current.issuedAt!.toISOString();
    } else {
      const issued = await issueStudentLinkCode(subject.studentId);
      if (!issued) {
        return res.status(503).json({
          error: {
            message: "Could not issue a link code.",
            code: "LINK_CODE_UNAVAILABLE",
          },
          requestId,
        });
      }
      code = issued.code;
      issuedAt = new Date(issued.issuedAt).toISOString();
    }
    const expiresAt = new Date(
      new Date(issuedAt).getTime() + ttlSeconds * 1000,
    ).toISOString();

    const { data: profileRow, error: profileError } = await supabaseServer
      .from("profiles")
      .select("display_name")
      .eq("id", subject.studentId)
      .maybeSingle();
    if (profileError) {
      logger.error(
        "STUDENT_RESOURCES",
        "link_invite",
        "Failed to read the student's display name",
        { requestId, reason: profileError.message },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
    }
    const studentDisplayName =
      (profileRow as { display_name?: string | null } | null)?.display_name ??
      "";

    const sent = await sendGuardianLinkInviteEmail({
      studentProfileId: subject.studentId,
      studentDisplayName,
      code,
      codeIssuedAt: issuedAt,
      expiresAt,
      guardianEmail,
      requestId,
    });
    if (!sent.ok) {
      // Same body for every address: the failure is the provider's, never the recipient's.
      return res.status(503).json({
        error: {
          message: "Could not send the invite right now. Please try again.",
          code: "INVITE_UNAVAILABLE",
        },
        requestId,
      });
    }

    // Identical for an address with an account and one without — nothing here depends on
    // the recipient. Never the address back, never a provider id.
    return res.status(202).json({
      data: { accepted: true, expiresAt },
      requestId,
    });
  },
);

/**
 * POST /api/students/:studentId/link-code/shared — the student shared their /parent link.
 *
 * @spec [owner brief "Build: 'Show my parent' share link (student → parent)" (Karl, 2026-11-30)
 *       §1, §4; SCL-080 (the share is the student's own act with their own code)]
 *   | @implemented [2026-11-30]
 *
 * plain English: the share happens on the student's device (share sheet, clipboard or their own
 * mail app); nothing is sent from Lyceon. This route only records `invite_parent_shared` with
 * how they shared. Self only: a guardian reading the student gets the same 404 as anyone else.
 * Expected outcome: 204 whether or not analytics accepted the event, so the client never learns
 * anything from the answer; an unlinked under-13 student meets the G2-04 link gate first. No code, link
 * or recipient is accepted, read or logged.
 */
router.post(
  `/:studentId${STUDENT_LINK_PATHS.linkCodeShared}`,
  resolveSubject,
  // Under-13 rules unchanged (brief §3): this is a learning-account analytics write, not part of
  // the approved under-13 allowed set, so it carries the live link gate like any other. An
  // unlinked under-13 student still shares (the share is on their device); only the count is
  // refused, and emitEvent would exclude them anyway.
  requireGuardianLinkForUnder13,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const subject = requireSubject(req, res);
    if (!subject) return;
    if (subject.via !== "self") return sendNotFound(res, requestId);

    const parsed = parentShareRecordedRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({
        error: { message: "Invalid input", code: "SHARE_METHOD_INVALID" },
        requestId,
      });
    }
    await emitInviteParentShared(
      subject.studentId,
      parsed.data.method,
      requestId,
    );
    return res.status(204).end();
  },
);

/**
 * DELETE /api/students/:studentId/links/:linkId — §36.3's student half.
 *
 * @spec [Doc-01_V8 §36.3 Revocation — "either party" may revoke; owner rulings 2026-08-27
 *   Q3 (subject-scoped mount, `via === 'self'`), Q7 (404 non-party / 409 party)]
 *   | @implemented [2026-08-27]
 *
 * plain English: the student ends an active link, and the guardian loses visibility on the
 * next read — every read gate requires `status = 'active'`.
 *
 * WHY THIS IS NOT OPTIONAL. §36.3 says either party may revoke and the domain function has
 * taken a `revokedByProfileId` since WS-GL Phase B, precisely so the revoker is recorded
 * rather than assumed to be the guardian. But the only mounted route was the guardian's, so
 * on a platform for 13-18 year olds the minor could not end an adult's access to their own
 * learning data. That is the gap this closes, and it is the one in the lifecycle with a
 * safeguarding argument rather than a completeness argument.
 *
 * Addressed by LINK ID, not by guardian id: §35 lets a student hold links to more than one
 * guardian, and the id is what makes "which link" unambiguous. It also matches the accept
 * route, so the student surface addresses a link the same way twice.
 *
 * The reason is bounded by `guardianLinkRevokeSchema` rather than truncated here, so the cap
 * is part of the contract. It is stored verbatim on the row and is never a log field: §12.1,
 * and a revocation reason from a minor is exactly the kind of free text that must not leak.
 */
router.delete(
  `/:studentId${STUDENT_LINK_PATHS.linkRevoke}`,
  resolveSubject,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const subject = requireSubject(req, res);
    if (!subject) return;

    if (subject.via !== "self") {
      return sendNotFound(res, requestId);
    }

    const params = linkIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        error: { message: "Invalid link id", details: params.error.flatten() },
        requestId,
      });
    }
    const { linkId } = params.data;

    const body = guardianLinkRevokeSchema.safeParse(req.body ?? {});
    if (!body.success) {
      return res.status(400).json({
        error: { message: "Invalid reason", details: body.error.flatten() },
        requestId,
      });
    }

    let existing;
    try {
      existing = await getGuardianLinkById(linkId);
    } catch (readError: unknown) {
      logger.error("STUDENT_RESOURCES", "link_revoke", "Failed to read link", {
        requestId,
        reason: readError instanceof Error ? readError.message : "unknown",
      });
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
    }

    if (!existing || existing.student_profile_id !== subject.studentId) {
      return sendNotFound(res, requestId);
    }

    let revoked;
    try {
      revoked = await revokeGuardianLink(
        existing.guardian_profile_id,
        subject.studentId,
        subject.studentId,
        body.data.reason,
      );
    } catch (revokeError: unknown) {
      const code =
        typeof revokeError === "object" &&
        revokeError !== null &&
        "code" in revokeError &&
        typeof (revokeError as { code: unknown }).code === "string"
          ? (revokeError as { code: string }).code
          : null;

      // The caller is a party, so a non-active link is a state conflict, not an authz failure.
      if (code === GUARDIAN_LINK_ERROR.NOT_ACTIVE) {
        return res.status(409).json({
          error: { message: "This link is not active", code },
          requestId,
        });
      }

      logger.error(
        "STUDENT_RESOURCES",
        "link_revoke",
        "Failed to revoke link",
        {
          requestId,
          reason:
            revokeError instanceof Error ? revokeError.message : "unknown",
        },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
    }

    // §36.3 / contract §6.1 (2026-09-15): the RPC committed the revocation AND its
    // guardian_unlinked event + messages (addressed to the GUARDIAN — the party who did not
    // revoke, derived once inside the function as v_target). Deliver that event's email now,
    // awaited; the dispatcher never throws and the daily sweep retries anything left queued.
    await dispatchQueuedMessages({
      eventId: notificationEventId("guardian_unlinked", revoked.id),
    });

    logger.info("STUDENT_RESOURCES", "link_revoke", "Student revoked link", {
      studentId: subject.studentId,
      requestId,
    });

    return res.json({
      data: { link_id: revoked.id, status: revoked.status },
      requestId,
    });
  },
);

/**
 * DELETE /api/students/:studentId/program — end the student's place in their program.
 *
 * @spec [SCL-293; Doc-01_V8 §35, §36.3; docs/plans/Program_View_Plan.md P2-5, P2-8; Karl,
 *        2026-12-30 ("staff can end a seat … never a parent. Record who")]
 *        | @implemented [2026-12-30]
 *
 * plain English: the student leaves, or their program's staff end the place. Expected outcome:
 * staff access and the access the seat gave both stop at once; the account and the work stay;
 * the student and linked parents are told. A linked parent, other staff and a stranger all get
 * the same 404, and so does a second attempt. `leave_program_seat` is the one place that decides
 * who may end the seat (hence no role test here), and it records who did.
 */
router.delete(
  `/:studentId${STUDENT_LINK_PATHS.program}`,
  resolveSubject,
  requireGuardianLinkForUnder13,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const subject = requireSubject(req, res);
    if (!subject || !req.user) return;

    let ended: boolean;
    try {
      ended = await endProgramSeat({
        studentId: subject.studentId,
        actorId: req.user.id,
        ...(requestId ? { requestId } : {}),
      });
    } catch (endError: unknown) {
      logger.error(
        "STUDENT_RESOURCES",
        "program_end",
        "Failed to end a program seat",
        {
          requestId,
          reason: endError instanceof Error ? endError.message : "unknown",
        },
      );
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
    }
    if (!ended) return sendNotFound(res, requestId);

    logger.info("STUDENT_RESOURCES", "program_end", "Program seat ended", {
      via: subject.via,
      requestId,
    });
    return res.json({ data: { status: "ended" }, requestId });
  },
);

export default router;

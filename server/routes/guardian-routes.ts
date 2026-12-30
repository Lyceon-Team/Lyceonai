import { Request, Response, Router } from "express";
import {
  requireRequestUser,
  requireSupabaseAuth,
} from "../middleware/supabase-auth";
// Q7 denials reuse the resolver's 404 body verbatim. A second "not found" shape would let a
// caller tell the two surfaces apart, which is the whole thing the shared body prevents.
import { sendNotFound } from "../middleware/subject-resolver";
import { requireGuardianRole } from "../middleware/guardian-role";
import { supabaseServer } from "../../apps/api/src/lib/supabase-server";
import { logger } from "../logger";
import { emitGuardianLinkedFromShare } from "../lib/analytics/parent-share-events";
import { EntitlementService } from "../services/entitlement-service";
import { getEntitlementForProfile } from "../lib/account";
import { resolveEntitlementDisplayFor } from "../lib/entitlement-display";
import { guardianLinkCodeEntryRateLimit } from "../middleware/guardian-link-rate-limit";
import {
  checkGuardianIsAdult,
  type GuardianAgeCheck,
} from "../lib/guardian-age";

/**
 * ONE code for every refusal a redemption can give: malformed, expired, already used, never
 * real, or the caller's own. Four distinct codes would let a caller binary-search the
 * keyspace; one tells them the only actionable thing, which is to ask for a current code.
 */
const GUARDIAN_LINK_CODE_REFUSED = "GUARDIAN_LINK_CODE_REFUSED";
import {
  createActiveGuardianLink,
  revokeGuardianLink,
  getAllGuardianStudentLinks,
  getAnyGuardianLinkForPair,
} from "../lib/account";
// The error contract comes from the contract module, NOT from `../lib/account`: a route
// that imports its error mapping from the module it also imports its functions from loses
// that mapping whenever the module is substituted, and reports 500 instead of the specified
// status. See packages/shared/src/guardian-link-schema.ts.
import { GUARDIAN_LINK_ERROR } from "../../packages/shared/src/guardian-link-schema";
import { redeemLinkCodeRequestSchema } from "../../packages/shared/src/student-link-code-schema";
import {
  peekLiveCodeOwner,
  redeemStudentLinkCode,
  restoreStudentLinkCode,
} from "../lib/student-link-code";
import { recordLegalAcceptances } from "../lib/legal-acceptance";
import { resolveLegalVersion } from "../lib/legal-registry.js";
import { GUARDIAN_LINK_LEGAL_DOC } from "../../shared/legal-consent.js";
import { getStudentLinkCodeTtlSeconds } from "../lib/auth-runtime-config";
import { dispatchQueuedMessages } from "../lib/notifications/dispatch";
import { notificationEventId } from "../lib/notifications/event-id";
import {
  readGuardianDigestPreference,
  writeGuardianDigestPreference,
} from "../lib/notifications/guardian-digest-preference";
import {
  GUARDIAN_DIGEST_PREFERENCE_PATH,
  guardianDigestPreferenceSchema,
} from "../../packages/shared/src/notifications-schema";

const router = Router();

const requireGuardianAccess = requireGuardianRole({
  message: "You do not have permission to access guardian resources",
});

/**
 * @spec [Guardian_Closure_Plan G1-04; audit G-AUD-07; Doc 01 V8 §14 Layer 3, §12.1]
 * | @implemented [2026-09-29]
 *
 * plain English: records that a guardian opened their dashboard. It writes to `audit_logs`,
 * in the same shape the link and revoke events already use (`guardian_link_audit`):
 * actor = the guardian, no single target, `changes` NULL (nothing changed), and a `context`
 * of IDs and counts only — never an email, a name, or anything about a student's work.
 *
 * WHY IT CHANGED. It wrote to `system_event_logs`, which no migration creates and production
 * does not have (owner check 2026-09-28), inside `catch { // Best effort only. }` — and the
 * supabase-js `{ error }` was never read, so the failure did not even reach the catch. Every
 * dashboard-view record since this route existed was lost without a trace.
 *
 * Trade-off: a failed write is logged at ERROR and the roster is still served. The roster is
 * the guardian's OWN list; each read of a child's data goes through `resolveSubject`, which
 * records the access and fails closed on an unrecorded one. Failing the roster too would
 * trade the guardian's ability to see their own links for a record the per-student reads
 * already keep. The other two event names this type once declared were never emitted by any
 * code path and are removed.
 */
async function recordDashboardView(args: {
  guardianId: string;
  linkedStudentCount: number;
  requestId?: string;
}): Promise<void> {
  const { error } = await supabaseServer.from("audit_logs").insert({
    actor_profile_id: args.guardianId,
    target_profile_id: null,
    action: "guardian_dashboard_viewed",
    changes: null,
    context: {
      request_id: args.requestId ?? null,
      linked_student_count: args.linkedStudentCount,
    },
  });
  if (error) {
    logger.error(
      "GUARDIAN",
      "dashboard_view_audit_failed",
      "audit_logs insert for guardian_dashboard_viewed failed",
      { error: error.message, code: error.code, requestId: args.requestId },
    );
  }
}

/**
 * @spec [lyceon-coding-standards.md §3.2 (unknown at boundaries), §13 (expected failures)]
 * | @implemented [2026-08-26]
 * plain English: read the `code` off a thrown value, or null if it has none. Expected
 * outcome: the route branches on the CONTRACT the data layer publishes, not on the identity
 * of a class. Trade-off: `instanceof GuardianLinkError` is tempting and is what this replaced,
 * but it silently stops matching whenever the throwing module is a different instance from the
 * importing one — which is true under a test module mock and true again under any bundler that
 * duplicates the module. A missed match there is a 500 where a 409 was specified, so the check
 * is made on the property instead. Edge case: a non-object throw (a string, undefined) yields
 * null and falls through to the 500 path, which is correct — it carries no contract.
 */
function errorCode(err: unknown): string | null {
  if (typeof err !== "object" || err === null) return null;
  const code = (err as { code?: unknown }).code;
  return typeof code === "string" ? code : null;
}

/**
 * @spec [Guardian_Closure_Plan G1-05; audit G-AUD-08; Coding Standards §13] | @implemented [2026-09-29]
 *
 * plain English: Express 4 does not catch a rejected async handler, so a throw inside one
 * leaves the request with NO response — the client hangs until it gives up. This wrapper is
 * the one place that turns any unanswered failure into a logged 500. Expected outcome: every
 * branch of the wrapped handler ends in a response. Edge case: if the handler already sent
 * a response before throwing, nothing more is written (a second write would itself throw).
 * The internal error message is logged, never sent.
 */
function answerEveryFailure(
  action: string,
  handler: (req: Request, res: Response) => Promise<unknown>,
): (req: Request, res: Response) => Promise<void> {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (err: unknown) {
      logger.error("GUARDIAN", action, "Unhandled failure; answering 500", {
        reason: err instanceof Error ? err.message : "unknown",
        code: errorCode(err),
        requestId: req.requestId,
      });
      if (!res.headersSent) {
        res
          .status(500)
          .json({ error: "Internal server error", requestId: req.requestId });
      }
    }
  };
}

router.get(
  "/students",
  requireSupabaseAuth,
  requireGuardianAccess,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    try {
      const guardianId = req.user!.id;

      // CANONICAL: Read from guardian_links, join profiles for display info
      const links = await getAllGuardianStudentLinks(guardianId);
      if (links.length === 0) {
        await recordDashboardView({
          guardianId,
          linkedStudentCount: 0,
          requestId,
        });
        return res.json({ students: [], requestId });
      }

      const studentIds = links.map((l) => l.student_profile_id);
      const { data: students, error } = await supabaseServer
        .from("profiles")
        .select("id, email, display_name, created_at")
        .in("id", studentIds)
        .eq("role", "student");

      if (error) {
        logger.error(
          "GUARDIAN",
          "list_students",
          "Failed to fetch linked students",
          { error, requestId },
        );
        return res
          .status(500)
          .json({ error: "Failed to fetch students", requestId });
      }

      /**
       * PER-STUDENT ENTITLEMENT, ONE EVALUATOR.
       *
       * @spec [Doc-01_V8 §31.4] | @implemented [2026-09-02]
       *
       * plain English: the guardian purchase card must know which of these
       * students still need paying for. That is a question ABOUT EACH STUDENT,
       * and it is answered by the same canonical gate everything else uses —
       * `EntitlementService.isEntitlementActiveForProfile`, which fails CLOSED
       * on an RPC error, so an unreadable entitlement reports "not entitled"
       * and the student is merely OFFERED for purchase. The server refuses a
       * genuinely-funded student at checkout with `STUDENT_ALREADY_FUNDED`, so
       * failing closed here costs a refused click, never a double charge.
       *
       * WHY NOT THE §31.3 FOLD. `resolveLinkedPairPremiumAccessForGuardian`
       * answers "does this guardian have access at all" and returns true as
       * soon as ANY one linked student is premium. It cannot say WHICH students
       * are covered, and asking it per student would be a different call with a
       * different meaning. The fold is untouched by this change.
       *
       * N is the guardian's linked-student count — single digits by
       * construction — so these run concurrently and add one round trip, not N.
       */
      const roster = students || [];
      /**
       * A BILLING PROBE MUST NOT TAKE THE ROSTER DOWN WITH IT. The linked-
       * student list is this dashboard's core data; the entitlement flag is an
       * enrichment on top of it. `isEntitlementActiveForProfile` already fails
       * closed on an RPC *error*, but anything thrown outside that path — a
       * transport that has no `rpc` at all, say — would otherwise reach the
       * route's catch and turn the whole list into a 500. Degrade per student,
       * loudly, and keep serving the list.
       *
       * Degrading to `false` is the safe direction: the student is OFFERED for
       * purchase, and the server re-decides at checkout, refusing an already-
       * funded student with `STUDENT_ALREADY_FUNDED`. The opposite default
       * would hide a student who genuinely needs paying for — the exact defect
       * this whole change exists to remove.
       */
      const entitled = await Promise.all(
        roster.map(async (student) => {
          try {
            /**
             * SEQUENTIAL ON PURPOSE, inside one student's probe.
             *
             * `Promise.all([a(), b()])` orphans a()'s promise when b() throws
             * SYNCHRONOUSLY — the array literal never finishes evaluating, so
             * `Promise.all` is never called and nothing is ever attached to
             * a(). The rejection then escapes this try/catch as an unhandled
             * rejection, which is precisely how this surfaced: a test whose
             * module mock omits one of these two exports makes the missing one
             * a synchronous `TypeError`.
             *
             * The concurrency that matters is across STUDENTS (the `map` below
             * is still a `Promise.all`), so this costs one extra round trip per
             * student on a list that is single digits by construction.
             */
            const standingGood =
              await EntitlementService.isEntitlementActiveForProfile(
                student.id,
              );
            const entitlement = await getEntitlementForProfile(student.id);
            /**
             * ONE INTERPRETER OF (standing-good, tier, status), server side.
             *
             * @spec [owner ruling 2026-09-03] | @implemented [2026-09-03]
             *
             * `entitlement_lapsed` separates "nobody has ever paid for this
             * student" from "a subscription for this student lapsed", which is
             * the difference between offering checkout and offering the portal.
             * The client is handed the derived booleans, never the status enum,
             * so there is no second reading of the vocabulary in the browser.
             */
            return await resolveEntitlementDisplayFor(student.id, {
              standingGood,
              tier: entitlement?.tier ?? "free",
              status: entitlement?.status ?? "missing",
            });
          } catch (err) {
            logger.warn(
              "GUARDIAN",
              "list_students",
              "Entitlement probe failed; treating student as unfunded",
              { requestId, err },
            );
            // Unfunded AND not lapsed: the safe direction is to offer a
            // purchase, which the server re-decides, rather than to send them
            // to a portal that may hold nothing for this student.
            return {
              effectiveAccess: false,
              needsPaymentUpdate: false,
              lapsed: false,
              providedByProgram: false,
            };
          }
        }),
      );

      await recordDashboardView({
        guardianId,
        linkedStudentCount: roster.length,
        requestId,
      });
      res.json({
        students: roster.map((student, i) => ({
          ...student,
          has_active_entitlement: entitled[i]?.effectiveAccess === true,
          entitlement_lapsed: entitled[i]?.lapsed === true,
        })),
        requestId,
      });
    } catch (err) {
      logger.error("GUARDIAN", "list_students", "Error", { err, requestId });
      res.status(500).json({ error: "Internal server error", requestId });
    }
  },
);

/**
 * POST /api/guardian/link/redeem — a guardian enters a student's code.
 *
 * @spec [SCL-080 — the code replaces §36.1's two email-addressed initiation paths and its
 *        acceptance step; Doc 01 V8 §35 Guardian-student linkage; §36.2 abuse controls]
 *       | @implemented [2026-09-01]
 *
 * plain English: the guardian types six characters and the link is live. Expected outcome:
 * one `active` row, one audit record, one outbox notification to the student, and the code
 * spent so it cannot be used again.
 *
 * REACHABLE WITHOUT AN ENTITLEMENT, deliberately. A guardian has no entitlement of their own
 * (§31.1) and derives access from a linked student (§31.3) — so requiring one here would
 * demand the very thing linking is a precondition for. `requireGuardianAccess` gates the
 * ROLE; nothing gates payment.
 *
 * ONE RESPONSE FOR USED, EXPIRED AND NEVER-REAL (edge case 1). `redeemStudentLinkCode`
 * cannot distinguish them by construction — its conditional UPDATE matches nothing in all
 * three cases — and the handler must not reintroduce the distinction. Telling a caller that
 * a code "has already been used" confirms it was real, which is an oracle for guessing.
 *
 * THE RACE IS THE DATABASE'S (edge case 4). Two guardians submitting the same code both
 * reach one conditional UPDATE against one row; the first spends it, the second matches
 * nothing and gets the standard refusal.
 *
 * A STUDENT CANNOT REACH THIS ROUTE (edge case 3): `requireGuardianAccess` answers first, so
 * `guardian_not_self` is never the thing that refuses. The explicit identity check below is
 * defence in depth for an account holding both roles, and it runs BEFORE the write.
 */
router.post(
  "/link/redeem",
  requireSupabaseAuth,
  requireGuardianAccess,
  guardianLinkCodeEntryRateLimit,
  answerEveryFailure("link_redeem", async (req: Request, res: Response) => {
    const requestId = req.requestId;
    const guardianId = req.user!.id;

    const parsed = redeemLinkCodeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      // A malformed code is not distinguishable from a wrong one, for the same reason a used
      // one is not: both answers would tell the caller something about the keyspace.
      return res.status(400).json({
        error: {
          message:
            "That code is not valid. Ask your student for a current one.",
          code: GUARDIAN_LINK_CODE_REFUSED,
        },
        requestId,
      });
    }

    // G1-02 (R10): a guardian must be an adult with a date of birth on file BEFORE the code
    // is spent, so a refusal here leaves the student's code redeemable and writes no link.
    // An existing guardian with no date of birth is told to add it; nothing about their
    // existing links changes.
    // The one reader of "is this guardian an adult with a date of birth on file", shared with
    // the invite routes (server/lib/guardian-age.ts).
    let ageCheck: GuardianAgeCheck;
    try {
      ageCheck = await checkGuardianIsAdult(guardianId);
    } catch (ageErr: unknown) {
      logger.error("GUARDIAN", "link_redeem", "Guardian profile read failed", {
        error: ageErr instanceof Error ? ageErr.message : "unknown",
        requestId,
      });
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
    }
    if (!ageCheck.ok) {
      const ageRefusal = ageCheck.refusal;
      logger.warn(
        "GUARDIAN",
        "link_redeem",
        "Guardian age rule refused redeem",
        {
          code: ageRefusal.code,
          requestId,
        },
      );
      return res.status(403).json({
        error: { code: ageRefusal.code, message: ageRefusal.message },
        requestId,
      });
    }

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

    // G1-06: a redeem that cannot produce a link must not cost the student their code. Find
    // who holds it WITHOUT spending, and refuse "already linked" before the rotation. The
    // peek answers exactly the three ways the spend does, so it is not a new oracle.
    const owner = await peekLiveCodeOwner(parsed.data.code, ttlSeconds);
    if (owner.ok && owner.studentProfileId !== guardianId) {
      const { data: existingLink, error: existingLinkError } =
        await supabaseServer
          .from("guardian_links")
          .select("id")
          .eq("guardian_profile_id", guardianId)
          .eq("student_profile_id", owner.studentProfileId)
          .eq("status", "active")
          .limit(1);
      if (existingLinkError) {
        logger.error(
          "GUARDIAN",
          "link_redeem",
          "Active-link pre-check failed",
          {
            error: existingLinkError.message,
            requestId,
          },
        );
        return res.status(503).json({
          error: { message: "Could not redeem that code. Please try again." },
          requestId,
        });
      }
      if ((existingLink ?? []).length > 0) {
        return res.status(409).json({
          error: {
            message: "You are already linked to that student.",
            code: GUARDIAN_LINK_ERROR.ALREADY_EXISTS,
          },
          requestId,
        });
      }
    }

    const outcome = await redeemStudentLinkCode(parsed.data.code, ttlSeconds);

    if (!outcome.ok && outcome.reason === "unavailable") {
      return res.status(503).json({
        error: { message: "Could not redeem that code. Please try again." },
        requestId,
      });
    }

    if (!outcome.ok) {
      return res.status(400).json({
        error: {
          message:
            "That code is not valid. Ask your student for a current one.",
          code: GUARDIAN_LINK_CODE_REFUSED,
        },
        requestId,
      });
    }

    const studentProfileId = outcome.studentProfileId;

    // Edge case 3, before any write. The code has already been spent at this point — which
    // is harmless, it was this account's own code rotating — but no link is created.
    if (studentProfileId === guardianId) {
      return res.status(400).json({
        error: {
          message: "That is your own code. Ask your guardian for theirs.",
          code: GUARDIAN_LINK_CODE_REFUSED,
        },
        requestId,
      });
    }

    // THE ACCEPTANCE IS STILL WRITTEN FIRST, BUT IT NO LONGER REFUSES THE LINK.
    // Owner ruling 2026-09-16: never refuse the user over a consent we failed to
    // record. This returned 503 CONSENT_NOT_RECORDED and created no link, so a
    // version lookup failure cost a guardian their connection — the same defect
    // that took /api/profile down, one route over.
    //
    // Order still matters and this order is still the safe one: attempting the
    // consent first means the ordinary case records it before any link exists.
    // What changed is the failure branch. A guardian who redeems a valid code
    // gets their link; an unrecorded acceptance is logged at ERROR and collected
    // by the prompt, which is the mechanism that exists for exactly this.
    //
    // NOTHING PARTIAL IS WRITTEN. If the version cannot be resolved we record no
    // row at all rather than one stamped with a guess.
    //
    // `actor_type: 'parent'` — the value the column has always allowed for this
    // actor. The document is Parent / Guardian Terms; one value, one meaning.
    try {
      const parentTerms = resolveLegalVersion(GUARDIAN_LINK_LEGAL_DOC.slug);
      await recordLegalAcceptances(supabaseServer, {
        userId: guardianId,
        consentSource: "guardian_link_redeem",
        userAgent: req.get("user-agent") ?? null,
        ipAddress: req.ip ?? null,
        acceptances: [
          {
            docKey: GUARDIAN_LINK_LEGAL_DOC.docKey,
            docSlug: parentTerms.slug,
            docVersion: parentTerms.version,
            contentHash: parentTerms.contentHash,
            actorType: "parent",
            minor: false,
          },
        ],
      });
    } catch (consentErr: unknown) {
      logger.error(
        "GUARDIAN",
        "link_redeem",
        "Parent / Guardian Terms consent could not be recorded; the link proceeds and the prompt will ask again",
        {
          error: consentErr instanceof Error ? consentErr.message : "unknown",
          requestId,
        },
      );
    }

    try {
      const link = await createActiveGuardianLink(
        guardianId,
        studentProfileId,
        requestId,
      );

      // Doc 01 §36.1 step 6 / contract §6.1. The RPC committed the link AND its notification
      // event + messages in one transaction; deliver this event's email now — awaited, not
      // fire-and-forget (Vercel may freeze the function after the response). The dispatcher
      // never throws: a failed send stays queued with its error and the daily sweep retries.
      await dispatchQueuedMessages({
        eventId: notificationEventId("guardian_linked", link.id),
      });

      // Owner brief 2026-11-30 ("Show my parent"): attribution only, after the link exists.
      // `from` decides nothing about the link; it only selects this event. Never throws.
      if (parsed.data.from === "student_share") {
        await emitGuardianLinkedFromShare(guardianId, requestId);
      }

      return res.status(201).json({
        data: { link_id: link.id, student_profile_id: studentProfileId },
        requestId,
      });
    } catch (err: unknown) {
      // G1-06: no link was written, so the spend is undone — the code goes back exactly as it
      // was, unless the student has regenerated since (their newer code wins).
      if (owner.ok && owner.studentProfileId === studentProfileId) {
        const restored = await restoreStudentLinkCode({
          studentProfileId,
          enteredCode: parsed.data.code,
          issuedAt: owner.issuedAt,
          replacement: outcome.replacement,
        });
        logger.warn(
          "GUARDIAN",
          "link_redeem",
          "Link write failed after the spend",
          {
            code: errorCode(err),
            codeRestored: restored,
            requestId,
          },
        );
      }

      // LY004 — the pair is already linked. The guardian is a party to that link, so telling
      // them it exists discloses nothing they do not already know (edge case 2).
      // G1-05: matched on the CONTRACT (`code`), never on the class — `instanceof` is false
      // whenever the thrower's copy of GuardianLinkError is not this module's, and a missed
      // match here used to be a hang, not even a 500. See `errorCode` above.
      if (errorCode(err) === GUARDIAN_LINK_ERROR.ALREADY_EXISTS) {
        return res.status(409).json({
          error: {
            message: "You are already linked to that student.",
            code: GUARDIAN_LINK_ERROR.ALREADY_EXISTS,
          },
          requestId,
        });
      }
      // Answered here rather than rethrown: under Express 4 a rethrow from an async handler
      // is a request with no response (G1-05 fixes the handler as a whole).
      logger.error("GUARDIAN", "link_redeem", "Link write failed", {
        reason: err instanceof Error ? err.message : "unknown",
        requestId,
      });
      return res
        .status(500)
        .json({ error: "Internal server error", requestId });
      // Anything else is not a contract this handler knows; `answerEveryFailure` logs it and
      // answers 500.
      throw err;
    }
  }),
);

/**
 * DELETE /api/guardian/link/:studentId — §36.3 revocation, guardian side.
 *
 * @spec [Doc-01_V8, §36.3 Revocation] | @implemented [2026-08-26]
 *
 * plain English: the guardian removes a student. What it does: flips the active link to
 * `revoked` and records when, by whom, and (optionally) why. Expected outcome: revocation is
 * immediate — every guardian read gate requires `status='active'`, so visibility is gone on
 * the next request. Trade-off: §36.3 lets either party revoke and this is only the guardian's
 * half; the student's "Remove guardian" control belongs on the student profile surface and
 * `revokeGuardianLink` is written party-agnostically to serve it. Edge case: revoking a link
 * that is already inactive returns 409 rather than writing a second revocation.
 *
 * §36.4's "you are still paying for this student — keep or cancel?" prompt is NOT implemented
 * here: it is the billing surface, out of WS-GL's edit scope (Charter §0). §36.5's NOTIFY is
 * deferred with a reason (`WS-GL_Stage2_Closure_Plan.md` §4 — no listener exists, grounding
 * audit G-07). Both are reported, not silently dropped.
 */
router.delete(
  "/link/:studentId",
  requireSupabaseAuth,
  requireGuardianAccess,
  async (req: Request, res: Response) => {
    const requestId = req.requestId;
    try {
      const guardianId = req.user!.id;
      const { studentId } = req.params;

      // @spec [owner ruling 2026-08-27 Q7] | @implemented [2026-08-28]
      //
      // Was a flat 403 on "no ACTIVE link", which conflated two different callers: a guardian
      // whose link to this student was already revoked, and a guardian with no connection to
      // this student at all. The second learns from a 403 that the student exists; the first
      // learns nothing they did not already know. Q7 splits them on PARTY-HOOD.
      const existing = await getAnyGuardianLinkForPair(guardianId, studentId);

      if (!existing) {
        logger.warn(
          "GUARDIAN",
          "unlink_denied",
          "Guardian tried to unlink a student they are not a party to",
          { guardianId, studentId, requestId },
        );
        return sendNotFound(res, requestId);
      }

      if (existing.status !== "active") {
        // A party, so the real state is safe to name — and useful, because the most likely
        // cause is a link already revoked from the student's side or in another tab.
        logger.warn(
          "GUARDIAN",
          "unlink_conflict",
          "Guardian tried to unlink a link that is not active",
          { guardianId, studentId, requestId },
        );
        return res.status(409).json({
          error: {
            message: "This link is not active",
            code: GUARDIAN_LINK_ERROR.NOT_ACTIVE,
          },
          requestId,
        });
      }

      const reason =
        typeof req.body?.reason === "string" && req.body.reason.trim()
          ? req.body.reason.trim().slice(0, 200)
          : undefined;

      let revoked;
      try {
        revoked = await revokeGuardianLink(
          guardianId,
          studentId,
          guardianId,
          reason,
        );
      } catch (revokeError: unknown) {
        const code = errorCode(revokeError);

        if (code === GUARDIAN_LINK_ERROR.NOT_ACTIVE) {
          logger.warn(
            "GUARDIAN",
            "unlink_conflict",
            "Guardian link no longer active at revoke time",
            { guardianId, studentId, requestId },
          );
          return res.status(409).json({
            error: "Link is no longer active",
            code: GUARDIAN_LINK_ERROR.NOT_ACTIVE,
            requestId,
          });
        }

        logger.error("GUARDIAN", "unlink_student", "Failed to unlink student", {
          reason:
            revokeError instanceof Error ? revokeError.message : "unknown",
          requestId,
        });
        return res
          .status(500)
          .json({ error: "Failed to unlink student", requestId });
      }

      // §36.3 / contract §6.1 (2026-09-15): the RPC committed the revocation AND its
      // guardian_unlinked event + messages (addressed to the STUDENT — the party who did not
      // revoke, derived once inside the function as v_target). Deliver that event's email
      // now, awaited, exactly as the redeem route does for guardian_linked; the dispatcher
      // never throws and the daily sweep retries anything left queued.
      await dispatchQueuedMessages({
        eventId: notificationEventId("guardian_unlinked", revoked.id),
      });

      logger.info(
        "GUARDIAN",
        "unlink_student",
        "Student unlinked successfully",
        { guardianId, studentId, requestId },
      );

      // Return the updated student list from the canonical source.
      const links = await getAllGuardianStudentLinks(guardianId);
      const studentIds = links.map((l) => l.student_profile_id);
      let students: unknown[] = [];
      if (studentIds.length > 0) {
        const { data } = await supabaseServer
          .from("profiles")
          .select("id, email, display_name, created_at")
          .in("id", studentIds)
          .eq("role", "student");
        students = data || [];
      }

      res.json({ ok: true, students, requestId });
    } catch (err) {
      logger.error("GUARDIAN", "unlink_student", "Error", { err, requestId });
      res.status(500).json({ error: "Internal server error", requestId });
    }
  },
);
/**
 * GET / PUT /api/guardian/notification-preferences/daily-digest — the guardian's daily summary
 * email switch.
 *
 * @spec [owner brief "Guardian accountability loop" (Karl, 2026-10-13) "Delivery": "The guardian
 *        can turn the digest email off in their notification settings (default on). Students
 *        can't affect it."; contracts/notifications.contract.md C2A.2; Coding Standards §8.1]
 *        | @implemented [2026-10-13]
 *
 * plain English: auth → guardian role (`requireGuardianAccess`, so a student is 403 before any
 * read) → Zod parse → the one SQL writer → `{ data: { enabled } }`. No entitlement gate: the
 * switch is the guardian's own preference about their own inbox, not a read of a student. The
 * guardian is read from the session, never from the request. Logs carry the outcome and the
 * request id only.
 */
router.get(
  GUARDIAN_DIGEST_PREFERENCE_PATH,
  requireSupabaseAuth,
  requireGuardianAccess,
  answerEveryFailure("digest_preference_read", async (req, res) => {
    const user = requireRequestUser(req, res);
    if (!user) return;
    const data = await readGuardianDigestPreference(user.id);
    res.status(200).json({ data });
  }),
);

router.put(
  GUARDIAN_DIGEST_PREFERENCE_PATH,
  requireSupabaseAuth,
  requireGuardianAccess,
  answerEveryFailure("digest_preference_write", async (req, res) => {
    const user = requireRequestUser(req, res);
    if (!user) return;
    const parsed = guardianDigestPreferenceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          message: "Invalid input",
          code: "INVALID_REQUEST",
          details: parsed.error.flatten(),
        },
        requestId: req.requestId,
      });
      return;
    }
    const data = await writeGuardianDigestPreference(
      user.id,
      parsed.data.enabled,
    );
    logger.info(
      "GUARDIAN",
      "digest_preference_set",
      "Guardian daily summary email preference set",
      { enabled: data.enabled, requestId: req.requestId },
    );
    res.status(200).json({ data });
  }),
);

export default router;

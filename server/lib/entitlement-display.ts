/**
 * One resolver for "what does this profile's billing state mean on screen".
 *
 * @spec [Doc 01 V8 §20–§24 entitlements; §31.1–§31.3 guardian derivation;
 *        SCL-029 the platform predicate is the one definition of "entitled";
 *        Charter §7 one fact, one source] | @implemented [2026-09-03]
 *
 * plain English: turns the two facts a profile's entitlement row carries —
 * `status` and `tier` — into the three answers every billing surface asks.
 * Expected outcome: the guardian branch of `GET /api/billing/status` and the
 * self-pay branch produce the SAME verdict from the same inputs, because they
 * call this and nothing else.
 *
 * THE RULE, STATED ONCE (owner ruling 2026-09-03).
 * `entitlement_active(profile_id)` — `status IN ('active','trialing')`, or
 * `past_due` until its grace deadline (SCL-289, migration 20261211000000), or a live
 * program seat (SCL-292) — is the
 * STANDING-GOOD predicate: is
 * billing in good order? `entitlements.tier` is the PRODUCT: what was bought.
 * Both are needed and neither is redundant. A surface consults both THROUGH
 * THIS FUNCTION, never one branch through one and the other branch through the
 * other. That split is precisely the defect this closes: `billing-routes.ts`
 * applied `tier === "premium"` on the self-pay branch and applied no tier check
 * at all on the guardian branch, so one route's two arms could disagree about
 * one student.
 *
 * NOT A GATE. Access is decided server-side by the SQL predicate on every
 * request. This is presentation: which control a surface offers, and what it
 * says. Nothing here authorises anything.
 *
 * trade-offs: takes plain values rather than reading the row itself, so it is
 * pure, synchronous, and testable without a database — and so the caller that
 * already holds the row does not pay for a second read.
 *
 * edge cases: `"missing"` (no entitlement row at all) is a first-class input,
 * not an absent one; it is the state of every profile that has never bought
 * anything, and it must resolve to "offer a purchase", never to "reactivate".
 */
import type { EntitlementStatus, EntitlementTier } from "./account";
import { EntitlementService } from "../services/entitlement-service";

/**
 * Statuses that mean a payment needs the customer's attention.
 *
 * `past_due` is IN the standing-good set until its grace deadline (SCL-289) —
 * SCL-029 rules a student mid-retry entitled, "a student whose card is mid-retry does not lose their tutor" — so
 * it is simultaneously entitled and worth mentioning. That combination is the
 * whole reason this returns three independent booleans rather than one enum:
 * the guardian lockout existed because one surface treated "worth mentioning"
 * as "not entitled".
 */
const PAYMENT_ATTENTION_STATUSES: ReadonlySet<string> = new Set([
  "past_due",
  "unpaid",
]);

/**
 * Statuses that mean a subscription EXISTED and no longer grants access.
 *
 * The distinction that matters commercially: someone in this set can very often
 * reactivate in the Customer Portal for less than a fresh subscription costs,
 * and `evaluateSubjectPurchaseEligibility` will happily let us sell them a
 * SECOND one — none of these is in the platform predicate. Offering checkout
 * here is the wrong outcome; offering the portal is the right one.
 *
 * `incomplete` is deliberately absent: it means a first payment was never
 * completed, so there is nothing to reactivate and checkout is correct.
 */
const LAPSED_STATUSES: ReadonlySet<string> = new Set([
  "canceled",
  "unpaid",
  "incomplete_expired",
]);

/**
 * Statuses of a plan someone is still paying for, a payment problem included (Karl, 2026-12-27,
 * Q6): its billing screen stays, because that screen has the button that fixes or cancels it.
 */
const RUNNING_PLAN_STATUSES: ReadonlySet<string> = new Set([
  "active",
  "trialing",
  ...PAYMENT_ATTENTION_STATUSES,
]);

export type EntitlementDisplay = {
  /** Does this profile have the paid product right now? */
  readonly effectiveAccess: boolean;
  /** Is there a payment problem worth telling them about? */
  readonly needsPaymentUpdate: boolean;
  /** Did a subscription exist and stop granting access? */
  readonly lapsed: boolean;
  /** Is a program seat (SCL-292) the only plan this profile has? */
  readonly providedByProgram: boolean;
};

export type EntitlementDisplayInput = {
  /**
   * The SQL predicate's verdict for this profile — `entitlement_active()` via
   * `EntitlementService`, NEVER re-derived here from `status`.
   *
   * @spec [SP25-001 — one evaluator; the divergent TS predicate was deleted]
   *
   * This parameter exists so that adding a product check did not smuggle a
   * second standing-good predicate back in. `status` below is presentation
   * metadata: it says WHICH kind of not-good, never WHETHER.
   */
  readonly standingGood: boolean;
  readonly tier: EntitlementTier | "free" | null;
  readonly status: EntitlementStatus | "missing" | null;
  /** `program_seat_active()`'s verdict. Read by `resolveEntitlementDisplayFor`. */
  readonly programSeat?: boolean;
};

/**
 * The one derivation. Both branches of `/api/billing/status` call this.
 *
 * `effectiveAccess` requires BOTH facts: the predicate said billing is in good
 * standing, AND the row names the premium product or the student holds a live
 * program seat, which no row records (SCL-292). A row that is `active` on
 * the `free` tier is billing-healthy and grants nothing, which is exactly why
 * the predicate alone cannot answer this question — and why the guardian branch,
 * which consulted only the predicate, could disagree with the self-pay branch,
 * which consulted only a TS mirror of it plus tier.
 */
export function resolveEntitlementDisplay(
  input: EntitlementDisplayInput,
): EntitlementDisplay {
  const status = input.status ?? "missing";
  const tier = input.tier ?? "free";
  const programSeat = input.programSeat === true;
  const effectiveAccess =
    input.standingGood && (tier === "premium" || programSeat);

  return {
    effectiveAccess,
    needsPaymentUpdate: PAYMENT_ATTENTION_STATUSES.has(status),
    lapsed: LAPSED_STATUSES.has(status) && !effectiveAccess,
    providedByProgram: programSeat && !RUNNING_PLAN_STATUSES.has(status),
  };
}

/**
 * @spec [Doc 01 V8 §20, §31.2; SCL-292; Program_View_Plan.md P1-5, Q6] | @implemented [2026-12-27]
 *
 * plain English: the same derivation for one student, with their program seat included. A seat is
 * access that no entitlement row records, so a student whose only plan is a seat has no row, or an
 * old ended one. Expected outcome: they read as having the paid plan, provided by the program.
 *
 * trade-offs: the seat costs one more read, so it is asked for only when the row does not already
 * answer: there is access, and no paid plan of their own in standing. A free-tier row always asks
 * (`unpaid`, or `active` while a dispute pauses collection): such a plan is still running, so its
 * billing screen stays, and the seat is what gives the access. Edge case: an unreadable seat
 * throws, so a caller answers "unavailable" and never "no plan".
 */
export async function resolveEntitlementDisplayFor(
  profileId: string | null,
  input: EntitlementDisplayInput,
): Promise<EntitlementDisplay> {
  const status = input.status ?? "missing";
  const rowAnswers =
    input.tier === "premium" &&
    RUNNING_PLAN_STATUSES.has(status) &&
    !LAPSED_STATUSES.has(status);
  if (!profileId || !input.standingGood || rowAnswers) {
    return resolveEntitlementDisplay(input);
  }
  return resolveEntitlementDisplay({
    ...input,
    programSeat: await EntitlementService.readProgramSeatActive(profileId),
  });
}

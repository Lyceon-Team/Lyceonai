/**
 * Settings → Billing: four states from `managedBy` and the plan.
 *
 * @spec [DESIGN.md §4 Settings "Billing" (self: Manage billing, which opens Stripe; guardian:
 *        "Managed by your guardian", no button; free: See plans); prototype Settings.dc.html;
 *        student-UI register UI-S7 / F-40 (`managedBy` on GET /api/billing/status), UI-44 and
 *        OQ-39 (e) (the upgrade modal's "See plans" lands here); evidence/wiring-table.md §11;
 *        Doc 01 V8 §31.4 (Stripe supplies the cancellation surface)] | @implemented [2026-10-03]
 *
 * plain English: one read of the billing status through the shared parsed hook. Which state
 * shows is a pure function of the server's own answer (`billingView`):
 *   - guardian: `managedBy === "guardian"` (a plan with a subscription, and the student is not a
 *     Stripe customer): "Managed by your guardian", and no button, because the portal would
 *     answer 409 NO_STRIPE_CUSTOMER (F-40).
 *   - program: `managedBy === "program"` (a program seat is the student's only plan, SCL-292):
 *     "Your program provides your plan.", and no button, because there is nothing to pay or cancel.
 *   - self: the server says the plan is in good standing or needs a payment update: the status
 *     label and Manage billing, which opens the student's own Stripe portal through the one
 *     portal hook (`POST /api/billing/portal`).
 *   - free: anything else (never paid, or ended): the free plan's lines and See plans, which
 *     goes to the plans page through the one role-aware resolver. The two lines are the approved
 *     Help FAQ wording from `@/lib/plan-copy`, the same sentences `/help` and `/upgrade` show
 *     (owner ruling 2026-10-05, OQ-61 (e)), so the three surfaces cannot drift apart. The free
 *     sentence's daily number is the server's (`useFreeDailyLimit`, read only in this state;
 *     OQ-68 (d), Karl, 2026-10-08, UI-64), with no number until that read answers.
 * The server decides access everywhere; this only chooses words and a button.
 *
 * edge cases: a guardian-managed plan reads "guardian" whatever its standing (the guardian
 * renews it); the known edge annotated at `deriveBillingManagedBy` (an old self-paid customer
 * now covered by a guardian reads `self`) opens that student's own portal, a reachable page.
 */
import { useId } from "react";
import { useLocation } from "wouter";
import type { BillingStatus } from "@lyceon/shared/billing-schema";
import { Notice } from "@/components/student-ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBillingPortal } from "@/hooks/useBillingPortal";
import { CancelSubscriptionDialog } from "@/components/billing/CancelSubscriptionDialog";
import { useCancelState } from "@/hooks/useCancelSubscription";
import {
  billingStatusLabel,
  useBillingStatusQuery,
} from "@/hooks/useBillingStatusQuery";
import { toUserFacingMessage } from "@/lib/api-error";
import { resolveCtaDestination } from "@/lib/billing-cta";
import { useFreeDailyLimit } from "@/hooks/usePracticeQuota";
import { PLAN_PAID_ADDS, planFreeIncludes } from "@/lib/plan-copy";
import {
  BoxHeading,
  FIELD_HELP,
  SectionHeading,
  SheetBox,
} from "./settings-ui";

type BillingView = "self" | "guardian" | "program" | "free";

/** Pure: which of the four Billing states the server's answer means. */
function billingView(
  status: Pick<
    BillingStatus,
    "managedBy" | "effectiveAccess" | "needsPaymentUpdate"
  >,
): BillingView {
  if (status.managedBy === "guardian") return "guardian";
  if (status.managedBy === "program") return "program";
  if (status.effectiveAccess || status.needsPaymentUpdate) return "self";
  return "free";
}

export function BillingSection(): JSX.Element {
  const headingId = useId();
  const status = useBillingStatusQuery();
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-6"
      data-testid="settings-billing"
    >
      <SectionHeading id={headingId}>Billing</SectionHeading>
      {status.isLoading ? (
        <Skeleton variant="lyc" className="h-40 w-full" />
      ) : status.isError || !status.data ? (
        <Notice
          tone="warning"
          title={toUserFacingMessage(status.error).title}
          message={toUserFacingMessage(status.error).message}
          actionLabel="Try again"
          onAction={() => void status.refetch()}
          data-testid="settings-billing-error"
        />
      ) : (
        <BillingState status={status.data} />
      )}
    </section>
  );
}

function BillingState({ status }: { status: BillingStatus }): JSX.Element {
  const portal = useBillingPortal();
  const [, navigate] = useLocation();
  const view = billingView(status);

  if (view === "guardian") {
    return (
      <SheetBox data-testid="settings-billing-guardian">
        <BoxHeading>Lyceon plan</BoxHeading>
        <p className="m-0 text-[17px] leading-relaxed text-lyc-ink">
          Managed by your guardian. They handle payment and renewal from their
          own account.
        </p>
      </SheetBox>
    );
  }

  if (view === "program") {
    return (
      <SheetBox data-testid="settings-billing-program">
        <BoxHeading>Lyceon plan</BoxHeading>
        <p className="m-0 text-[17px] leading-relaxed text-lyc-ink">
          Your program provides your plan.
        </p>
      </SheetBox>
    );
  }

  if (view === "self") {
    return (
      <SheetBox data-testid="settings-billing-self">
        <BoxHeading>Lyceon plan</BoxHeading>
        <p
          className="m-0 text-[17px] text-lyc-ink"
          data-testid="settings-billing-status"
        >
          {billingStatusLabel(status)}
        </p>
        <Button
          type="button"
          variant="lyc-outline"
          className="self-start"
          onClick={() => portal.open()}
          disabled={portal.isPending}
          data-testid="button-manage-billing"
        >
          Manage billing
        </Button>
        <p className={FIELD_HELP}>
          Opens Stripe, where you can update your card or see invoices.
        </p>
        <CancelOwnSubscription />
      </SheetBox>
    );
  }

  return (
    <FreePlanBox
      onSeePlans={() => navigate(resolveCtaDestination({ isGuardian: false }))}
    />
  );
}

/** The free state: the plan copy, with the server's daily number (OQ-68 (d)). */
function FreePlanBox({ onSeePlans }: { onSeePlans: () => void }): JSX.Element {
  const freeDailyLimit = useFreeDailyLimit();
  return (
    <SheetBox data-testid="settings-billing-free">
      <BoxHeading>Free plan</BoxHeading>
      <p className="m-0 text-[17px] leading-relaxed text-lyc-ink">
        {planFreeIncludes(freeDailyLimit)}
      </p>
      <p className="m-0 text-[17px] leading-relaxed text-lyc-muted">
        {PLAN_PAID_ADDS}
      </p>
      <Button
        type="button"
        variant="lyc-primary"
        size="lyc-lg"
        className="self-start"
        onClick={onSeePlans}
        data-testid="button-see-plans"
      >
        See plans
      </Button>
    </SheetBox>
  );
}

/**
 * The student's own cancel control.
 *
 * @spec [SCL-271; SCL-272 clause 2 (payer-only, decided by the server);
 *        owner ruling Karl 2026-11-03 clause 4] | @implemented [2026-11-03]
 *
 * plain English: renders a Cancel control for each subscription this student is
 * the PAYER of. Expected outcome: a student whose guardian pays sees nothing
 * here, because the server answers them with an empty list — the "guardian"
 * branch above already tells them who manages it.
 *
 * NOTHING IS GATED ON ROLE IN THIS FILE. The absence of a button is the
 * server's answer, not a client rule. The copy above ("Opens Stripe, where you
 * can update your card or see invoices") lost the words "or cancel" in the same
 * change, because cancelling is no longer what the portal is for (SCL-272).
 *
 * edge cases: the query is allowed to fail quietly — a billing section that
 * renders its plan and its Manage button is still useful without the cancel
 * control, and a loud error here would be the second error on one card. A
 * subscription whose status the server could not name is absent from the list
 * and so renders nothing, rather than a control with no stated outcome.
 */
function CancelOwnSubscription(): JSX.Element | null {
  const cancelState = useCancelState();
  const rows = cancelState.data?.subscriptions ?? [];

  if (cancelState.isLoading) {
    return (
      <Skeleton className="h-9 w-44" data-testid="settings-cancel-loading" />
    );
  }
  if (rows.length === 0) return null;

  return (
    <div className="space-y-3 pt-2" data-testid="settings-cancel">
      {rows.map((subscription, index) => (
        <CancelSubscriptionDialog
          key={subscription.subscriptionId}
          subscription={subscription}
          testIdSuffix={index === 0 ? "" : `-${index}`}
          /* Inside the `.lyc` root, so the control takes the student variants
             and sits beside "Manage billing" as one of a pair. */
          surface="lyc"
        />
      ))}
    </div>
  );
}

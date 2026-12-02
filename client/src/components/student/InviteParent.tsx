/**
 * "Invite a parent": the student shares a link to /parent that carries their current code.
 *
 * @spec [owner brief "Build: 'Show my parent' share link (student → parent)" (Karl, 2026-11-30)
 *       §1, §3, §5; SCL-080 (sharing the student's own code is the consent, so what a guardian
 *       gets is stated where the sharing happens); student-UI register OQ-38 (the visibility
 *       sentence, owner ruling 2026-10-02); DESIGN.md §5 (no filled button here: these sit beside
 *       the page's own primary action; every data area has loading and error states)]
 *       | @implemented [2026-11-30]
 *
 * plain English: three ways to send the same fixed message and link, all from the student's own
 * device: the phone's share sheet (shown only where the browser has one), copying the link, or
 * opening their own mail app. Lyceon sends nothing. Each completed share is recorded as
 * `invite_parent_shared` with the method only.
 *
 * Edge cases: a cancelled share sheet records nothing. A clipboard the browser refuses shows the
 * link to copy by hand rather than claiming it was copied. The message is built by
 * `parentShareMessage`, which takes the link and nothing else, so no name, score or study data
 * can ride along.
 */
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { csrfFetch } from "@/lib/csrf";
import { useStudentLinkCode } from "@/hooks/useStudentLinkCode";
import { useStudentGuardianLinks } from "@/hooks/useStudentGuardianLinks";
import { GUARDIAN_VISIBILITY_SENTENCE } from "@/lib/guardian-visibility-copy";
import {
  parentShareMailto,
  parentShareMessage,
  parentShareUrl,
  type ParentShareMethod,
} from "@lyceon/shared/parent-share";
// Module-specific import, NOT the `@lyceon/shared` barrel (see StudentLinkCodePanel).
import { studentLinkCodeSharedUrl } from "../../../../packages/shared/src/student-resources";

export const INVITE_PARENT_TITLE = "Invite a parent";
export const INVITE_PARENT_INTRO =
  "Send a parent a link. When they sign up with it, they're linked to you.";
export const INVITE_PARENT_ONCE =
  "The link works once and stops when your code expires.";

function canShareNatively(): boolean {
  return (
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  );
}

async function recordShare(
  studentId: string,
  method: ParentShareMethod,
): Promise<void> {
  // 204 either way: the answer says nothing, and a failure costs only the count.
  await csrfFetch(studentLinkCodeSharedUrl(studentId), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ method }),
  });
}

/** The three share actions for a known code. Used in Settings and in the dashboard card. */
export function InviteParentActions({
  studentId,
  code,
}: {
  studentId: string;
  code: string;
}): JSX.Element {
  const [copied, setCopied] = useState<"yes" | "refused" | null>(null);
  const record = useMutation({
    mutationFn: (method: ParentShareMethod) => recordShare(studentId, method),
  });
  const link = parentShareUrl(window.location.origin, code);
  const message = parentShareMessage(link);

  const shareSheet = (): void => {
    navigator.share({ text: message }).then(
      () => record.mutate("share_sheet"),
      // Cancelled or refused: nothing was shared, so nothing is recorded.
      (cancelled: unknown) => void cancelled,
    );
  };

  const copy = (): void => {
    const clipboard = navigator.clipboard;
    if (clipboard === undefined) {
      setCopied("refused");
      return;
    }
    clipboard.writeText(link).then(
      () => {
        setCopied("yes");
        record.mutate("copy");
      },
      () => setCopied("refused"),
    );
  };

  return (
    <div className="flex flex-col gap-2" data-testid="invite-parent-actions">
      <div className="flex flex-wrap gap-3">
        {canShareNatively() && (
          <Button
            type="button"
            variant="lyc-outline"
            onClick={shareSheet}
            data-testid="invite-parent-share"
          >
            Share
          </Button>
        )}
        <Button
          type="button"
          variant="lyc-outline"
          onClick={copy}
          data-testid="invite-parent-copy"
        >
          {copied === "yes" ? "Link copied" : "Copy link"}
        </Button>
        <Button asChild variant="lyc-outline" data-testid="invite-parent-email">
          <a
            href={parentShareMailto(link)}
            className="no-underline"
            onClick={() => record.mutate("email")}
          >
            Email
          </a>
        </Button>
      </div>
      {copied === "refused" && (
        <p
          className="m-0 break-all text-lyc-body text-lyc-ink"
          role="status"
          data-testid="invite-parent-manual-link"
        >
          Copy this link: {link}
        </p>
      )}
    </div>
  );
}

/**
 * The dashboard card. Shown only while no guardian is linked, so a linked student's Home is
 * unchanged; Settings → Guardian always has the same actions.
 */
export function InviteParentCard({
  studentId,
}: {
  studentId: string;
}): JSX.Element | null {
  const links = useStudentGuardianLinks(studentId);
  const show = links.data !== undefined && links.data.links.length === 0;
  const codeQuery = useStudentLinkCode(studentId, show);

  if (!show) return null;
  return (
    <section
      aria-labelledby="invite-parent-title"
      className="mx-auto flex w-full max-w-[1120px] flex-col gap-3 rounded-lg border border-lyc-rule bg-lyc-sheet p-5 text-lyc-ink"
      data-testid="invite-parent-card"
    >
      <h2
        id="invite-parent-title"
        className="m-0 text-[17px] font-semibold text-lyc-ink"
      >
        {INVITE_PARENT_TITLE}
      </h2>
      <p className="m-0 text-lyc-body text-lyc-ink">{INVITE_PARENT_INTRO}</p>
      <p
        className="m-0 text-lyc-meta-lg text-lyc-muted"
        data-testid="invite-parent-consequence"
      >
        {GUARDIAN_VISIBILITY_SENTENCE} {INVITE_PARENT_ONCE}
      </p>
      {codeQuery.isLoading && (
        <p
          className="m-0 text-lyc-body text-lyc-muted"
          data-testid="invite-parent-loading"
        >
          Loading your link...
        </p>
      )}
      {codeQuery.isError && (
        <div className="flex flex-col items-start gap-2">
          <p
            className="m-0 text-lyc-body text-lyc-danger"
            role="alert"
            data-testid="invite-parent-error"
          >
            We couldn&rsquo;t load your link.
          </p>
          <Button
            type="button"
            variant="lyc-link"
            className="px-0"
            onClick={() => void codeQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      )}
      {codeQuery.data?.code && (
        <InviteParentActions studentId={studentId} code={codeQuery.data.code} />
      )}
    </section>
  );
}

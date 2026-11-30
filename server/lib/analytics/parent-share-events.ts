/**
 * The two "Show my parent" analytics events.
 *
 * @spec [owner brief "Build: 'Show my parent' share link (student → parent)" (Karl, 2026-11-30)
 *       §4; Doc 07A §9 (every event goes through `emitEvent`, which excludes under-13 and
 *       age-unknown accounts and accounts not yet onboarded); infra/event-schema-registry.yaml
 *       `invite_parent_shared`, `guardian_linked_from_share`] | @implemented [2026-11-30]
 *
 * plain English: analytics never decides or blocks anything. A refusal (under-13, analytics not
 * configured) or a failure is logged by reason and the request carries on; nothing here throws.
 * The payloads are the share method and nothing else, so the code, the link and the student
 * never reach analytics.
 */
import type { ParentShareMethod } from "../../../packages/shared/src/parent-share";
import { logger } from "../../logger";
import { emitEvent, type EmitResult } from "./emit-event";

async function settle(
  emission: () => Promise<EmitResult>,
  label: string,
  requestId: string | undefined,
): Promise<void> {
  try {
    await emission();
  } catch (error: unknown) {
    logger.warn("ANALYTICS", label, "Parent share event not sent", {
      reason: error instanceof Error ? error.name : "unknown",
      requestId,
    });
  }
}

/** The student shared their /parent link. `studentId` is the server-resolved subject. */
export function emitInviteParentShared(
  studentId: string,
  method: ParentShareMethod,
  requestId: string | undefined,
): Promise<void> {
  return settle(
    () => emitEvent(studentId, "invite_parent_shared", { method }),
    "invite_parent_shared",
    requestId,
  );
}

/** A guardian who came from a share link linked to a student. `guardianId` is the caller. */
export function emitGuardianLinkedFromShare(
  guardianId: string,
  requestId: string | undefined,
): Promise<void> {
  return settle(
    () => emitEvent(guardianId, "guardian_linked_from_share", {}),
    "guardian_linked_from_share",
    requestId,
  );
}

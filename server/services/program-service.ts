/**
 * Programs: the server's one data layer for joining, leaving and seat notices.
 *
 * @spec [SCL-293; Doc-01_V8 §35; docs/plans/Program_View_Plan.md Step 2;
 *        supabase/migrations/20261230000000_program_join.sql] | @implemented [2026-12-30]
 *
 * plain English: the rules live in SQL once; this file calls them and checks what comes back.
 * Expected outcome: a code answers with its program's name and nothing else about it, and a seat
 * is written only by `claim_program_seat`. Nothing here logs a code or a person.
 */
import { z } from "zod";
import type {
  JoinClaimOutcome,
  JoinLookupResponse,
} from "../../packages/shared/src/guardian-invite-schema";
import { supabaseServer } from "../../apps/api/src/lib/supabase-server";
import { dispatchQueuedMessages } from "../lib/notifications/dispatch";
import { notificationEventId } from "../lib/notifications/event-id";

function failure(op: string, error: { code?: string }): Error {
  return new Error(`program ${op} failed (${error.code ?? "unknown"})`);
}

/** What /join may say about a program's code before anyone signs in. */
export async function lookupProgram(
  code: string,
): Promise<JoinLookupResponse["data"]> {
  const { data, error } = await supabaseServer
    .from("programs")
    .select("name, starts_at, ends_at")
    .eq("code", code)
    .maybeSingle();
  if (error) throw failure("lookup", error);
  if (!data) return { state: "program_not_found" };
  const program = z
    .object({
      name: z.string(),
      starts_at: z.coerce.date(),
      ends_at: z.coerce.date(),
    })
    .parse(data);
  const now = new Date();
  if (program.ends_at <= now) return { state: "ended" };
  if (program.starts_at > now) return { state: "not_started" };
  return { state: "program", programName: program.name };
}

const claimResultSchema = z.discriminatedUnion("outcome", [
  z.object({
    outcome: z.literal("claimed"),
    seat_id: z.string().uuid(),
    created: z.boolean(),
  }),
  z.object({
    outcome: z.enum([
      "not_found",
      "not_started",
      "ended",
      "under_13",
      "birth_date_missing",
      "other_program",
      "full",
    ]),
  }),
]);

/** Claim a seat for this student. The database decides; a retry gets the same answer. */
export async function claimProgramSeat(input: {
  code: string;
  studentProfileId: string;
  noticeVersion: string;
  requestId?: string;
}): Promise<JoinClaimOutcome> {
  const { data, error } = await supabaseServer.rpc("claim_program_seat", {
    p_code: input.code,
    p_student_id: input.studentProfileId,
    p_notice_version: input.noticeVersion,
    p_request_id: input.requestId ?? null,
  });
  if (error) throw failure("claim", error);
  const result = claimResultSchema.parse(data);
  if (result.outcome === "claimed" && result.created) {
    // Queued in the claim's transaction; delivered now. The dispatcher never throws.
    await dispatchQueuedMessages({
      eventId: notificationEventId("program_joined", result.seat_id),
    });
  }
  return result.outcome === "not_found" ? "program_not_found" : result.outcome;
}

/** The program this student is in now, by name; null when there is none or it has ended. */
export async function readStudentProgram(
  studentId: string,
): Promise<{ name: string } | null> {
  const seat = await supabaseServer
    .from("program_members")
    .select("program_id")
    .eq("profile_id", studentId)
    .eq("member_type", "student")
    .eq("status", "active")
    .maybeSingle();
  if (seat.error) throw failure("read", seat.error);
  if (!seat.data) return null;
  // A seat is written only once its program has started, so only the end can have passed.
  const { data, error } = await supabaseServer
    .from("programs")
    .select("name")
    .eq("id", seat.data.program_id)
    .gt("ends_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw failure("read", error);
  return data ? { name: z.string().parse(data.name) } : null;
}

/**
 * End this student's seat, for the student or their program's staff; the database decides who may.
 * Returns false when there is no seat this person can end.
 */
export async function endProgramSeat(input: {
  studentId: string;
  actorId: string;
  requestId?: string;
}): Promise<boolean> {
  const { data, error } = await supabaseServer.rpc("leave_program_seat", {
    p_student_id: input.studentId,
    p_actor_id: input.actorId,
    p_request_id: input.requestId ?? null,
  });
  if (error) throw failure("leave", error);
  const seatId = z.string().uuid().nullable().parse(data);
  if (seatId === null) return false;
  // Queued by the seat trigger in the same transaction; delivered now.
  for (const type of ["program_seat_student", "program_seat_parent"] as const) {
    await dispatchQueuedMessages({
      eventId: notificationEventId(type, `${seatId}:ended`),
    });
  }
  return true;
}

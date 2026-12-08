/**
 * The calendar subscription feed's secret links: make, reset, turn off, look up.
 *
 * @spec [owner brief "Study Calendar Export" (2026-12-08): "The token is long and random. Store
 *        only a hash. One active token per student." "Revoked or rotated tokens return 404.";
 *        supabase/migrations/20261213000000_calendar_feed_tokens.sql] | @implemented [2026-12-08]
 *
 * plain English: a token is 32 random bytes, base64url (43 characters). The database only ever
 * sees its SHA-256; the token itself exists in one HTTP response (the one that makes it) and in
 * the student's calendar app. Issuing while a link is live is a reset: the old link stops
 * working in the same transaction. The same shape as `guardian-invites.ts`, which this copies.
 *
 * Edge cases: a lookup of a malformed token never reaches the database (the route answers it
 * exactly like an unknown one); an RPC error is thrown with its code only, never the hash.
 */
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { supabaseServer } from "../../apps/api/src/lib/supabase-server";

/** A new feed token and the hash the database keeps. */
export function newCalendarFeedToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashCalendarFeedToken(token) };
}

/** SHA-256, lowercase hex: the only form of a token the database ever sees. */
export function hashCalendarFeedToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function rpcFailure(op: string, error: { code?: string }): Error {
  return new Error(`calendar feed ${op} failed (${error.code ?? "unknown"})`);
}

const issuedRowSchema = z
  .object({ feed_id: z.string().uuid(), created_at: z.string().min(1) })
  .strict();

/** Make the student's link, revoking any live one. Returns the token ONCE. */
export async function issueCalendarFeed(
  studentId: string,
  requestId: string | undefined,
): Promise<{ token: string; feedId: string; createdAt: string }> {
  const { token, tokenHash } = newCalendarFeedToken();
  const { data, error } = await supabaseServer.rpc("calendar_feed_issue", {
    p_student_id: studentId,
    p_token_hash: tokenHash,
    p_request_id: requestId ?? null,
  });
  if (error) throw rpcFailure("issue", error);
  const row = z.array(issuedRowSchema).length(1).parse(data)[0];
  if (!row) throw new Error("calendar feed issue returned no row");
  return { token, feedId: row.feed_id, createdAt: row.created_at };
}

/** Turn the student's link off. True when one was live. */
export async function revokeCalendarFeed(
  studentId: string,
  requestId: string | undefined,
): Promise<boolean> {
  const { data, error } = await supabaseServer.rpc("calendar_feed_revoke", {
    p_student_id: studentId,
    p_request_id: requestId ?? null,
  });
  if (error) throw rpcFailure("revoke", error);
  return z.boolean().parse(data);
}

/** When the student's live link was made, or null. Never the link. */
export async function calendarFeedCreatedAt(
  studentId: string,
): Promise<string | null> {
  const { data, error } = await supabaseServer.rpc("calendar_feed_status", {
    p_student_id: studentId,
  });
  if (error) throw rpcFailure("status", error);
  return z.string().min(1).nullable().parse(data);
}

/** The live feed a token opens, or null for a revoked, rotated or unknown token. */
export async function lookupCalendarFeed(
  token: string,
): Promise<{ feedId: string; studentId: string } | null> {
  const { data, error } = await supabaseServer.rpc("calendar_feed_lookup", {
    p_token_hash: hashCalendarFeedToken(token),
  });
  if (error) throw rpcFailure("lookup", error);
  const rows = z
    .array(
      z
        .object({ feed_id: z.string().uuid(), student_id: z.string().uuid() })
        .strict(),
    )
    .max(1)
    .parse(data);
  const row = rows[0];
  return row ? { feedId: row.feed_id, studentId: row.student_id } : null;
}

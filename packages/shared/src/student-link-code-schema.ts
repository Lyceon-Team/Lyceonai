/**
 * Student link code contract — the alphabet, the shape, and the normalisation rule.
 *
 * @spec [SCL-080 — Doc 01 V8 §36.1's two email paths replaced by a student-issued code;
 *        Doc 01 V8 §35 Guardian-student linkage] | @implemented [2026-09-01]
 *
 * plain English: one definition of what a student link code looks like, shared by the code
 * generator, the route that redeems it, and the client that renders and submits it. Expected
 * outcome: the client cannot submit a shape the server would reject for a different reason,
 * and a change to the alphabet cannot land in one place and not the other.
 *
 * WHY THESE CHARACTERS. The code is read aloud and typed by hand, so `0/O` and `1/I/L` are
 * excluded — the pairs a person cannot distinguish in most fonts, and the ones that turn a
 * correct code into an "invalid code" response the user cannot debug. The remaining alphabet
 * is 31 characters; at length 6 that is 31^6 ≈ 8.9e8 codes. Collision is handled by the
 * database's partial unique index (`profiles_student_link_code_key`), not by that number.
 *
 * WHY UPPERCASE AND NORMALISED. Canvas's equivalent is case-sensitive, which makes a code
 * read over the phone fail for a reason the reader cannot see. Codes are STORED uppercase and
 * entry is trimmed and upper-cased before comparison, so the mechanism is case-insensitive to
 * the user without the storage being ambiguous.
 *
 * Per `lyceon-coding-standards.md` §7.2 the schema is defined here and types are inferred.
 * Generation is NOT here: it needs a CSPRNG and belongs server-side
 * (`server/lib/student-link-code.ts`).
 */

import { z } from "zod";

/**
 * The 31 unambiguous characters. Excludes `0 O 1 I L` per the owner ruling.
 * Digits first, then letters, so the exclusions are visible by inspection.
 */
export const STUDENT_LINK_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** Owner ruling: six characters. */
export const STUDENT_LINK_CODE_LENGTH = 6;

/**
 * A stored code. Anchored, exact length, alphabet-restricted — so a row carrying a code from
 * an older format fails the parse here rather than being redeemed.
 */
export const studentLinkCodeSchema = z
  .string()
  .length(STUDENT_LINK_CODE_LENGTH)
  .regex(
    new RegExp(
      `^[${STUDENT_LINK_CODE_ALPHABET}]{${STUDENT_LINK_CODE_LENGTH}}$`,
    ),
    "code must use the unambiguous alphabet (no 0, O, 1, I or L)",
  );

/**
 * What a guardian typed, before it is a code.
 *
 * Normalisation is part of the CONTRACT, not a convenience the route adds: trim, strip inner
 * whitespace (people read codes in pairs and type them with spaces), then upper-case. A code
 * that is valid after normalisation is valid, which is the whole point of storing uppercase.
 */
export const studentLinkCodeEntrySchema = z
  .string()
  .trim()
  .transform((raw) => raw.replace(/\s+/g, "").toUpperCase())
  .pipe(studentLinkCodeSchema);

/** The redeem request body. */
export const redeemLinkCodeRequestSchema = z.object({
  code: studentLinkCodeEntrySchema,
  /**
   * The guardian's acceptance of the Parent / Guardian Terms. Required, and
   * required to be `true` — `z.literal(true)` refuses `false` rather than
   * recording a negative consent, because there is no such thing: a guardian
   * who declines does not get a link.
   *
   * The VERSION is not here and must never be. The client saying which version
   * it accepted is the client asserting what it was shown; the server resolves
   * the current version from `legal/` at write time.
   */
  acceptParentGuardianTerms: z.literal(true),
  /**
   * Owner brief 2026-11-30 ("Show my parent"): present when the guardian came from a student's
   * share link. ANALYTICS ONLY — it decides nothing about the link (the code does) and only
   * selects whether `guardian_linked_from_share` is sent after a link is created.
   */
  from: z.literal("student_share").optional(),
});

/**
 * @spec [SCL-080; Guardian_Closure_Plan G4-02 endpoint map] | @implemented [2026-09-30]
 * The redeem answer as `POST /api/guardian/link/redeem` sends it (201) — the new link and the
 * student it linked, so the Add-student modal can go straight to that student. Parsed, not cast.
 */
export const redeemLinkCodeResponseSchema = z.object({
  data: z.object({
    link_id: z.string().min(1),
    student_profile_id: z.string().min(1),
  }),
  requestId: z.string().optional(),
});

/**
 * @spec [Doc-01_V8 §36.2 (per-email rate limit), §38.1; 2026-09-15 guardian invite by email]
 * The invite request body: one address, trimmed and lower-cased so the per-address rate
 * limit and the idempotency key see one spelling. Nothing else — the code is read from the
 * student's own row, never from the client.
 */
export const inviteGuardianRequestSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
  })
  .strict();

/**
 * What the student's own code panel is told.
 *
 * `code` is null when none has been issued yet; `expiresAt` is null in exactly the same case,
 * so the two cannot disagree. The server computes `expiresAt` from the issue time and the
 * configured TTL — the client never holds the TTL, so it cannot render a different expiry
 * from the one the server will enforce.
 */
export const studentLinkCodeViewSchema = z.object({
  code: studentLinkCodeSchema.nullable(),
  expiresAt: z.string().datetime().nullable(),
});
export type StudentLinkCodeView = z.infer<typeof studentLinkCodeViewSchema>;

/**
 * Is a code still live?
 *
 * Pure and total: no clock of its own, no config read. Both are passed in, so the same
 * function answers for the display path and the redemption path and cannot drift between
 * them. A missing issue time is EXPIRED, not valid-forever — the fail-closed direction.
 */
export function isLinkCodeLive(
  issuedAt: Date | null,
  now: Date,
  ttlSeconds: number,
): boolean {
  if (issuedAt === null) return false;
  if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0) return false;
  return now.getTime() < issuedAt.getTime() + ttlSeconds * 1000;
}

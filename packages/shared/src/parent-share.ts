/**
 * "Show my parent": the student's share link to /parent, and the code carried through sign-up.
 *
 * @spec [owner brief "Build: 'Show my parent' share link (student → parent)" (Karl, 2026-11-30)
 *       §1-§4; SCL-080 (sharing the student's own code is the consent; the code is the
 *       credential and keeps its lifecycle: rate limits, expiry, single use); Doc 07A §6.2
 *       (`signup_source` enum, LOCKED); Public Disclosure Doctrine rule 7] | @implemented
 *       [2026-11-30]
 *
 * plain English: one place for everything the student side and the parent side must agree on.
 *   - The link is `<origin>/parent?code=<code>&utm_source=student_share&utm_medium=referral`.
 *     The two utm values are what makes a parent who signs up from it record
 *     `signup_source = 'referral'` through the existing first-touch path: the brief asked for
 *     'student_share', which is not in the locked Doc 07A §6.2 enum (raised in the PR for a
 *     ruling). The share itself is told apart by the `guardian_linked_from_share` event.
 *   - The message is fixed copy with one variable, the link. It carries no name, score or
 *     study data, and there is no parameter through which any could be passed.
 *   - /parent hands the code to sign-up as the existing, sanitised `next` return path
 *     (`/guardian?code=<code>&from=share`), which survives sign-up, Google OAuth and onboarding
 *     the way every other return path does. Guardian home opens the Add-student dialog with the
 *     code filled in; the guardian accepts the Parent / Guardian Terms there and links, through
 *     the one redeem route (rate limits, expiry, single use, 18+, audit, notification).
 *
 * Edge cases: a code that is malformed in the URL is dropped here, so the parent gets the plain
 * sign-up and later the ordinary empty field. One that is well-formed but expired, used or never
 * real is only known to the server; the redeem answers with its one generic refusal and the
 * field stays open for a code typed by hand. Nothing about the student is ever read before the
 * link exists: the page never looks the code up.
 */
import { z } from "zod";
import { authEntryPath } from "./auth-entry";
import { studentLinkCodeEntrySchema } from "./student-link-code-schema";

/** The marker on the return path that says this guardian arrived from a student's share. */
export const PARENT_SHARE_FROM_PARAM = "from";
export const PARENT_SHARE_FROM_VALUE = "share";

/** The query parameter the code rides on, on /parent and on /guardian. */
export const PARENT_SHARE_CODE_PARAM = "code";

/** The first-touch tags. utm_medium=referral → signup_source 'referral' (Doc 07A §6.2). */
export const PARENT_SHARE_UTM_SOURCE = "student_share";
export const PARENT_SHARE_UTM_MEDIUM = "referral";

/** The shared message, verbatim from the brief. `{link}` is the only thing filled in. */
export const PARENT_SHARE_MESSAGE_PREFIX =
  "I'm using Lyceon for the SAT. You can see my progress here:";
/** The email subject (Email opens the student's own mail app). Karl approves in the PR. */
export const PARENT_SHARE_EMAIL_SUBJECT = "I'm using Lyceon for the SAT";

/** A well-formed code from a query string, or null. Never says anything about validity. */
export function parentShareCodeFromSearch(search: string): string | null {
  const raw = new URLSearchParams(search).get(PARENT_SHARE_CODE_PARAM);
  if (raw === null) return null;
  const parsed = studentLinkCodeEntrySchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/** The link a student shares. `origin` is the site's own (e.g. https://lyceon.ai). */
export function parentShareUrl(origin: string, code: string): string {
  const params = new URLSearchParams({
    [PARENT_SHARE_CODE_PARAM]: code,
    utm_source: PARENT_SHARE_UTM_SOURCE,
    utm_medium: PARENT_SHARE_UTM_MEDIUM,
  });
  return `${origin.replace(/\/+$/, "")}/parent?${params.toString()}`;
}

/** The message: fixed copy and the link, nothing else. */
export function parentShareMessage(link: string): string {
  return `${PARENT_SHARE_MESSAGE_PREFIX} ${link}`;
}

/** A `mailto:` that opens the student's own mail app with the fixed subject and message. */
export function parentShareMailto(link: string): string {
  const subject = encodeURIComponent(PARENT_SHARE_EMAIL_SUBJECT);
  const body = encodeURIComponent(parentShareMessage(link));
  return `mailto:?subject=${subject}&body=${body}`;
}

/** Where the guardian lands once their account exists: home, with the code to link. */
export function guardianShareReturnPath(code: string): string {
  const params = new URLSearchParams({
    [PARENT_SHARE_CODE_PARAM]: code,
    [PARENT_SHARE_FROM_PARAM]: PARENT_SHARE_FROM_VALUE,
  });
  return `/guardian?${params.toString()}`;
}

/**
 * /parent's sign-up and sign-in targets when the visitor arrived with a code. Without one the
 * page keeps its own links (GUARDIAN_SIGNUP_HREF, SIGN_IN_HREF) exactly as they are.
 */
export function parentShareAuthHrefs(code: string): {
  signUp: string;
  signIn: string;
} {
  const next = guardianShareReturnPath(code);
  return {
    signUp: authEntryPath({ mode: "signup", role: "guardian", next }),
    signIn: authEntryPath({ mode: "signin", next }),
  };
}

/** True when /guardian was reached from a student's share (the redeem then reports it). */
export function cameFromParentShare(search: string): boolean {
  return (
    new URLSearchParams(search).get(PARENT_SHARE_FROM_PARAM) ===
    PARENT_SHARE_FROM_VALUE
  );
}

/** How the student shared, for `invite_parent_shared`. */
export const parentShareMethodSchema = z.enum(["share_sheet", "copy", "email"]);
export type ParentShareMethod = z.infer<typeof parentShareMethodSchema>;

export const parentShareRecordedRequestSchema = z
  .object({ method: parentShareMethodSchema })
  .strict();
export type ParentShareRecordedRequest = z.infer<
  typeof parentShareRecordedRequestSchema
>;

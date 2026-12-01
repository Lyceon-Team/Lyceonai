/**
 * The student's own link code: one query key and one read, shared by the Settings panel and the
 * "Invite a parent" card.
 *
 * @spec [SCL-080; G-NEW-11 (one cache entry per student); owner brief "Build: 'Show my parent'
 *       share link" (Karl, 2026-11-30) §1] | @implemented [2026-09-01; moved here 2026-11-30]
 *
 * plain English: `GET /api/students/:id/link-code` returns the current code (issuing one when
 * there is none, as it always has) and when it expires. The server computes the expiry; this
 * never derives it.
 */
import { useQuery } from "@tanstack/react-query";
import { csrfFetch } from "@/lib/csrf";
import { parseApiErrorFromResponse } from "@/lib/api-error";
// Module-specific imports, NOT the `@lyceon/shared` barrel (see StudentLinkCodePanel).
import { studentLinkCodeUrl } from "../../../packages/shared/src/student-resources";
import {
  studentLinkCodeViewSchema,
  type StudentLinkCodeView,
} from "../../../packages/shared/src/student-link-code-schema";

const STUDENT_LINK_CODE_QUERY_KEY = ["student-link-code"] as const;

/** G-NEW-11: one cache entry per student. */
export function studentLinkCodeQueryKey(studentId: string) {
  return [...STUDENT_LINK_CODE_QUERY_KEY, studentId] as const;
}

export async function readStudentLinkCode(
  studentId: string,
): Promise<StudentLinkCodeView> {
  const res = await csrfFetch(studentLinkCodeUrl(studentId), {
    credentials: "include",
  });
  if (!res.ok)
    throw await parseApiErrorFromResponse(res, "Could not load your link code");
  const payload = (await res.json()) as { data?: unknown };
  // Parsed, not cast: a renamed field fails here with a named path rather than rendering
  // `undefined` into the one string the student is about to read out loud.
  return studentLinkCodeViewSchema.parse(payload?.data);
}

export function useStudentLinkCode(studentId: string, enabled = true) {
  return useQuery({
    queryKey: studentLinkCodeQueryKey(studentId),
    queryFn: () => readStudentLinkCode(studentId),
    enabled,
  });
}

/**
 * The program notices: a student joined, a place is ending, a place has ended.
 *
 * @spec [SCL-292; docs/plans/Program_View_Plan.md P2-4; contracts/notifications.contract.md
 *        §2.3, §8] | @implemented [2026-12-30]
 *
 * plain English: names and dates only. No score, no code, no price and no payment link. Every
 * interpolated value in an email is HTML-escaped.
 */
import type { ProgramJoinedPayload } from "../../../../packages/shared/src/notifications-schema";
import {
  emailRender,
  escapeHtml,
  type EmailRender,
  type InAppRender,
  type RenderContext,
} from "./shared";

function nameOr(name: string, fallback: string): string {
  return name.trim().length > 0 ? name.trim() : fallback;
}

/** One paragraph per line, then one link. */
function noticeEmail(
  parts: {
    subject: string;
    lines: string[];
    link: { label: string; path: string };
    fromCategory: "general" | "guardian";
  },
  ctx: RenderContext,
): EmailRender {
  const url = ctx.siteUrl ? `${ctx.siteUrl}${parts.link.path}` : null;
  return emailRender({
    subject: parts.subject,
    preview: parts.lines[0] ?? parts.subject,
    fromCategory: parts.fromCategory,
    text: [
      ...parts.lines,
      ...(url ? [`${parts.link.label}: ${url}`] : []),
    ].join("\n\n"),
    html: [
      '<!doctype html><html><body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5;color:#111">',
      ...parts.lines.map((line) => `<p>${escapeHtml(line)}</p>`),
      ...(url
        ? [`<p><a href="${escapeHtml(url)}">${escapeHtml(parts.link.label)}</a></p>`]
        : []),
      "</body></html>",
    ].join(""),
  });
}

function joinedLines(payload: ProgramJoinedPayload): {
  title: string;
  lines: string[];
} {
  const name = nameOr(payload.student_display_name, "Your student");
  return {
    title: `${name} joined ${payload.program_name} on Lyceon`,
    lines: [
      "Staff in the program can see their progress, study calendar, scores and test dates. They can't see their answers or their conversations with LISA.",
      `${name} can leave at any time in Settings.`,
    ],
  };
}

export function programJoinedInApp(payload: ProgramJoinedPayload): InAppRender {
  const { title, lines } = joinedLines(payload);
  return { title, body: lines.join(" "), href: "/guardian" };
}

export function programJoinedEmail(
  payload: ProgramJoinedPayload,
  ctx: RenderContext,
): EmailRender {
  const { title, lines } = joinedLines(payload);
  return noticeEmail(
    {
      subject: title,
      lines: [`${title}.`, ...lines],
      link: { label: "Open your dashboard", path: "/guardian" },
      fromCategory: "guardian",
    },
    ctx,
  );
}

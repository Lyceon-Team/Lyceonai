// @vitest-environment jsdom
/**
 * "Invite a parent" on the student's side.
 *
 * @spec [owner brief "Build: 'Show my parent' share link (student → parent)" (Karl, 2026-11-30)
 *       §1, "Proof" ("the share message contains no student data")] | @implemented [2026-11-30]
 *
 *   IP1  the share sheet gets the fixed message with the link; a completed share is recorded
 *   IP2  Copy link copies the link only; Email opens the student's mail app with the message
 *   IP3  a cancelled share sheet records nothing
 *   IP4  the dashboard card shows only while no guardian is linked
 */
import React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  parentShareMailto,
  parentShareMessage,
  parentShareUrl,
} from "@lyceon/shared/parent-share";

const STUDENT = "s-1";
const calls = vi.hoisted(() => ({
  log: [] as { url: string; body: string | null }[],
  links: [] as unknown[],
}));

vi.mock("@/lib/csrf", () => ({
  csrfFetch: vi.fn(async (url: string, init?: RequestInit) => {
    calls.log.push({ url, body: (init?.body as string | undefined) ?? null });
    if (url.endsWith("/link-code")) {
      return new Response(
        JSON.stringify({
          data: { code: "ABC234", expiresAt: "2099-01-01T00:00:00.000Z" },
        }),
        { status: 200 },
      );
    }
    if (url.endsWith("/links")) {
      return new Response(
        JSON.stringify({
          data: { links: calls.links, guardian_notified: false },
        }),
        { status: 200 },
      );
    }
    return new Response(null, { status: 204 });
  }),
}));

const { InviteParentActions, InviteParentCard } =
  await import("./InviteParent");

function mount(node: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{node}</QueryClientProvider>,
  );
}

const LINK = parentShareUrl(window.location.origin, "ABC234");
const recorded = (): unknown[] =>
  calls.log
    .filter((c) => c.url.endsWith("/link-code/shared"))
    .map((c) => JSON.parse(c.body ?? "{}"));

beforeEach(() => {
  calls.log.length = 0;
  calls.links = [];
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "share");
});

describe("Invite a parent", () => {
  it("IP1 the share sheet gets the fixed message with the link; a completed share is recorded", async () => {
    const share = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });
    mount(<InviteParentActions studentId={STUDENT} code="ABC234" />);
    await act(async () => {
      fireEvent.click(screen.getByTestId("invite-parent-share"));
    });
    expect(share).toHaveBeenCalledWith({ text: parentShareMessage(LINK) });
    expect(parentShareMessage(LINK)).toBe(
      `I'm using Lyceon for the SAT. You can see my progress here: ${LINK}`,
    );
    await waitFor(() =>
      expect(recorded()).toEqual([{ method: "share_sheet" }]),
    );
  });

  it("IP2 Copy link copies the link only; Email opens the mail app with the message", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    mount(<InviteParentActions studentId={STUDENT} code="ABC234" />);
    // No share sheet in this browser: the button is not offered.
    expect(screen.queryByTestId("invite-parent-share")).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByTestId("invite-parent-copy"));
    });
    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(screen.getByTestId("invite-parent-copy").textContent).toBe(
      "Link copied",
    );
    const email = screen.getByTestId("invite-parent-email");
    expect(email.getAttribute("href")).toBe(parentShareMailto(LINK));
    fireEvent.click(email);
    await waitFor(() =>
      expect(recorded()).toEqual([{ method: "copy" }, { method: "email" }]),
    );
  });

  it("IP3 a cancelled share sheet records nothing", async () => {
    const share = vi.fn(async () => {
      throw new DOMException("cancelled", "AbortError");
    });
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });
    mount(<InviteParentActions studentId={STUDENT} code="ABC234" />);
    await act(async () => {
      fireEvent.click(screen.getByTestId("invite-parent-share"));
    });
    expect(share).toHaveBeenCalledTimes(1);
    expect(recorded()).toEqual([]);
  });

  it("IP4 the dashboard card shows only while no guardian is linked", async () => {
    mount(<InviteParentCard studentId={STUDENT} />);
    expect(await screen.findByTestId("invite-parent-card")).toBeTruthy();
    expect(await screen.findByTestId("invite-parent-copy")).toBeTruthy();
    cleanup();
    calls.links = [
      { link_id: "l1", guardian_display_name: "Sam", linked_at: "2026-11-01" },
    ];
    mount(<InviteParentCard studentId={STUDENT} />);
    await waitFor(() =>
      expect(calls.log.filter((c) => c.url.endsWith("/links")).length).toBe(2),
    );
    expect(screen.queryByTestId("invite-parent-card")).toBeNull();
  });
});

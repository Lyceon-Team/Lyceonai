// @vitest-environment jsdom
/**
 * "Sync to your calendar": its states, its four subscribe choices, reset and turn off.
 *
 * @spec [owner brief "Study Calendar Export" (2026-12-08); SCL-291 (13+ only); DESIGN.md §5
 *        (a dropdown for 4+ choices; empty, loading and error states)] | @implemented [2026-12-08]
 *
 * plain English: the card runs against a stubbed `apiRequest` that answers with the shapes the
 * server's schemas define. It renders nothing for an under-13 account (and asks the server
 * nothing); offers "Get calendar link" when there is no link; after making one, offers Google
 * Calendar, Apple Calendar, Outlook and Copy link, each built from the URL the server returned;
 * says "Synced since" when a link was made on an earlier visit, never showing a URL it does not
 * have; and turns the link off. Loading and error have their own states.
 */
import React from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { feedSubscribeLinks } from "@lyceon/shared/calendar";
import { linkedDate } from "../lib/dates";

const URL_ =
  "https://lyceon.ai/api/public/calendar/study-plan.ics?t=Zm9vYmFyYmF6cXV4Zm9vYmFyYmF6cXV4Zm9vYmFyYmF";
let under13: boolean | undefined = false;
const calls: { url: string; method: string }[] = [];
let statusBody: unknown = { status: "none" };
let statusFails = false;

vi.mock("@/contexts/SupabaseAuthContext", () => ({
  useSupabaseAuth: () => ({ user: { id: "s1", is_under_13: under13 } }),
}));

vi.mock("@/lib/queryClient", () => ({
  apiRequest: vi.fn(async (url: string, options?: { method?: string }) => {
    const method = options?.method ?? "GET";
    calls.push({ url, method });
    if (method === "GET") {
      if (statusFails) throw new Error("500: nope");
      return new Response(JSON.stringify(statusBody), { status: 200 });
    }
    if (method === "POST") {
      return new Response(
        JSON.stringify({
          status: "active",
          created_at: "2026-12-08T12:00:00.000Z",
          url: URL_,
          requestId: "r",
        }),
        { status: 201 },
      );
    }
    return new Response(JSON.stringify({ status: "none" }), { status: 200 });
  }),
}));

const { CalendarSyncCard } = await import("./CalendarSync");

function renderCard(): void {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <div className="lyc">
        <CalendarSyncCard />
      </div>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  under13 = false;
  calls.length = 0;
  statusBody = { status: "none" };
  statusFails = false;
});
afterEach(cleanup);

describe("CalendarSyncCard", () => {
  it("renders nothing, and asks nothing, for an under-13 account or one of unknown age", () => {
    for (const value of [true, undefined]) {
      under13 = value;
      renderCard();
      expect(screen.queryByTestId("calendar-sync")).toBeNull();
      cleanup();
    }
    expect(calls).toEqual([]);
  });

  it("loading is a skeleton; a failed read is a Notice with Try again", async () => {
    statusFails = true;
    renderCard();
    expect(screen.getByTestId("calendar-sync-loading")).toBeTruthy();
    expect(
      await screen.findByText("Couldn't load calendar sync."),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("no link: one line and 'Get calendar link'; making one shows the four choices built from the returned URL", async () => {
    renderCard();
    const get = await screen.findByTestId("calendar-sync-get");
    expect(screen.queryByTestId("calendar-sync-add")).toBeNull();
    fireEvent.click(get);
    const trigger = await screen.findByTestId("calendar-sync-add");
    expect(calls).toContainEqual({ url: "/api/calendar/feed", method: "POST" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    const menu = await screen.findByTestId("calendar-sync-menu");
    const links = feedSubscribeLinks(URL_);
    const items = within(menu).getAllByRole("menuitem");
    expect(items.map((i) => i.textContent)).toEqual([
      "Google Calendar",
      "Apple Calendar",
      "Outlook",
      "Copy link",
    ]);
    expect(
      within(menu).getByTestId("calendar-sync-google").getAttribute("href"),
    ).toBe(links.google);
    expect(
      within(menu).getByTestId("calendar-sync-apple").getAttribute("href"),
    ).toBe(links.apple);
    expect(
      within(menu).getByTestId("calendar-sync-outlook").getAttribute("href"),
    ).toBe(links.outlook);
    expect(
      within(menu).getByTestId("calendar-sync-google").getAttribute("rel"),
    ).toBe("noopener noreferrer");
    expect(
      screen.getByText(/Anyone with this link can see your study plan/),
    ).toBeTruthy();
  });

  it("Copy link writes the URL to the clipboard and says so", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    renderCard();
    fireEvent.click(await screen.findByTestId("calendar-sync-get"));
    fireEvent.keyDown(await screen.findByTestId("calendar-sync-add"), {
      key: "Enter",
    });
    fireEvent.click(await screen.findByTestId("calendar-sync-copy"));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(URL_));
    expect(
      (await screen.findByTestId("calendar-sync-copied")).textContent,
    ).toBe("Link copied.");
  });

  it("a link made on an earlier visit: 'Synced since', no URL anywhere, and Reset link makes a new one", async () => {
    statusBody = { status: "active", created_at: "2026-12-01T12:00:00.000Z" };
    renderCard();
    const active = await screen.findByTestId("calendar-sync-active");
    expect(active.textContent).toContain("Synced since Dec 1");
    expect(active.textContent).toContain("The old one stops working");
    expect(document.body.innerHTML).not.toContain("study-plan.ics");
    fireEvent.click(screen.getByTestId("calendar-sync-reset"));
    expect(await screen.findByTestId("calendar-sync-add")).toBeTruthy();
    expect(calls.filter((c) => c.method === "POST")).toHaveLength(1);
  });

  it("Turn off sends DELETE and returns to 'Get calendar link'", async () => {
    statusBody = { status: "active", created_at: "2026-12-01T12:00:00.000Z" };
    renderCard();
    fireEvent.click(await screen.findByTestId("calendar-sync-off"));
    expect(await screen.findByTestId("calendar-sync-get")).toBeTruthy();
    expect(calls).toContainEqual({
      url: "/api/calendar/feed",
      method: "DELETE",
    });
  });
});

describe("linkedDate (the ?date= a calendar event links with)", () => {
  it("is the date when it is a real local date, and null otherwise", () => {
    expect(linkedDate("?date=2026-12-10")).toBe("2026-12-10");
    expect(linkedDate("?view=week&date=2026-02-28")).toBe("2026-02-28");
    for (const bad of [
      "",
      "?date=",
      "?date=2026-02-30",
      "?date=tomorrow",
      "?date=2026-1-5",
    ]) {
      expect(linkedDate(bad), bad).toBeNull();
    }
  });
});

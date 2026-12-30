// @vitest-environment jsdom
/**
 * `/join/:token` with a program's code, through the real App router.
 *
 * @spec [SCL-293 IS 1 and 2; docs/plans/Program_View_Plan.md P2-1, P2-3; DESIGN.md §5]
 *       | @implemented [2026-12-30]
 *
 * plain English: the notice is on the page before anything is posted, signed in or out; Join
 * sends the version of the notice shown; a refusal says why and goes nowhere; after joining,
 * nothing cached from before the seat is still trusted. Every response is parsed by the shared
 * schema first (tests/ci/program-join.pg.ci.test.ts proves the real routes emit those shapes).
 */
import React from "react";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  JOIN_STATE_MESSAGE,
  joinClaimResponseSchema,
  joinLookupResponseSchema,
  joinProgramRequestSchema,
  PROGRAM_JOIN_NOTICE,
  PROGRAM_JOIN_NOTICE_VERSION,
} from "@lyceon/shared/guardian-invite-schema";
import { json, mountApp } from "@/features/guardian/test-harness";

const CODE = "ABC234";
const auth = vi.hoisted(() => ({
  state: {
    user: null as Record<string, unknown> | null,
    isAuthenticated: false,
    authLoading: false,
    isAdmin: false,
    isGuardian: false,
  },
  refreshUser: vi.fn(async () => undefined),
}));
const claim = vi.hoisted(() => ({
  outcome: "claimed" as string,
  outdated: false,
  bodies: [] as unknown[],
}));

vi.mock("@/contexts/SupabaseAuthContext", () => ({
  useSupabaseAuth: () => ({
    ...auth.state,
    refreshUser: auth.refreshUser,
    signOut: vi.fn(async () => undefined),
  }),
}));
vi.mock("@/lib/csrf", () => ({
  getCsrfToken: vi.fn(async () => "t"),
  clearCsrfToken: vi.fn(),
  csrfFetch: vi.fn(async (url: string, init?: RequestInit) => {
    if (url !== "/api/join/claim") return new Response("{}", { status: 404 });
    claim.bodies.push(JSON.parse(String(init?.body)));
    if (claim.outdated) {
      const error = {
        code: "PROGRAM_NOTICE_OUTDATED",
        message: "from the server",
      };
      return json({ error }, 400);
    }
    return new Response(
      JSON.stringify(
        joinClaimResponseSchema.parse({ data: { outcome: claim.outcome } }),
      ),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  }),
}));

const { Router } = await import("@/App");

function serveLookup(data: unknown): void {
  const body = joinLookupResponseSchema.parse({ data });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url === "/api/join/lookup" ? json(body) : json({}, 404),
    ),
  );
}

function signInAsStudent(): void {
  auth.state = {
    ...auth.state,
    isAuthenticated: true,
    user: {
      id: "s1",
      role: "student",
      profile_completed_at: "2026-11-01T00:00:00Z",
      requiredProfileComplete: true,
    },
  };
}

beforeEach(() => {
  auth.state = {
    user: null,
    isAuthenticated: false,
    authLoading: false,
    isAdmin: false,
    isGuardian: false,
  };
  auth.refreshUser.mockClear();
  claim.outcome = "claimed";
  claim.outdated = false;
  claim.bodies = [];
  serveLookup({ state: "program", programName: "Test program" });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("/join/:code", () => {
  it("signed out: the program, the notice, and sign up that comes back here; nothing is claimed", async () => {
    const { history } = mountApp(Router, `/join/${CODE}`);
    expect(await screen.findByText("Join Test program on Lyceon")).toBeTruthy();
    expect(screen.getByTestId("join-consent").textContent).toBe(
      PROGRAM_JOIN_NOTICE,
    );
    fireEvent.click(screen.getByTestId("join-sign-up"));
    const next = encodeURIComponent(`/join/${CODE}`);
    await waitFor(() => expect(history.at(-1)).toContain(`next=${next}`));
    expect(claim.bodies).toEqual([]);
  });

  it("signed in: the notice first, and Join sends the version that was shown, once", async () => {
    signInAsStudent();
    const { history, client } = mountApp(Router, `/join/${CODE}`);
    client.setQueryData(["an answer from before the seat"], "no plan");
    expect((await screen.findByTestId("join-consent")).textContent).toBe(
      PROGRAM_JOIN_NOTICE,
    );
    expect(claim.bodies).toEqual([]);
    fireEvent.click(screen.getByTestId("join-claim"));
    await waitFor(() => expect(history.at(-1)).toBe("/dashboard"));
    expect(claim.bodies.map((b) => joinProgramRequestSchema.parse(b))).toEqual([
      { token: CODE, noticeVersion: PROGRAM_JOIN_NOTICE_VERSION },
    ]);
    expect(auth.refreshUser).toHaveBeenCalledTimes(1);
    // The app's queries never go stale on their own, so an old "no access" answer would stay.
    expect(
      client.getQueryState(["an answer from before the seat"])?.isInvalidated,
    ).toBe(true);
  });

  it("a page showing an old notice says to reload, not just to try again", async () => {
    signInAsStudent();
    claim.outdated = true;
    mountApp(Router, `/join/${CODE}`);
    fireEvent.click(await screen.findByTestId("join-claim"));
    expect(
      (await screen.findByTestId("join-claim-error")).textContent,
    ).toContain("Reload this page, then try again.");
  });

  it.each([
    "not_started",
    "ended",
    "program_not_found",
    "under_13",
    "birth_date_missing",
    "other_program",
    "full",
  ] as const)(
    "a claim refused as %s says so and stays put",
    async (outcome) => {
      signInAsStudent();
      claim.outcome = outcome;
      const { history } = mountApp(Router, `/join/${CODE}`);
      fireEvent.click(await screen.findByTestId("join-claim"));
      expect(await screen.findByTestId(`join-${outcome}`)).toBeTruthy();
      expect(screen.getByText(JOIN_STATE_MESSAGE[outcome])).toBeTruthy();
      expect(history.at(-1)).toBe(`/join/${CODE}`);
      expect(auth.refreshUser).not.toHaveBeenCalled();
    },
  );

  it.each(["not_started", "ended", "program_not_found"] as const)(
    "a code that is %s gets its own line, with nothing to press",
    async (state) => {
      serveLookup({ state });
      mountApp(Router, `/join/${CODE}`);
      expect(await screen.findByText(JOIN_STATE_MESSAGE[state])).toBeTruthy();
      expect(screen.queryByTestId("join-claim")).toBeNull();
    },
  );
});

void React;

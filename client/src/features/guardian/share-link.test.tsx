// @vitest-environment jsdom
/**
 * "Show my parent" on the guardian's side: the shared code lands in the Add-student field.
 *
 * @spec [owner brief "Build: 'Show my parent' share link (student → parent)" (Karl, 2026-11-30)
 *       §2, §3, "Proof"] | @implemented [2026-11-30]
 *
 * plain English: a guardian who arrives at `/guardian?code=…&from=share` (where sign-up, OAuth
 * and onboarding return them) finds the Add-student dialog open with the code already in it.
 * They accept the Parent / Guardian Terms and link; the redeem is tagged `from: student_share`.
 *   SL1  the shared code is in the field and the redeem carries it, tagged as a share
 *   SL2  a refused shared code leaves the ordinary field open; a typed code is not tagged
 */
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CY, json, mountApp, net, roster } from "./test-harness";

vi.mock("@/contexts/SupabaseAuthContext", async () => {
  const { GUARDIAN_AUTH: auth } = await import("./test-harness");
  return {
    useSupabaseAuth: () => ({ ...auth, signOut: vi.fn(async () => undefined) }),
  };
});
vi.mock("@/lib/csrf", async () => {
  const { scriptedFetch: fetcher } = await import("./test-harness");
  return {
    getCsrfToken: vi.fn(async () => "t"),
    clearCsrfToken: vi.fn(),
    csrfFetch: vi.fn(fetcher),
  };
});

const { Router } = await import("@/App");

/** Every redeem body the page sent, parsed. */
const redeems: Record<string, unknown>[] = [];

beforeEach(() => {
  net.reset();
  redeems.length = 0;
  net.roster = roster([]);
  window.history.replaceState(null, "", "/guardian?code=ABC234&from=share");
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

function captureRedeem(answer: () => Response): void {
  net.handlers.push((url, init) => {
    if (url !== "/api/guardian/link/redeem" || init?.method !== "POST") return;
    redeems.push(JSON.parse(String(init.body)) as Record<string, unknown>);
    return answer();
  });
}

async function acceptAndSubmit(): Promise<void> {
  fireEvent.click(await screen.findByTestId("add-student-terms"));
  await act(async () => {
    fireEvent.click(screen.getByTestId("add-student-submit"));
  });
}

describe("a guardian arriving from a student's share link", () => {
  it("SL1 the shared code is in the field and the redeem carries it, tagged as a share", async () => {
    captureRedeem(() => {
      net.roster = roster([{ id: CY, name: "Cy" }]);
      return json(
        { data: { link_id: "link-cy", student_profile_id: CY } },
        201,
      );
    });
    const { history } = mountApp(Router, "/guardian");
    const field = (await screen.findByTestId(
      "add-student-code",
    )) as HTMLInputElement;
    expect(field.value).toBe("ABC234");
    await acceptAndSubmit();
    expect(redeems).toEqual([
      {
        code: "ABC234",
        acceptParentGuardianTerms: true,
        from: "student_share",
      },
    ]);
    await waitFor(() =>
      expect(history[history.length - 1]).toBe(`/guardian/${CY}`),
    );
  });

  it("SL2 a refused shared code leaves the ordinary field open; a typed code is not tagged", async () => {
    captureRedeem(() =>
      redeems.length === 1
        ? json(
            {
              error: {
                message:
                  "That code is not valid. Ask your student for a current one.",
                code: "GUARDIAN_LINK_CODE_REFUSED",
              },
            },
            400,
          )
        : json({ data: { link_id: "link-cy", student_profile_id: CY } }, 201),
    );
    mountApp(Router, "/guardian");
    await screen.findByTestId("add-student-code");
    await acceptAndSubmit();
    expect((await screen.findByTestId("add-student-error")).textContent).toBe(
      "That code is not valid. Ask your student for a current one.",
    );
    const field = screen.getByTestId("add-student-code") as HTMLInputElement;
    expect(field.disabled).toBe(false);
    fireEvent.change(field, { target: { value: "XYZ789" } });
    await act(async () => {
      fireEvent.click(screen.getByTestId("add-student-submit"));
    });
    await waitFor(() => expect(redeems).toHaveLength(2));
    expect(redeems[1]).toEqual({
      code: "XYZ789",
      acceptParentGuardianTerms: true,
    });
  });
});

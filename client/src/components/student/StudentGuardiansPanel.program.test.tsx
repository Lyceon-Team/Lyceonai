// @vitest-environment jsdom
/**
 * @spec [SCL-293; docs/plans/Program_View_Plan.md P2-5 (the program row and "Leave program" in
 *        Settings); DESIGN.md §5] | @implemented [2026-12-30]
 *
 * plain English: the program row is drawn only when the server names a program, leaving asks
 * first, and one DELETE goes to the program route with no body. `csrfFetch` is the only mock;
 * the answers are parsed by the shared schema before the panel sees them.
 */
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const csrfFetchMock = vi.fn();
vi.mock("@/lib/csrf", () => ({
  csrfFetch: (...a: unknown[]) => csrfFetchMock(...a),
}));

import { StudentGuardiansPanel } from "./StudentGuardiansPanel";
import {
  studentGuardianLinksViewSchema,
  studentProgramUrl,
} from "../../../../packages/shared/src/student-resources";

const STUDENT = "22222222-2222-4222-8222-222222222222";

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const view = (program?: { name: string }): unknown => ({
  data: studentGuardianLinksViewSchema.parse({
    links: [],
    guardian_notified: false,
    program,
  }),
});

let inProgram: boolean;
function serve(onDelete: () => Response): void {
  csrfFetchMock.mockImplementation(async (_url: string, init?: RequestInit) =>
    init?.method === "DELETE"
      ? onDelete()
      : json(view(inProgram ? { name: "Test program" } : undefined)),
  );
}

let client: QueryClient;
function mount(): void {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <StudentGuardiansPanel studentId={STUDENT} />
    </QueryClientProvider>,
  );
}

const deletes = (): unknown[][] =>
  csrfFetchMock.mock.calls.filter(
    (c) => (c[1] as RequestInit | undefined)?.method === "DELETE",
  );

describe("the program row", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    inProgram = true;
  });

  it("is absent for a student with no program", async () => {
    inProgram = false;
    serve(() => json({}));
    mount();
    await screen.findByTestId("student-guardians-empty");
    expect(screen.queryByTestId("student-program")).toBeNull();
  });

  it("names the program, and leaving asks first and can be cancelled", async () => {
    serve(() => json({}));
    mount();
    expect(await screen.findByTestId("student-program")).toHaveTextContent(
      "Test program",
    );
    fireEvent.click(screen.getByTestId("student-program-leave"));
    expect(
      await screen.findByTestId("student-program-leave-dialog"),
    ).toHaveTextContent("Your account and your work stay");
    fireEvent.click(screen.getByTestId("student-program-leave-cancel"));
    await waitFor(() =>
      expect(screen.queryByTestId("student-program-leave-dialog")).toBeNull(),
    );
    expect(deletes()).toEqual([]);
  });

  it("confirming sends one DELETE with no body, says so, and refreshes what the seat gave", async () => {
    serve(() => {
      inProgram = false;
      return json({ data: { status: "ended" } });
    });
    mount();
    client.setQueryData(["/api/profile"], { stale: true });
    fireEvent.click(await screen.findByTestId("student-program-leave"));
    fireEvent.click(await screen.findByTestId("student-program-leave-confirm"));
    expect(await screen.findByTestId("student-program-left")).toHaveTextContent(
      "You left Test program",
    );
    await waitFor(() =>
      expect(screen.queryByTestId("student-program")).toBeNull(),
    );
    expect(deletes()).toHaveLength(1);
    const [url, init] = deletes()[0] as [string, RequestInit];
    expect(url).toBe(studentProgramUrl(STUDENT));
    expect(init.body).toBeUndefined();
    expect(client.getQueryState(["/api/profile"])?.isInvalidated).toBe(true);
  });

  it("a refusal is shown, not swallowed", async () => {
    serve(() => json({ error: { message: "Not found" } }, 404));
    mount();
    fireEvent.click(await screen.findByTestId("student-program-leave"));
    fireEvent.click(await screen.findByTestId("student-program-leave-confirm"));
    expect(
      await screen.findByTestId("student-program-leave-error"),
    ).toBeTruthy();
    expect(screen.queryByTestId("student-program-left")).toBeNull();
  });
});

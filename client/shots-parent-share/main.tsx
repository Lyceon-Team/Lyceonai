/**
 * Screenshot harness for "Show my parent" — NOT shipped.
 *
 * @spec [owner brief "Build: 'Show my parent' share link" (Karl, 2026-11-30) §5; DESIGN.md §5
 *       ("Check each new screen against §5 in the PR description ... and attach screenshots")]
 *       | @implemented [2026-11-30]
 *
 * plain English: mounts the REAL components — the dashboard's Invite-a-parent card, Settings →
 * Guardian's link-code panel, and the guardian's Add-student dialog opened with a shared code —
 * with `fetch` answered from a per-scene table, so the pictures are of the shipped components and
 * tokens. Wrapper chrome is inline style (tailwind scans client/src only).
 */
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router } from "wouter";
import { InviteParentCard } from "@/components/student/InviteParent";
import { LinkSection } from "@/components/settings/LinkSection";
import { AddStudentDialog } from "@/features/guardian/AddStudentDialog";
import "@/index.css";
import "@/styles/tokens.css";
import "@/styles/student-tokens.css";
import "@/styles/accessibility.css";

const STUDENT = "s-1";
type Reply = { status: number; body: unknown } | "pending";

const CODE = { status: 200, body: { data: { code: "ABC234", expiresAt: new Date(Date.now() + 60 * 3_600_000).toISOString() } } };
const NO_LINKS = { status: 200, body: { data: { links: [], guardian_notified: false } } };
const SCENES: Record<string, { view: "card" | "settings" | "dialog"; table: Record<string, Reply> }> = {
  card: { view: "card", table: { "/link-code": CODE, "/links": NO_LINKS } },
  "card-loading": { view: "card", table: { "/link-code": "pending", "/links": NO_LINKS } },
  "card-error": { view: "card", table: { "/link-code": { status: 500, body: { error: { message: "boom" } } }, "/links": NO_LINKS } },
  settings: { view: "settings", table: { "/link-code": CODE, "/links": NO_LINKS } },
  dialog: { view: "dialog", table: {} },
};
const params = new URLSearchParams(window.location.search);
const scene = SCENES[params.get("scene") ?? ""];
if (scene === undefined) throw new Error("unknown ?scene=");
if (params.get("share") === "1") {
  Object.defineProperty(navigator, "share", { value: async () => undefined, configurable: true });
}

window.fetch = async (input: RequestInfo | URL): Promise<Response> => {
  const raw = input instanceof Request ? input.url : String(input);
  const pathname = new URL(raw, window.location.origin).pathname;
  if (pathname === "/api/csrf-token") return Response.json({ csrfToken: "shot" });
  const key = Object.keys(scene.table).find((k) => pathname.endsWith(k));
  const reply = key === undefined ? undefined : scene.table[key];
  if (reply === "pending") return new Promise<Response>(() => undefined);
  if (reply === undefined) return new Response(null, { status: 204 });
  return Response.json(reply.body, { status: reply.status });
};

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function View(): JSX.Element {
  if (scene.view === "dialog") {
    return <AddStudentDialog open onOpenChange={() => undefined} initialCode="ABC234" fromShare />;
  }
  return (
    <div className="lyc" style={{ minHeight: "100vh", padding: 32 }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        {scene.view === "card" ? <InviteParentCard studentId={STUDENT} /> : <LinkSection studentId={STUDENT} />}
      </div>
    </div>
  );
}

const mount = document.getElementById("root");
if (mount === null) throw new Error("no #root");
createRoot(mount).render(
  <QueryClientProvider client={client}>
    <Router>
      <View />
    </Router>
  </QueryClientProvider>,
);

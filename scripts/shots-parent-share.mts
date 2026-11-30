/**
 * Screenshots of "Show my parent" for the DESIGN.md §5 checklist in the PR. NOT shipped.
 *
 * @spec [owner brief "Build: 'Show my parent' share link" (Karl, 2026-11-30) §5; DESIGN.md §5]
 *       | @implemented [2026-11-30]
 *
 * plain English: serves the harness build from memory (the request path is a map key, never a
 * filesystem path — see scripts/shots-billing.mts for why) and photographs each scene.
 *
 *   pnpm exec vite build --config vite.shots-parent-share.config.ts
 *   pnpm exec tsx scripts/shots-parent-share.mts [outDir]
 */
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIR = path.join(ROOT, "dist/shots-parent-share");
const FONTS = path.join(ROOT, "client/public/fonts");
const OUT = process.argv[2] ?? "/tmp/shots-parent-share";
const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
};

async function load(dir: string, prefix: string, into: Map<string, Buffer>): Promise<void> {
  const walk = async (sub: string): Promise<void> => {
    for (const entry of await readdir(path.join(dir, sub), { withFileTypes: true })) {
      const rel = path.posix.join(sub, entry.name);
      if (entry.isDirectory()) await walk(rel);
      else into.set(`${prefix}/${rel}`, await readFile(path.join(dir, rel)));
    }
  };
  await walk("");
}

const BUILD = new Map<string, Buffer>();
await load(DIR, "", BUILD).catch(() => undefined);
await load(FONTS, "/fonts", BUILD).catch(() => undefined);
if (!BUILD.has("/index.html")) {
  throw new Error(`No harness build at ${DIR}. Run: pnpm exec vite build --config vite.shots-parent-share.config.ts`);
}
const server = createServer((req, res) => {
  const url = (req.url ?? "/").split("?")[0] ?? "/";
  const key = url === "/" ? "/index.html" : url;
  const body = BUILD.get(key);
  if (body === undefined) {
    res.writeHead(404).end("not found");
    return;
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(key)] ?? "application/octet-stream" });
  res.end(body);
});
await new Promise<void>((r) => server.listen(4603, () => r()));
await mkdir(OUT, { recursive: true });

const SHOTS: { name: string; query: string; width: number; height: number }[] = [
  { name: "01-dashboard-card", query: "scene=card", width: 1440, height: 520 },
  { name: "02-dashboard-card-phone-share-sheet", query: "scene=card&share=1", width: 390, height: 640 },
  { name: "03-dashboard-card-loading", query: "scene=card-loading", width: 1440, height: 420 },
  { name: "04-dashboard-card-error", query: "scene=card-error", width: 1440, height: 440 },
  { name: "05-settings-guardian", query: "scene=settings", width: 1440, height: 1300 },
  { name: "06-settings-guardian-phone", query: "scene=settings&share=1", width: 390, height: 1900 },
  { name: "07-guardian-dialog-prefilled", query: "scene=dialog", width: 1440, height: 820 },
];
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
  args: ["--no-sandbox", "--headless"],
});
const errors: string[] = [];
for (const shot of SHOTS) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height }, deviceScaleFactor: 2 });
  page.on("pageerror", (e) => errors.push(`${shot.name}: ${e.message}`));
  await page.goto(`http://127.0.0.1:4603/?${shot.query}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `${shot.name}.png`) });
  await page.close();
  process.stdout.write(`shot ${shot.name}\n`);
}
await browser.close();
server.close();
if (errors.length > 0) {
  process.stderr.write(`page errors:\n${errors.join("\n")}\n`);
  process.exit(1);
}

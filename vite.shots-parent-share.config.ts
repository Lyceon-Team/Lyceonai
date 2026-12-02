/**
 * Build for the "Show my parent" screenshot harness (`client/shots-parent-share`). NOT shipped.
 * Mirrors `vite.shots-billing.config.ts`. `fetch` is answered in the page (see main.tsx); the
 * components under the lens are the real ones from client/src.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
const r = (p: string): string => path.resolve(import.meta.dirname, p);
export default defineConfig({
  plugins: [react()],
  root: r("client/shots-parent-share"),
  resolve: {
    alias: [
      { find: "@shared", replacement: r("shared") },
      { find: "@lyceon/shared", replacement: r("packages/shared/src") },
      { find: "@assets", replacement: r("attached_assets") },
      { find: "@", replacement: r("client/src") },
    ],
  },
  build: { outDir: r("dist/shots-parent-share"), emptyOutDir: true },
});

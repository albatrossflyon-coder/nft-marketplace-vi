// Proof for CARD 1640: Vite resolves the react-router deep import that
// needed a Jest moduleNameMapper, while the deployment settings that
// Vercel and existing environment variables depend on are preserved.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { RouterProvider } from "react-router/dom";

const viteConfig = readFileSync(
  resolve(process.cwd(), "vite.config.mjs"),
  "utf8"
);

test("Vite replaces moduleNameMapper and preserves deployment settings", () => {
  expect(RouterProvider).toBeDefined();
  expect(viteConfig).toContain('envPrefix: ["VITE_", "REACT_APP_"]');
  expect(viteConfig).toContain('outDir: "build"');
});

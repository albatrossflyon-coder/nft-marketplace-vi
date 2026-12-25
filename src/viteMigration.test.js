// Proof for CARD 1640 rework: the Vite migration keeps the tooling the
// react-scripts setup provided (eslint, browserslist) and loads the CDN
// scripts before the app module in one place, and the jsdom test setup
// does not depend on a node: protocol import.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import packageJson from "../package.json";

const read = (name) => readFileSync(resolve(process.cwd(), name), "utf8");

test("the CDN scripts load from the head, before the app module", () => {
  const html = read("index.html");
  const head = html.slice(0, html.indexOf("</head>"));
  const body = html.slice(html.indexOf("<body"));
  const bootstrap = head.indexOf("bootstrap@5.0.2/dist/js/bootstrap.min.js");
  const jquery = head.indexOf("jquery-3.3.1.slim.min.js");
  const appModule = body.indexOf('type="module"');

  expect(bootstrap).toBeGreaterThan(-1);
  expect(jquery).toBeGreaterThan(-1);
  expect(appModule).toBeGreaterThan(-1);
  expect(body).not.toContain("bootstrap@5.0.2");
  expect(body).not.toContain("jquery-3.3.1");
});

test("the test setup stays jsdom-safe and the encoders are available", () => {
  const setup = read("src/setupTests.js");

  expect(setup).not.toMatch(/from\s+["']node:/);
  expect(setup).toContain("@testing-library/jest-dom");
  expect(typeof globalThis.TextEncoder).toBe("function");
  expect(typeof globalThis.TextDecoder).toBe("function");
});

test("the tooling config removed with react-scripts has a replacement", () => {
  expect(packageJson.browserslist.production.length).toBeGreaterThan(0);
  expect(packageJson.scripts.lint).toContain("eslint");
  expect(read("eslint.config.mjs")).toContain("eslint-plugin-react");
  expect(packageJson.devDependencies.eslint).toBeDefined();
});

// Proof for CARD 1657: the page must use one Bootstrap version.
// The app imports Bootstrap 5.0.2 in src/index.css, so CDN CSS for another
// version would override it and reintroduce conflicting styles.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (name) => readFileSync(resolve(process.cwd(), name), "utf8");

test("index.html does not load a duplicate Bootstrap CSS build", () => {
  const html = read("index.html");
  const bootstrapCssLinks = [...html.matchAll(/<link\b[^>]*href="([^"]+)"[^>]*>/gi)]
    .map((match) => match[1])
    .filter((href) => /bootstrap/i.test(href) && /\.css(?:[?#]|$)/i.test(href));

  expect(bootstrapCssLinks).toEqual([]);
});

test("every Bootstrap asset in the app uses the same version", () => {
  const html = read("index.html");
  const localCss = read("src/css/styles/bootstrap.min.css");
  const versions = new Set(
    [...html.matchAll(/bootstrap(?:@|\/)(\d+\.\d+\.\d+)/g)].map((match) => match[1])
  );
  const localVersion = localCss.match(/Bootstrap v(\d+\.\d+\.\d+)/);

  expect(localVersion).not.toBeNull();
  versions.add(localVersion[1]);

  expect([...versions]).toEqual(["5.0.2"]);
});

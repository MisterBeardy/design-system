// Bundles tests/fixtures/app.jsx into tests/.out/ with the components read
// straight from components/core/ (not dist), and writes the page that loads
// it with styles.css. Playwright runs this once before the specs
// (globalSetup); `node tests/build.mjs` builds it by hand to open in a browser.
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, ".out");

export const PAGE = pathToFileURL(join(out, "index.html")).href;

export default async function buildFixtures() {
  mkdirSync(out, { recursive: true });
  await build({
    entryPoints: [join(here, "fixtures", "app.jsx")],
    outfile: join(out, "app.js"),
    bundle: true,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"development"' },
    logLevel: "warning",
  });
  writeFileSync(
    join(out, "index.html"),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Component fixtures</title>
<link rel="stylesheet" href="../../styles.css">
<style>body { margin: 0; background: var(--bg); color: var(--text-ink); font: var(--type-body); }</style>
</head>
<body><div id="root"></div><script src="app.js"></script></body>
</html>
`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildFixtures();

#!/usr/bin/env node
// ds-check: counts the values an app hard-codes where the design system has a
// token, and fails when a count goes up.
//
//   npx ds-check                 check the current directory against ds-check.json
//   npx ds-check --update        write the current counts as the new baseline
//   npx ds-check --list colours  print every line with a hit of one kind
//   npx ds-check --list colours src/app   the same, for one folder
//
// It is a ratchet, not a gate: an app adopts it with whatever counts it has
// today, and from then on a pull request can lower a count but not raise it.
// A count that went down fails too, until --update records it, so the gain
// is locked in by the pull request that made it.
// The counts come from patterns, not a parser, so they are approximate. That
// is fine for a ratchet, which only needs the same answer for the same code.
//
// Four kinds are counted:
//   colours    #hex, rgb(), hsl(), oklch(), oklab() written out
//   palette    Tailwind palette classes (bg-slate-800, text-red-500)
//   fontSizes  font-size / fontSize with a number, text-[13px]
//   radii      border-radius / borderRadius with a number, rounded-[6px]
//
// Not counted: a custom property being defined (`--brand: #123456;` is a
// token, which is the point), comments, and anything switched off:
//   a line containing              ds-check-ignore
//   lines between                  ds-check-disable  and  ds-check-enable
//
// ds-check.json (all keys optional):
//   { "include": ["src", "app"], "ignore": ["src/legacy/"], "baseline": {...},
//     "files": {...} }
// `include` is what gets checked (default: everything); `baseline` and
// `files` are written by --update. Exit codes: 0 passed, 1 a count changed,
// 2 the check could not run. No dependencies.

import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { join, extname, relative, sep } from "node:path";

const KINDS = ["colours", "palette", "fontSizes", "radii"];
const HINT = {
  colours: "Use a colour token: var(--surface), var(--text-ink), var(--accent), var(--danger) … (guidelines/neutrals.md, accent.md, status.md, data.md).",
  palette: "Use the token-backed classes your Tailwind bridge defines (bg-surface, text-ink, border-border), not Tailwind's own palette (ADOPTING.md, step 5).",
  fontSizes: "Use a type token: font: var(--type-body), var(--type-row-label), var(--type-label) … (guidelines/type-scale.md).",
  radii: "Use a radius token: var(--radius-sm), var(--radius-md), var(--radius-card), var(--radius-pill) (guidelines/radius.md).",
};

const PALETTE = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const RULES = {
  colours: [
    /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b(?![\w-])/g,
    /\b(?:rgba?|hsla?|oklch|oklab)\(\s*[\d.]/g,
  ],
  palette: [
    new RegExp(`\\b(?:bg|text|border|ring|fill|stroke|from|to|via|divide|outline|decoration|shadow|accent|caret|placeholder)-(?:${PALETTE})-\\d{2,3}\\b`, "g"),
  ],
  fontSizes: [
    /font-size\s*:\s*[\d.]+(?:px|rem|em)/g,
    /fontSize\s*:\s*(?:["'`][\d.]+(?:px|rem|em)?["'`]|[\d.]+)/g,
    /\btext-\[[\d.]+(?:px|rem)\]/g,
  ],
  radii: [
    /border(?:-[a-z]+)*-radius\s*:\s*[\d.]+(?:px|rem)/g,
    /borderRadius\s*:\s*(?:["'`][\d.]+(?:px|rem)?["'`]|[\d.]+)/g,
    /\brounded(?:-[a-z]{1,2})?-\[[\d.]+(?:px|rem)\]/g,
  ],
};

const EXTENSIONS = new Set([".css", ".scss", ".tsx", ".jsx", ".ts", ".js", ".mjs", ".html", ".vue", ".svelte", ".astro", ".j2", ".jinja"]);
// Never an app's own styling: dependencies, build output, the design system's
// own files where an app vendors them, tests and generated assets.
const SKIP_DIRS = new Set(["node_modules", "vendor", "dist", "build", "out", "coverage", "public", "design-system", "__tests__", "ios", "android"]);
const SKIP_FILE = /\.(?:test|spec|min|d)\.[a-z]+$|\.stories\.[a-z]+$/;
const MAX_BYTES = 600_000;

function parseArgs(argv) {
  const opts = { update: false, list: null, config: "ds-check.json", dirs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--update") opts.update = true;
    else if (a === "--list") opts.list = argv[++i] ?? "";
    else if (a === "--config") opts.config = argv[++i] ?? fail("--config takes a file name.");
    else if (a === "--help" || a === "-h") opts.help = true;
    else if (a.startsWith("-")) fail(`Unknown option ${a}. Try --help.`);
    else opts.dirs.push(a);
  }
  if (opts.list != null && !KINDS.includes(opts.list)) fail(`--list takes one of: ${KINDS.join(", ")}.`);
  // The baseline always covers `include`, so a folder on the command line
  // can't write or be checked against a baseline that counted something else.
  if (opts.dirs.length && opts.list == null) fail('Folders on the command line only narrow --list. To change what is checked, set "include" in ds-check.json.');
  return opts;
}

function fail(message) {
  console.error(message);
  process.exit(2);
}

async function* walk(dir, root, ignore) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  entries.sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const path = join(dir, e.name);
    const rel = relative(root, path).split(sep).join("/");
    if (ignore.some((prefix) => rel === prefix || rel.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`))) continue;
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) yield* walk(path, root, ignore);
    } else if (e.isFile() && EXTENSIONS.has(extname(e.name)) && !SKIP_FILE.test(e.name)) {
      // Symbolic links are not followed, and a file that can't be read is skipped.
      const size = await stat(path).then((st) => st.size, () => Infinity);
      if (size <= MAX_BYTES) yield [path, rel];
    }
  }
}

// Blanks out comments but keeps every newline, so line numbers stay true.
function stripComments(src) {
  // A marker (ds-check-ignore …) is the one thing in a comment that is kept.
  const blank = (m) => m.replace(/ds-check-[a-z]+|[^\n]/g, (c) => (c.length > 1 ? c : " "));
  return src.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/<!--[\s\S]*?-->/g, blank).replace(/\{#[\s\S]*?#\}/g, blank);
}

function scan(src) {
  const hits = [];
  let off = false;
  const lines = stripComments(src).split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes("ds-check-disable")) off = true;
    if (line.includes("ds-check-enable")) { off = false; continue; }
    if (off || line.includes("ds-check-ignore")) continue;
    // An in-page link, an SVG reference and a character code all have a "#"
    // that isn't a colour.
    const t = line.trim()
      .replace(/&#\d+;|href=["'{`]+#[\w-]*|url\(#[\w-]*/g, " ")
      // A line comment: "//" at the start or after a space, then a space.
      // Anything else ("https://", "url(//cdn…)") is left in, which can only
      // count too much, never too little.
      .replace(/(^|\s)\/\/(?:\s.*)?$/, "$1")
      // A custom property being given its value is a token, in CSS
      // (--brand: #123456;) or in a style object ("--brand": "#123456").
      .replace(/--[\w-]+\s*:\s*[^;{}\]"'`]*;?/g, " ")
      .replace(/["']--[\w-]+["']\s*:\s*(["'`])[^"'`]*\1/g, " ");
    for (const kind of KINDS) {
      for (const re of RULES[kind]) {
        for (const _ of t.matchAll(re)) hits.push({ kind, line: i + 1, text: t.length > 110 ? `${t.slice(0, 107)}...` : t });
      }
    }
  }
  return hits;
}

// `ds-check --list colours | head` closes the pipe early; that isn't an error.
process.stdout.on("error", (e) => { if (e.code === "EPIPE") process.exit(0); else throw e; });

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  const source = (await readFile(new URL(import.meta.url), "utf8")).split("\n").slice(1);
  console.log(source.slice(0, source.findIndex((l) => !l.startsWith("//"))).map((l) => l.slice(3)).join("\n"));
  process.exit(0);
}

const root = process.cwd();
let config = {};
try {
  config = JSON.parse(await readFile(join(root, opts.config), "utf8"));
} catch (e) {
  if (e.code !== "ENOENT") fail(`Could not read ${opts.config}: ${e.message}`);
}
const dirs = opts.dirs.length ? opts.dirs : config.include?.length ? config.include : ["."];
for (const dir of dirs) {
  if (!(await stat(join(root, dir)).then((st) => st.isDirectory(), () => false))) fail(`ds-check: there is no folder "${dir}" here. Check "include" in ${opts.config}.`);
}
const ignore = (config.ignore ?? []).map((p) => p.replace(/^\.\//, ""));

const totals = Object.fromEntries(KINDS.map((k) => [k, 0]));
const files = {};
const seen = new Set();
for (const dir of dirs) {
  for await (const [path, rel] of walk(join(root, dir), root, ignore)) {
    // Overlapping folders in `include` must not count a file twice.
    if (seen.has(rel)) continue;
    seen.add(rel);
    const hits = scan(await readFile(path, "utf8").catch(() => ""));
    if (!hits.length) continue;
    const counts = {};
    let listed = 0;
    for (const h of hits) {
      counts[h.kind] = (counts[h.kind] ?? 0) + 1;
      totals[h.kind]++;
      // One line of output per source line, however many hits it has.
      if (opts.list === h.kind && listed !== h.line) { console.log(`${rel}:${h.line}  ${h.text}`); listed = h.line; }
    }
    files[rel] = counts;
  }
}
const scanned = seen.size;
if (opts.list) process.exit(0);
// A wrong `include` or a moved source folder must not read as "all clean".
if (!scanned) fail(`ds-check: no source files found in ${dirs.join(", ")}. Check "include" in ${opts.config}.`);

const pad = (n) => String(n).padStart(6);
const row = (kind) => {
  const was = config.baseline?.[kind];
  const delta = was == null ? "" : totals[kind] === was ? "  (no change)" : `  (was ${was}, ${totals[kind] > was ? "+" : ""}${totals[kind] - was})`;
  return `  ${kind.padEnd(10)}${pad(totals[kind])}${delta}`;
};
console.log(`ds-check: ${scanned} files\n${KINDS.map(row).join("\n")}`);

if (opts.update) {
  const next = { ...config, baseline: totals, files };
  await writeFile(join(root, opts.config), `${JSON.stringify(next, null, 2)}\n`);
  console.log(`\nWrote ${opts.config}.`);
  process.exit(0);
}

if (!config.baseline) {
  const worst = Object.entries(files).map(([f, c]) => [f, Object.values(c).reduce((a, b) => a + b, 0)]).sort((a, b) => b[1] - a[1]).slice(0, 10);
  if (worst.length) console.log(`\nMost hits:\n${worst.map(([f, n]) => `  ${pad(n)}  ${f}`).join("\n")}`);
  console.log(`\nNo baseline yet. Run "npx ds-check --update" and commit ${opts.config}.`);
  process.exit(0);
}

// A kind the baseline doesn't have (one added by a newer ds-check) is
// reported but not enforced until the next --update.
const enforced = KINDS.filter((k) => config.baseline[k] != null);
const up = enforced.filter((k) => totals[k] > config.baseline[k]);
const down = enforced.filter((k) => totals[k] < config.baseline[k]);
if (up.length) {
  console.error("");
  for (const kind of up) {
    console.error(`${kind}: ${totals[kind]}, up from ${config.baseline[kind]}.\n  ${HINT[kind]}`);
    const rose = Object.entries(files)
      .map(([f, c]) => [f, c[kind] ?? 0, config.files?.[f]?.[kind] ?? 0])
      .filter(([, now, was]) => now > was)
      .sort((a, b) => b[1] - b[2] - (a[1] - a[2]));
    for (const [f, now, was] of rose.slice(0, 15)) console.error(`  ${f}: ${was} to ${now}`);
    console.error(`  See them all: npx ds-check --list ${kind}`);
  }
  console.error(`\nds-check failed. Replace the new values with tokens. If one really has no token (a colour that is data, a brand asset), mark its line "ds-check-ignore" and say why.`);
  process.exit(1);
}
if (down.length) {
  console.error(`\nLower than the baseline: ${down.join(", ")}. Good. Run "npx ds-check --update" and commit ${opts.config} in this pull request, so the next one can't add them back.`);
  process.exit(1);
}

#!/usr/bin/env node
// ds-check: counts the values an app hard-codes where the design system has a
// token, and fails when a count goes up.
//
//   npx --no -- ds-check                 check the current directory against ds-check.json
//   npx --no -- ds-check --update        write the current counts as the new baseline
//   npx --no -- ds-check --list colours  print every line with a hit of one kind
//   npx --no -- ds-check --list colours src/app   the same, for one folder
//
// (--no keeps npx from fetching a package called "ds-check" from the public
// registry when this one isn't installed; with --no there, the "--" is what
// hands the flags to ds-check.)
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
// token, which is the point), comments, an issue number in a sentence
// ("fixed in #138", outside CSS files), and anything switched off:
//   a line containing              ds-check-ignore
//   lines between                  ds-check-disable  and  ds-check-enable
//
// ds-check.json (all keys optional):
//   { "include": ["src", "app"], "ignore": ["src/legacy/"], "baseline": {...},
//     "files": {...} }
// `include` is what gets checked (default: everything), folders or single
// files; `ignore` is paths and folders left out ("docs/", and "docs/**" means
// the same; no other wildcard). `baseline` and `files` are written by
// --update. Exit codes: 0 passed, 1 a count changed,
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

async function* walk(dir, root, ignored) {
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
    if (ignored(rel)) continue;
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) yield* walk(path, root, ignored);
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

// "#138" is a legal colour and, far more often outside a stylesheet, an issue
// number. A short all-digit "#" is read as a reference when it sits in a
// sentence: after a plain word ("fixed in #138") or in brackets of its own
// ("(#138)"). It is still a colour after "=", ",", a quote or a function's
// "(", anywhere in a declaration's value ("border: 1px solid #333",
// "background: url(a.png) no-repeat #333"), and after another colour or a
// length ("#fff #000", "0 2px #000"). So this stops counting prose, not
// styles; where it can't tell ("Note: fixed in #138" in JSX text) it counts.
const CSS_BEFORE_COLOUR = /^(?:#[\da-f]+|solid|dashed|dotted|double|groove|ridge|inset|outset|none|transparent|currentcolor|-?[\d.]+[a-z%]{0,4})$/i;
function isIssueRef(text, index, match) {
  if (!/^#\d{3,4}$/.test(match)) return false;
  const before = text.slice(0, index);
  const prev = before.trimEnd();
  if (!prev) return false;
  const last = prev[prev.length - 1];
  if (last === "(") return !/[\w-]$/.test(prev.slice(0, -1));
  if (before.length === prev.length) return false;
  // Inside "property: value", with nothing closing the value yet.
  if (/[\w-]\s*:[^;{}"'`<>]*$/.test(before)) return false;
  // The same in a style object, where the value is quoted:
  // { background: "url(a.png) no-repeat #333" }. Only for properties that
  // take a colour, or { label: "Fixed in #138" } would count again.
  if (/\b(?:background[\w-]*|border[\w-]*|outline[\w-]*|text-?decoration[\w-]*|(?:box|text)-?shadow|column-?rule[\w-]*|[\w-]*color|fill|stroke|filter)["']?\s*:\s*["'`][^"'`]*$/i.test(before)) return false;
  // Ending a declaration whose property is on an earlier line.
  if (/^\s*(?:!important\s*)?;/.test(text.slice(index + match.length))) return false;
  const word = prev.match(/#?[\w%.-]+$/)?.[0];
  return word != null && !CSS_BEFORE_COLOUR.test(word);
}

function scan(src, isStylesheet = false) {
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
        for (const m of t.matchAll(re)) {
          if (kind === "colours" && !isStylesheet && isIssueRef(t, m.index, m[0])) continue;
          hits.push({ kind, line: i + 1, text: t.length > 110 ? `${t.slice(0, 107)}...` : t });
        }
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
// An entry is a folder, or one file (an index.html beside src/).
const isFile = new Map();
for (const dir of dirs) {
  const st = await stat(join(root, dir)).catch(() => null);
  if (!st || !(st.isDirectory() || st.isFile())) fail(`ds-check: there is no folder or file "${dir}" here. Check "include" in ${opts.config}.`);
  if (st.isFile() && !EXTENSIONS.has(extname(dir))) fail(`ds-check: "${dir}" is not a kind of file ds-check reads (${[...EXTENSIONS].join(" ")}). Check "include" in ${opts.config}.`);
  if (st.isFile() && st.size > MAX_BYTES) fail(`ds-check: "${dir}" is over ${MAX_BYTES / 1000} kB, which ds-check takes for generated output and doesn't read. Check "include" in ${opts.config}.`);
  isFile.set(dir, st.isFile());
}
// `ignore` is path prefixes. "docs/**" and "docs/*" are accepted as "docs/";
// any other "*" would match nothing and say nothing, so it stops the run.
// "[", "]", "(" and ")" are ordinary here: route folders are named with them.
const ignore = (config.ignore ?? []).map((p) => p.replace(/^\.\//, "").replace(/\/\*{1,2}$/, "/"));
const wild = ignore.find((p) => p.includes("*"));
if (wild) fail(`ds-check: "ignore" takes folders and files, not patterns: "${wild}". Write the folder ("docs/") or the file's path. Check ${opts.config}.`);
const ignored = (rel) => ignore.some((prefix) => rel === prefix || rel.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`));

const totals = Object.fromEntries(KINDS.map((k) => [k, 0]));
const files = {};
const seen = new Set();
// A file named in `include` is read even where a walk would skip it (a
// *.test.* name, a public/ folder): naming it is asking for it.
async function* one(path, root) {
  const rel = relative(root, path).split(sep).join("/");
  if (!ignored(rel)) yield [path, rel];
}
for (const dir of dirs) {
  for await (const [path, rel] of isFile.get(dir) ? one(join(root, dir), root) : walk(join(root, dir), root, ignored)) {
    // Overlapping folders in `include` must not count a file twice.
    if (seen.has(rel)) continue;
    seen.add(rel);
    const hits = scan(await readFile(path, "utf8").catch(() => ""), /\.s?css$/.test(path));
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
  console.log(`\nNo baseline yet. Run "npx --no -- ds-check --update" and commit ${opts.config}.`);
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
    console.error(`  See them all: npx --no -- ds-check --list ${kind}`);
  }
  console.error(`\nds-check failed. Replace the new values with tokens. If one really has no token (a colour that is data, a brand asset), mark its line "ds-check-ignore" and say why.`);
  process.exit(1);
}
if (down.length) {
  console.error(`\nLower than the baseline: ${down.join(", ")}. Good. Run "npx --no -- ds-check --update" and commit ${opts.config} in this pull request, so the next one can't add them back.`);
  process.exit(1);
}

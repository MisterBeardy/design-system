#!/usr/bin/env node
// ds-vendor: copies the design system's stylesheets, fonts and icons into an
// app that can't install the package with npm (a Python app, a static site),
// and checks later that the copy is still what was copied.
//
//   npx --yes -p github:MisterBeardy/design-system#vX.Y.Z ds-vendor static/vendor/design-system
//   npx --yes -p github:MisterBeardy/design-system#vX.Y.Z ds-vendor static/vendor/design-system --icons check,close
//   npx --yes -p github:MisterBeardy/design-system#vX.Y.Z ds-vendor static/vendor/design-system --registry
//   npx --yes -p github:MisterBeardy/design-system#vX.Y.Z ds-vendor --check static/vendor/design-system
//
// The folder gets the same paths the package has, so the files find each
// other: styles.css, styles-without-fonts.css, every stylesheet they import
// (tokens/*.css, components/core/core.css) and fonts/. Each stylesheet starts
// with a line naming the version it came from.
//
// Icons: the ones already in <folder>/icons are refreshed, and --icons adds
// more by name ("--icons all" for every one). A first run without --icons
// copies none. To drop an icon, delete its file and run ds-vendor again.
//
// --registry also copies app-registry.js, for a page that works out an
// accent in the browser (accentCssFor). Once it is in the folder a later run
// refreshes it, like an icon.
//
// vendor.json, written beside the files, records the version and a hash of
// each file. Running ds-vendor again moves the folder to the version being
// run: files the system no longer has are removed, nothing else in the app is
// touched.
//
// --check is the CI step. It fails when:
//   - a file was edited by hand, or is missing;
//   - the folder holds a file ds-vendor didn't put there (dot-files excepted);
//   - the folder is at another version than the ds-vendor being run, so the
//     version in the CI command and the folder move together.
//
// Exit codes: 0 done or passed, 1 the check failed, 2 it could not run.
// No dependencies.

import { readFile, writeFile, readdir, mkdir, lstat, rm, realpath } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, resolve, relative, dirname, isAbsolute, sep, posix as posixPath } from "node:path";
import { fileURLToPath } from "node:url";

const PKG = fileURLToPath(new URL("..", import.meta.url));
const MANIFEST = "vendor.json";
const ENTRIES = ["styles.css", "styles-without-fonts.css"];
const REGISTRY = "app-registry.js";

function fail(message) {
  console.error(message);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { check: false, icons: null, registry: false, folder: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") opts.help = true;
    else if (a === "--check") opts.check = true;
    else if (a === "--registry") opts.registry = true;
    else if (a === "--icons") {
      const v = argv[++i];
      if (v == null || v.startsWith("--")) fail('--icons needs a list of names, like "--icons check,close", or "--icons all".');
      opts.icons = v.split(",").map((s) => s.trim().replace(/\.svg$/, "")).filter(Boolean);
    } else if (a.startsWith("-")) fail(`Unknown option ${a}. See ds-vendor --help.`);
    else if (opts.folder != null) fail(`One folder at a time: got "${opts.folder}" and "${a}".`);
    else opts.folder = a;
  }
  if (!opts.help && opts.folder == null) fail("Which folder? For example: ds-vendor static/vendor/design-system");
  if (opts.check && (opts.icons || opts.registry)) fail("--icons and --registry choose what to copy; they have no meaning with --check.");
  return opts;
}

const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const posix = (p) => p.split(sep).join("/");

async function exists(p) {
  try { return await lstat(p); } catch (e) { if (e.code === "ENOENT") return null; throw e; }
}

// Every form an @import takes: "x", 'x', url("x"), url(x).
function importsOf(css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)["']?/g)].map((m) => m[1]);
}

async function fromPackage(path) {
  try { return await readFile(join(PKG, path)); } catch (e) { fail(`Could not read ${path} from the design system package: ${e.message}`); }
}

// What the folder should hold for this version: path -> bytes.
async function produce(version, iconNames, registry) {
  const header = Buffer.from(`/* vendored from @misterbeardy/design-system v${version} — do not hand-edit; refresh with ds-vendor */\n`);
  const out = new Map();
  // The two entry points and every stylesheet they import, however deep.
  const css = new Map();
  const queue = [...ENTRIES];
  while (queue.length) {
    const p = queue.shift();
    if (css.has(p)) continue;
    const buf = await fromPackage(p);
    css.set(p, buf);
    for (const spec of importsOf(buf.toString("utf8"))) {
      const q = posix(relative(PKG, resolve(PKG, dirname(p), spec)));
      if (q.startsWith("..") || isAbsolute(q)) fail(`${p} imports ${spec}, which is outside the package.`);
      queue.push(q);
    }
  }
  for (const [p, buf] of css) out.set(p, Buffer.concat([header, buf]));
  if (registry) out.set(REGISTRY, Buffer.concat([header, await fromPackage(REGISTRY)]));
  for (const f of (await readdir(join(PKG, "fonts"))).filter((f) => !f.startsWith("."))) out.set(`fonts/${f}`, await fromPackage(`fonts/${f}`));
  for (const name of iconNames) out.set(`icons/${name}.svg`, await fromPackage(`icons/${name}.svg`));
  return out;
}

async function packageIcons() {
  return (await readdir(join(PKG, "icons"))).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)).sort();
}

// Every file under the folder, as posix paths. Dot-files (.DS_Store) and the
// manifest are not the system's and are left alone.
async function listFolder(root) {
  const found = [];
  async function walk(dir) {
    for (const name of (await readdir(dir)).sort()) {
      if (name.startsWith(".")) continue;
      const full = join(dir, name);
      const st = await lstat(full);
      if (st.isDirectory()) await walk(full);
      else {
        const p = posix(relative(root, full));
        if (p !== MANIFEST) found.push({ path: p, link: st.isSymbolicLink() });
      }
    }
  }
  if (await exists(root)) await walk(root);
  return found;
}

// A path from vendor.json, which anyone can edit. It must be written the way
// ds-vendor writes one ("tokens/colors.css": no "..", no "./", no "//", no
// backslash, no dot-file) and stay inside the folder.
function inside(root, p) {
  if (typeof p !== "string" || !p || isAbsolute(p) || p.includes("\\") || posixPath.normalize(p) !== p) return null;
  if (p.split("/").some((part) => part === "" || part.startsWith("."))) return null;
  const full = resolve(root, p);
  const rel = relative(root, full);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? full : null;
}

// The same question asked of the disk, links followed: is this file's folder
// really under the root? Asked before anything is deleted.
async function reallyInside(root, full) {
  try {
    const rel = relative(await realpath(root), await realpath(dirname(full)));
    return !rel.startsWith("..") && !isAbsolute(rel);
  } catch { return false; }
}

async function readManifest(root) {
  let text;
  try { text = await readFile(join(root, MANIFEST), "utf8"); } catch (e) { if (e.code === "ENOENT") return null; throw e; }
  let m;
  try { m = JSON.parse(text); } catch (e) { fail(`${join(root, MANIFEST)} is not valid JSON: ${e.message}`); }
  if (!m || typeof m !== "object" || typeof m.files !== "object" || m.files == null) fail(`${join(root, MANIFEST)} has no "files". Run ds-vendor on the folder again to rewrite it.`);
  for (const p of Object.keys(m.files)) {
    if (!inside(root, p)) fail(`${join(root, MANIFEST)} lists "${p}", which is not a path ds-vendor writes. Nothing was changed.`);
  }
  return m;
}

// Anything unforeseen (no permission, a full disk, a folder where a file goes)
// is "could not run", never "the check failed".
process.on("uncaughtException", (e) => fail(`ds-vendor could not finish: ${e.message}`));
process.on("unhandledRejection", (e) => fail(`ds-vendor could not finish: ${e?.message ?? e}`));

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  const source = (await readFile(new URL(import.meta.url), "utf8")).split("\n").slice(1);
  console.log(source.slice(0, source.findIndex((l) => !l.startsWith("//"))).map((l) => l.slice(3)).join("\n"));
  process.exit(0);
}

const pkg = JSON.parse((await fromPackage("package.json")).toString("utf8"));
const root = resolve(process.cwd(), opts.folder);
const shown = opts.folder.replace(/[\\/]+$/, "");
const rootStat = await exists(root);
if (rootStat && !rootStat.isDirectory()) fail(`${shown} is not a folder.`);
if (opts.check && !rootStat) fail(`There is no folder ${shown}.`);
const available = await packageIcons();
const iconsIn = (paths) => paths.filter((p) => /^icons\/[^/]+\.svg$/.test(p)).map((p) => p.slice(6, -4));

if (opts.check) {
  const manifest = await readManifest(root);
  if (!manifest) {
    console.error(`${shown} has no ${MANIFEST}, so there is nothing to check it against. Run ds-vendor on it once: that refreshes the files and writes ${MANIFEST}.`);
    process.exit(1);
  }
  const problems = [];
  const listed = manifest.files;
  const present = await listFolder(root);
  const presentPaths = new Set(present.map((f) => f.path));
  for (const f of present) {
    if (f.link) problems.push(`${f.path} is a link, not a file`);
    else if (!(f.path in listed)) problems.push(`${f.path} is not from the design system (ds-vendor didn't put it here)`);
    else if (sha(await readFile(join(root, f.path))) !== listed[f.path]) problems.push(`${f.path} was edited after it was copied`);
  }
  for (const p of Object.keys(listed)) if (!presentPaths.has(p)) problems.push(`${p} is missing`);
  if (manifest.version !== pkg.version) {
    problems.push(`the folder is at v${manifest.version} and this ds-vendor is v${pkg.version}: run ds-vendor on the folder, or change the version in the command, so the two match`);
  } else {
    // Same version: the manifest itself must be what this version writes.
    const names = iconsIn(Object.keys(listed));
    const unknown = names.filter((n) => !available.includes(n));
    for (const n of unknown) problems.push(`icons/${n}.svg is not an icon of v${pkg.version}`);
    const want = await produce(pkg.version, names.filter((n) => available.includes(n)), Object.hasOwn(listed, REGISTRY));
    for (const [p, buf] of want) {
      if (!(p in listed)) problems.push(`${p} is part of v${pkg.version} and ${MANIFEST} doesn't list it`);
      else if (listed[p] !== sha(buf)) problems.push(`${p} in ${MANIFEST} is not v${pkg.version}'s file`);
    }
    for (const p of Object.keys(listed)) if (!want.has(p) && !/^icons\/[^/]+\.svg$/.test(p)) problems.push(`${p} is not part of v${pkg.version}`);
  }
  if (problems.length) {
    console.error(`ds-vendor --check ${shown}: ${problems.length} problem${problems.length === 1 ? "" : "s"}`);
    for (const p of [...new Set(problems)]) console.error(`  ${p}`);
    console.error(`\nThe folder is a copy: change the design system, not the copy. To put it right, run ds-vendor on it again.`);
    process.exit(1);
  }
  console.log(`ds-vendor --check ${shown}: ${Object.keys(listed).length} files, all as copied from v${pkg.version}.`);
  process.exit(0);
}

// Copy.
const before = await readManifest(root);
const present = await listFolder(root);
for (const f of present) if (f.link) fail(`${join(shown, f.path)} is a link. ds-vendor writes real files; remove the link and run it again.`);

const kept = iconsIn(present.map((f) => f.path));
const asked = opts.icons ?? [];
const wanted = asked.includes("all") ? available : [...new Set([...kept, ...asked])].sort();
const badAsked = asked.filter((n) => n !== "all" && !available.includes(n));
if (badAsked.length) fail(`No icon called ${badAsked.map((n) => `"${n}"`).join(", ")} in v${pkg.version}. The icons are: ${available.join(", ")}.`);
const badKept = kept.filter((n) => !available.includes(n));
if (badKept.length) {
  fail(`${badKept.map((n) => join(shown, "icons", `${n}.svg`)).join(", ")} ${badKept.length === 1 ? "is" : "are"} not in v${pkg.version} of the design system. ` +
    `If it is the app's own icon, keep it outside this folder; if the system renamed it, delete it and name the new one with --icons. Nothing was changed.`);
}

const want = await produce(pkg.version, wanted, opts.registry || present.some((f) => f.path === REGISTRY));
// First, what an earlier version put here and this one doesn't have. A disk
// that ignores case would otherwise lose a file the system only re-cased.
const wantedLower = new Set([...want.keys()].map((p) => p.toLowerCase()));
const removed = [];
for (const p of Object.keys(before?.files ?? {})) {
  if (wantedLower.has(p.toLowerCase())) continue;
  const full = inside(root, p);
  const st = full && await exists(full);
  if (!st || st.isDirectory()) continue;
  if (!(await reallyInside(root, full))) fail(`${join(shown, p)} is reached through a link that leaves the folder. Nothing was changed.`);
  await rm(full);
  removed.push(p);
}
const files = {};
let written = 0;
for (const p of [...want.keys()].sort()) {
  const buf = want.get(p);
  files[p] = sha(buf);
  const full = join(root, p);
  const st = await exists(full);
  if (st && st.isFile() && sha(await readFile(full)) === files[p]) continue;
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, buf);
  written++;
}
const manifestText = JSON.stringify({ package: pkg.name, version: pkg.version, files }, null, 2) + "\n";
const manifestPath = join(root, MANIFEST);
if (!(await exists(manifestPath)) || (await readFile(manifestPath, "utf8")) !== manifestText) await writeFile(manifestPath, manifestText);

const extras = (await listFolder(root)).filter((f) => !(f.path in files)).map((f) => f.path);
const from = before?.version && before.version !== pkg.version ? ` (was v${before.version})` : "";
console.log(`${shown}: design system v${pkg.version}${from}, ${want.size} files, ${written} written, ${removed.length} removed, ${wanted.length} icon${wanted.length === 1 ? "" : "s"}.`);
for (const p of removed) console.log(`  removed ${p}`);
if (extras.length) {
  console.log(`\nThese files are in the folder and are not the design system's, so --check will fail until they move out:`);
  for (const p of extras) console.log(`  ${p}`);
}

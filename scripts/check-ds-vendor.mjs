// Runs bin/ds-vendor.mjs against throwaway folders, so the copy the no-npm
// apps depend on, and the check their CI runs on it, can't quietly go wrong.
//
// Runs as part of `npm run check`. Node built-ins only: that job doesn't install.

import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, symlink } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const bin = join(root, "bin/ds-vendor.mjs");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const dir = await mkdtemp(join(tmpdir(), "ds-vendor-"));
const run = (...args) => spawnSync(process.execPath, [bin, ...args], { cwd: dir, encoding: "utf8" });
const failures = [];
const expect = (ok, what) => { if (!ok) failures.push(what); };
const read = (p) => readFile(join(dir, p), "utf8");
const manifest = async (f) => JSON.parse(await read(`${f}/vendor.json`));

async function snapshot(folder) {
  const out = {};
  async function walk(d) {
    for (const e of await readdir(join(dir, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) await walk(p);
      else out[p] = createHash("sha256").update(await readFile(join(dir, p))).digest("hex");
    }
  }
  await walk(folder);
  return JSON.stringify(out);
}

try {
  expect(pkg.bin?.["ds-vendor"] && existsSync(join(root, pkg.bin["ds-vendor"])), 'package.json "bin" has ds-vendor, pointing at a file that exists');

  // A first copy.
  let r = run("v", "--icons", "check,close.svg");
  expect(r.status === 0, `a first copy exits 0 (got ${r.status}: ${r.stderr})`);
  const m = await manifest("v");
  const paths = Object.keys(m.files);
  expect(m.version === pkg.version && m.package === pkg.name, "vendor.json names the package and its version");
  for (const p of ["styles.css", "styles-without-fonts.css", "tokens/colors.css", "tokens/fonts.css", "tokens/density.css", "components/core/core.css", "fonts/space-grotesk-latin.woff2", "fonts/OFL-SpaceGrotesk.txt", "icons/check.svg", "icons/close.svg"]) {
    expect(paths.includes(p) && existsSync(join(dir, "v", p)), `${p} is copied and listed`);
  }
  expect(paths.filter((p) => p.startsWith("icons/")).length === 2, "only the icons asked for are copied");
  expect(!paths.includes("vendor.json"), "vendor.json doesn't list itself");
  expect(JSON.stringify(paths) === JSON.stringify([...paths].sort()), "vendor.json lists files in order");
  const styles = await read("v/styles.css");
  expect(styles.startsWith(`/* vendored from @misterbeardy/design-system v${pkg.version} — do not hand-edit; refresh with ds-vendor */\n`), "a stylesheet starts with the version line");
  expect(styles.slice(styles.indexOf("\n") + 1) === readFileSync(join(root, "styles.css"), "utf8"), "after that line a stylesheet is the package's file, byte for byte");
  expect((await readFile(join(dir, "v/fonts/space-grotesk-latin.woff2"))).equals(readFileSync(join(root, "fonts/space-grotesk-latin.woff2"))), "a font is copied byte for byte");
  // Every stylesheet carries the line, and everything a stylesheet points at came along.
  for (const p of paths.filter((p) => p.endsWith(".css"))) {
    const text = await read(`v/${p}`);
    expect(text.startsWith(`/* vendored from @misterbeardy/design-system v${pkg.version} `), `${p} starts with the version line`);
    const refs = [...text.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)|url\(\s*["']?([^"')]+)/g)].map((x) => x[1] ?? x[2]).filter((u) => !/^(data:|https?:|#)/.test(u));
    for (const u of refs) expect(existsSync(join(dir, "v", dirname(p), u)), `${u}, which ${p} points at, is in the folder`);
  }

  r = run("--check", "v");
  expect(r.status === 0, `--check passes on a fresh copy (got ${r.status}: ${r.stderr})`);

  // Running it again changes nothing, and keeps the icons without being told.
  const first = await snapshot("v");
  r = run("v");
  expect(r.status === 0 && (await snapshot("v")) === first, "a second run leaves every byte as it was");
  expect(/ 0 written/.test(r.stdout), "a second run reports nothing written");

  // --check catches each kind of drift.
  await writeFile(join(dir, "v/tokens/colors.css"), (await read("v/tokens/colors.css")) + "\n:root { --accent: red; }\n");
  r = run("--check", "v");
  expect(r.status === 1 && /tokens\/colors\.css was edited/.test(r.stderr), "--check fails on a hand-edited file and names it");
  r = run("v");
  expect(r.status === 0 && run("--check", "v").status === 0, "running ds-vendor again puts an edited file right");

  await rm(join(dir, "v/components/core/core.css"));
  r = run("--check", "v");
  expect(r.status === 1 && /core\.css is missing/.test(r.stderr), "--check fails on a missing file");
  run("v");

  await writeFile(join(dir, "v/mine.css"), ".x{}\n");
  r = run("--check", "v");
  expect(r.status === 1 && /mine\.css is not from the design system/.test(r.stderr), "--check fails on a file that isn't the system's");
  r = run("v");
  expect(r.status === 0 && /mine\.css/.test(r.stdout), "a copy leaves such a file alone and says --check will fail on it");
  await rm(join(dir, "v/mine.css"));

  await writeFile(join(dir, "v/.DS_Store"), "x");
  expect(run("--check", "v").status === 0, "--check ignores dot-files");
  await rm(join(dir, "v/.DS_Store"));

  // Another version: the check fails, the copy moves the folder and removes what is gone.
  const old = await manifest("v");
  old.version = "0.0.1";
  old.files["tokens/gone.css"] = "0".repeat(64);
  await writeFile(join(dir, "v/tokens/gone.css"), "/* old */\n");
  await writeFile(join(dir, "v/vendor.json"), JSON.stringify(old, null, 2) + "\n");
  r = run("--check", "v");
  expect(r.status === 1 && /is at v0\.0\.1 and this ds-vendor is v/.test(r.stderr), "--check fails when the folder is at another version");
  r = run("v");
  expect(r.status === 0 && !existsSync(join(dir, "v/tokens/gone.css")) && /removed tokens\/gone\.css/.test(r.stdout), "a refresh removes a file the earlier version listed and this one doesn't have");
  expect((await snapshot("v")) === first, "after the refresh the folder is exactly the fresh copy");

  // The manifest must be this version's, not just agree with the files.
  const forged = await manifest("v");
  const edited = (await read("v/tokens/spacing.css")) + "\n/* edited */\n";
  await writeFile(join(dir, "v/tokens/spacing.css"), edited);
  forged.files["tokens/spacing.css"] = createHash("sha256").update(edited).digest("hex");
  await writeFile(join(dir, "v/vendor.json"), JSON.stringify(forged, null, 2) + "\n");
  r = run("--check", "v");
  expect(r.status === 1 && /tokens\/spacing\.css in vendor\.json is not v/.test(r.stderr), "--check fails when a file and vendor.json were edited together");
  run("v");

  // Dropping an icon: delete it and run again.
  await rm(join(dir, "v/icons/close.svg"));
  r = run("v");
  expect(r.status === 0 && !("icons/close.svg" in (await manifest("v")).files) && run("--check", "v").status === 0, "a deleted icon stays deleted after a refresh");

  // A folder made by hand before ds-vendor existed: no vendor.json, an older header, its own icon set.
  await mkdir(join(dir, "hand/tokens"), { recursive: true });
  await mkdir(join(dir, "hand/icons"));
  await writeFile(join(dir, "hand/styles.css"), "/* vendored from @misterbeardy/design-system v1.3.0 — do not hand-edit; refresh from the repo */\n@import \"./tokens/colors.css\";\n");
  await writeFile(join(dir, "hand/tokens/colors.css"), "/* old */\n");
  await writeFile(join(dir, "hand/icons/search.svg"), "<svg/>");
  expect(run("--check", "hand").status === 1, "--check fails on a folder with no vendor.json");
  r = run("hand");
  const hm = await manifest("hand");
  expect(r.status === 0 && "icons/search.svg" in hm.files && Object.keys(hm.files).filter((p) => p.startsWith("icons/")).length === 1, "a hand-made folder is refreshed and keeps the icons it had");
  expect(run("--check", "hand").status === 0, "and then passes --check");

  // The registry comes only when asked for, then stays.
  expect(!existsSync(join(dir, "v/app-registry.js")), "app-registry.js is not copied unless asked for");
  r = run("reg", "--registry");
  const regText = await read("reg/app-registry.js");
  expect(r.status === 0 && regText.startsWith("/* vendored from @misterbeardy/design-system v") && regText.slice(regText.indexOf("\n") + 1) === readFileSync(join(root, "app-registry.js"), "utf8"), "--registry copies app-registry.js under the version line");
  const reg = await import(join(dir, "reg/app-registry.js"));
  expect(typeof reg.accentCssFor === "function" && reg.accentCssFor("idrovewhere").includes("--accent"), "the copied registry still loads and answers");
  expect(run("--check", "reg").status === 0, "--check passes with the registry in the folder");
  await writeFile(join(dir, "reg/app-registry.js"), regText.replace("256", "12"));
  expect(run("--check", "reg").status === 1, "--check fails on an edited registry");
  r = run("reg");
  expect(r.status === 0 && (await read("reg/app-registry.js")) === regText, "a later run refreshes the registry without being told");

  // --icons all, and names that don't exist.
  r = run("all", "--icons", "all");
  const iconCount = (await readdir(join(root, "icons"))).filter((f) => f.endsWith(".svg")).length;
  expect(r.status === 0 && (await readdir(join(dir, "all/icons"))).length === iconCount, "--icons all copies every icon");
  r = run("bad", "--icons", "check,../tokens/colors");
  expect(r.status === 2 && /No icon called "\.\.\/tokens\/colors"/.test(r.stderr) && !existsSync(join(dir, "bad")), "an unknown icon name exits 2 and writes nothing");
  await writeFile(join(dir, "hand/icons/our-logo.svg"), "<svg/>");
  const handBefore = await snapshot("hand");
  r = run("hand");
  expect(r.status === 2 && /our-logo\.svg is not in v/.test(r.stderr) && (await snapshot("hand")) === handBefore, "an icon in the folder that isn't the system's exits 2 and changes nothing");

  // vendor.json is the app's file: a path in it never reaches outside the folder.
  await writeFile(join(dir, "outside.txt"), "keep me\n");
  const evil = await manifest("all");
  evil.files["../outside.txt"] = "0".repeat(64);
  await writeFile(join(dir, "all/vendor.json"), JSON.stringify(evil, null, 2) + "\n");
  r = run("all");
  expect(r.status === 2 && existsSync(join(dir, "outside.txt")), "a vendor.json path outside the folder exits 2 and deletes nothing");
  expect(run("--check", "all").status === 2, "and --check refuses it too");

  // Nor may it name a dot-file, or a file the long way round: those are how a
  // refresh could be made to delete something it shouldn't.
  await mkdir(join(dir, "victim"));
  await writeFile(join(dir, "victim/precious.txt"), "keep me\n");
  for (const [key, why] of [[".cache/precious.txt", "a dot-folder"], ["./styles.css", "a ./ path"], ["tokens//colors.css", "a doubled slash"], ["tokens\\colors.css", "a backslash"], ["/etc/hosts", "an absolute path"]]) {
    run("g");
    await symlink(join(dir, "victim"), join(dir, "g/.cache")).catch(() => {});
    const gm = await manifest("g");
    gm.files[key] = "0".repeat(64);
    await writeFile(join(dir, "g/vendor.json"), JSON.stringify(gm, null, 2) + "\n");
    r = run("g");
    expect(r.status === 2 && existsSync(join(dir, "victim/precious.txt")) && existsSync(join(dir, "g/styles.css")) && existsSync(join(dir, "g/tokens/colors.css")), `vendor.json naming ${why} exits 2 and deletes nothing`);
    await rm(join(dir, "g/vendor.json"));
  }
  // A listed file reached through a linked folder that leaves the root.
  await rm(join(dir, "g"), { recursive: true });
  run("g");
  await symlink(join(dir, "victim"), join(dir, "g/extra"));
  const lm = await manifest("g");
  lm.files["extra/precious.txt"] = "0".repeat(64);
  await writeFile(join(dir, "g/vendor.json"), JSON.stringify(lm, null, 2) + "\n");
  r = run("g");
  expect(r.status === 2 && existsSync(join(dir, "victim/precious.txt")), "a listed file behind a link out of the folder exits 2 and is not deleted");

  // A listed, correctly hashed file under icons/ that is no icon doesn't get past --check.
  run("i", "--icons", "check");
  const im = await manifest("i");
  await writeFile(join(dir, "i/icons/hack.css"), ":root{--accent:red}\n");
  im.files["icons/hack.css"] = createHash("sha256").update(":root{--accent:red}\n").digest("hex");
  await writeFile(join(dir, "i/vendor.json"), JSON.stringify(im, null, 2) + "\n");
  r = run("--check", "i");
  expect(r.status === 1 && /icons\/hack\.css is not part of v/.test(r.stderr), "--check fails on a listed file under icons/ that isn't an icon");

  // Could not run is 2, never 1.
  await writeFile(join(dir, "f.txt"), "x");
  expect(run("f.txt").status === 2 && run("--check", "f.txt").status === 2, "a folder argument that is a file exits 2");
  expect(run("--check", "nowhere").status === 2, "--check on a folder that isn't there exits 2");

  // Links are not files.
  await rm(join(dir, "v/tokens/motion.css"));
  await symlink(join(root, "tokens/motion.css"), join(dir, "v/tokens/motion.css"));
  expect(run("--check", "v").status === 1, "--check fails on a link in place of a file");
  expect(run("v").status === 2, "a copy refuses to write through a link");

  // Usage.
  expect(run().status === 2, "no folder exits 2");
  expect(run("--nope", "v").status === 2, "an unknown option exits 2");
  expect(run("--check", "v", "--icons", "check").status === 2, "--icons with --check exits 2");
  r = run("--help");
  expect(r.status === 0 && /ds-vendor --check/.test(r.stdout), "--help prints the usage");
} finally {
  await rm(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`ds-vendor: ${failures.length} check${failures.length === 1 ? "" : "s"} failed`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log("ds-vendor: copies, refreshes and checks as documented.");

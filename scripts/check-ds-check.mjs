// Runs bin/ds-check.mjs against a throwaway app, so the ratchet that every
// app's CI depends on can't quietly stop catching things.
//
// Runs as part of `npm run check`.

import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const bin = fileURLToPath(new URL("../bin/ds-check.mjs", import.meta.url));
const dir = await mkdtemp(join(tmpdir(), "ds-check-"));
const run = (...args) => spawnSync(process.execPath, [bin, ...args], { cwd: dir, encoding: "utf8" });
const failures = [];
const expect = (ok, what) => { if (!ok) failures.push(what); };

try {
  await mkdir(join(dir, "src"));
  await mkdir(join(dir, "node_modules/x"), { recursive: true });
  await writeFile(join(dir, "node_modules/x/x.css"), ".x { color: #ff0000; }\n");
  await writeFile(join(dir, "src/app.css"), [
    ":root {",
    "  --brand: #123456;", // a token being defined: not counted
    "}",
    "/* a comment with #abcdef and font-size: 12px */",
    "/* Kit colours are marked ds-check-ignore,",
    "   as in #ff00ff */", // the rest of a comment that holds a marker: not counted
    ".f { color: red; } // was #1f2937", // a trailing comment: not counted
    ".g { background: url(//cdn.example/a.png), #ff0000; }", // 1 colour: that "//" is no comment
    ":root { --one: #111111; --two: #222222; }", // tokens on one line: not counted
    ".a { color: #ff0000; background: rgb(0 0 0 / 0.5); }", // 2 colours
    ".b { font-size: 13px; border-radius: 6px; }", // 1 font size, 1 radius
    ".c { color: var(--text-ink); border-radius: var(--radius-md); }",
    ".d { color: #00ff00; } /* ds-check-ignore: a data colour */",
    "/* ds-check-disable */",
    ".e { color: #0000ff; font-size: 20px; }",
    "/* ds-check-enable */",
    "",
  ].join("\n"));
  await writeFile(join(dir, "src/page.tsx"), [
    'export const P = () => <a href="#top" className="[--gap:4px] bg-slate-800 text-[13px] rounded-[6px] bg-surface">',
    "  <span style={{ fontSize: 14, borderRadius: 8, color: \"#333\", \"--tint\": \"#444444\" }} /></a>;",
    "",
  ].join("\n"));

  await symlink(join(dir, "nowhere.css"), join(dir, "src/broken.css")); // must not crash the run

  let r = run();
  expect(r.status === 0 && /No baseline yet/.test(r.stdout), "without a baseline it reports and passes");
  expect(/colours\s+4\b/.test(r.stdout), `counts 4 colours (got: ${r.stdout.match(/colours.*/)?.[0]})`);
  expect(/palette\s+1\b/.test(r.stdout), `counts 1 palette class (got: ${r.stdout.match(/palette.*/)?.[0]})`);
  expect(/fontSizes\s+3\b/.test(r.stdout), `counts 3 font sizes (got: ${r.stdout.match(/fontSizes.*/)?.[0]})`);
  expect(/radii\s+3\b/.test(r.stdout), `counts 3 radii (got: ${r.stdout.match(/radii.*/)?.[0]})`);

  r = run("--update");
  const saved = JSON.parse(await readFile(join(dir, "ds-check.json"), "utf8"));
  expect(r.status === 0 && saved.baseline?.colours === 4, "--update writes the baseline");

  r = run();
  expect(r.status === 0, "passes when nothing changed");

  await writeFile(join(dir, "src/new.css"), ".n { color: #abcdef; }\n");
  r = run();
  expect(r.status === 1 && /src\/new\.css: 0 to 1/.test(r.stderr), "fails and names the file when a count goes up");

  r = run("--list", "colours");
  expect(/src\/new\.css:1\s.*#abcdef/.test(r.stdout), "--list prints file, line and the source line");

  await rm(join(dir, "src/new.css"));
  await writeFile(join(dir, "src/page.tsx"), "export const P = () => null;\n");
  r = run();
  expect(r.status === 1 && /Lower than the baseline/.test(r.stderr), "fails when a count went down and the baseline wasn't updated");
  r = run("--update");
  r = run();
  expect(r.status === 0, "passes again once the lower baseline is written");

  r = run("src");
  expect(r.status === 2, "refuses folders on the command line outside --list");
  await writeFile(join(dir, "ds-check.json"), JSON.stringify({ include: ["nope"], baseline: { colours: 9 } }));
  r = run();
  expect(r.status === 2, "a folder in include that doesn't exist is an error, not a pass");
  r = run("--list");
  expect(r.status === 2, "--list without a kind is an error");
} finally {
  await rm(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`ds-check self-test failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("ds-check counts, ratchets and reports as documented.");

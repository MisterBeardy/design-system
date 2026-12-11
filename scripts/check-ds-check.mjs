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

  // An issue number in a sentence is not a colour (#165); a short all-digit
  // colour in a style still is.
  await rm(join(dir, "ds-check.json"));
  await rm(join(dir, "src"), { recursive: true });
  await mkdir(join(dir, "src"));
  await writeFile(join(dir, "src/notes.ts"), [
    'export const a = "Fixed in #138, and again (#1390)";', // 0
    "export const b = <p title=\"Fleet renewal (#643) drives every pass\">see #250</p>;", // 0
    'export const c = { color: "#333", border: "1px solid #999", shadow: "0 1px 2px #000" };', // 3
    'export const d = `linear-gradient(#111, #222)`;', // 2
    'export const e = { fill: "#250" };', // 1: a whole quoted value is a colour
    'export const f = "see #abc and #12345678";', // 2: letters, or eight digits, are never an issue number
    "export const g = css`background: url(a.png) no-repeat #333; border-color: #fff #000; outline: 2px auto #111;`;", // 4: anywhere in a value
    "export const h = css`box-shadow: 0 0 2pt #000`;", // 1: after a length in any unit
    'export const i = { background: "url(a.png) no-repeat #333", textDecoration: "underline #444", "border-color": `red #555`, label: "Fixed in #138" };', // 3: a quoted value of a property that takes a colour
    "",
  ].join("\n"));
  await writeFile(join(dir, "src/card.vue"), [
    "<template><p>Fixed in #138</p></template>", // 0
    "<style>",
    ".a { text-decoration: underline #333; }", // 1
    ".b {",
    "  background:",
    "    center / cover #222;", // 1: the value of a declaration that began on the line before
    "}",
    "</style>",
    "",
  ].join("\n"));
  await writeFile(join(dir, "src/sheet.css"), ".a::after { content: \"see #138\"; } .b { border: 1px solid #333; }\n"); // 2: a stylesheet is counted as before
  r = run();
  expect(/colours\s+20\b/.test(r.stdout), `an issue number in a sentence isn't a colour, a short colour in a style is (want 20, got: ${r.stdout.match(/colours.*/)?.[0]})`);

  // `include` takes a single file (#165).
  await writeFile(join(dir, "index.html"), '<p style="color: #ff0000">x</p>\n');
  await writeFile(join(dir, "notes.txt"), "#ff0000\n");
  await writeFile(join(dir, "ds-check.json"), JSON.stringify({ include: ["src", "index.html"] }));
  r = run();
  expect(r.status === 0 && /4 files/.test(r.stdout) && /colours\s+21\b/.test(r.stdout), `a file in include is checked (got: ${r.stdout.split("\n").slice(0, 2).join(" ")} ${r.stderr})`);
  await writeFile(join(dir, "ds-check.json"), JSON.stringify({ include: ["src", "notes.txt"] }));
  r = run();
  expect(r.status === 2 && /not a kind of file/.test(r.stderr), "a file in include that ds-check can't read is an error");

  // `ignore`: "folder/**" means the folder; any other wildcard is an error (#165).
  await mkdir(join(dir, "docs"));
  await writeFile(join(dir, "docs/mock.html"), '<p style="color: #00ff00">x</p>\n');
  await writeFile(join(dir, "ds-check.json"), JSON.stringify({ ignore: ["docs/**", "./index.html"] }));
  r = run();
  expect(r.status === 0 && /colours\s+20\b/.test(r.stdout), `"docs/**" in ignore leaves the folder out, and ignore covers a file too (got: ${r.stdout.match(/colours.*/)?.[0]} ${r.stderr})`);
  // A route folder's brackets are part of its name, not a pattern.
  await mkdir(join(dir, "src/[id]"));
  await writeFile(join(dir, "src/[id]/page.tsx"), 'export const c = "#ff0000";\n');
  await writeFile(join(dir, "ds-check.json"), JSON.stringify({ include: ["src", "src/[id]/page.tsx"], ignore: ["src/[id]/"] }));
  r = run();
  expect(r.status === 0 && /colours\s+20\b/.test(r.stdout), `a folder named [id] can be ignored, and ignore wins over a file named in include (got: ${r.stdout.match(/colours.*/)?.[0]} ${r.stderr})`);
  await writeFile(join(dir, "ds-check.json"), JSON.stringify({ include: ["src"] }));
  r = run();
  expect(/colours\s+21\b/.test(r.stdout), `and it is counted when it isn't ignored (got: ${r.stdout.match(/colours.*/)?.[0]})`);
  await writeFile(join(dir, "ds-check.json"), JSON.stringify({ ignore: ["**/*.html"] }));
  r = run();
  expect(r.status === 2 && /not patterns/.test(r.stderr), "a wildcard ignore can't match, so it is an error and not a silent pass");
} finally {
  await rm(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`ds-check self-test failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("ds-check counts, ratchets and reports as documented.");

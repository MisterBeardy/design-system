// The two stylesheet entry points must stay in step: styles.css is
// tokens/fonts.css followed by exactly what styles-without-fonts.css lists,
// every tokens/*.css file is in both (fonts.css in the first only), and
// package.json publishes and exports all of them. This is what lets an app
// import one file and still get a token file added in a later release.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");
// Every form an @import takes: "x", 'x', url("x"), url(x).
const imports = (f) =>
  [...read(f).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)["']?/g)].map((m) => m[1]);
const pkg = JSON.parse(read("package.json"));
const errors = [];

const all = imports("styles.css");
const bare = imports("styles-without-fonts.css");
const FONTS = "./tokens/fonts.css";

if (all[0] !== FONTS) errors.push(`styles.css must import ${FONTS} first; it starts with ${all[0] ?? "nothing"}.`);
if (bare.includes(FONTS)) errors.push(`styles-without-fonts.css must not import ${FONTS}.`);
const rest = all.filter((f) => f !== FONTS);
if (rest.join("\n") !== bare.join("\n")) {
  errors.push(
    `styles.css (after fonts.css) and styles-without-fonts.css must list the same files in the same order.\n` +
      `  styles.css:               ${rest.join(", ")}\n` +
      `  styles-without-fonts.css: ${bare.join(", ")}`,
  );
}

for (const f of readdirSync(join(root, "tokens")).filter((n) => n.endsWith(".css"))) {
  const path = `./tokens/${f}`;
  if (!all.includes(path)) errors.push(`tokens/${f} is not imported by styles.css. Add it there${path === FONTS ? "" : " and to styles-without-fonts.css"}.`);
  if (pkg.exports[path] !== path) errors.push(`package.json "exports" has no "${path}" entry. Add "${path}": "${path}".`);
}

for (const f of all) if (!existsSync(join(root, f))) errors.push(`styles.css imports ${f}, which does not exist.`);

for (const f of ["styles.css", "styles-without-fonts.css"]) {
  if (pkg.exports[`./${f}`] !== `./${f}`) errors.push(`package.json "exports" has no "./${f}" entry.`);
  if (!pkg.files.includes(f)) errors.push(`package.json "files" does not include ${f}, so it would not be published.`);
}

if (errors.length) {
  console.error(`Stylesheet entry points are out of step:\n\n- ${errors.join("\n- ")}\n`);
  process.exit(1);
}
console.log(`styles.css and styles-without-fonts.css list the same ${bare.length} files, and every token file is in them.`);

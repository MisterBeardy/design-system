# Adopting the design system in an app

Step-by-step mechanics for wiring `@misterbeardy/design-system` into any
project — existing or brand new, any stack. Written for humans and AI coding
agents alike. `readme.md` owns the rules and philosophy; read it first. This
file only covers the how.

## 0. Locate and install the package

- Design system checked out as a sibling folder
  (`~/projects/MisterBeardy/design_system`): install `file:../design_system`
  while actively iterating — it's a live symlink, edits show up instantly.
- Otherwise: `npm install github:MisterBeardy/design-system#<latest-tag>`.
- **Deploys must always use a pinned tag.** `file:` dependencies break cloud
  builds (the sibling folder doesn't exist there). Switching is one command:
  `npm install github:MisterBeardy/design-system#vX.Y.Z`.
- **Moving to a newer tag?** Read the **Upgrading** notes in `CHANGELOG.md`
  for every release between the app's tag and the new one first. They list
  what the app will see change and anything it has to do.
- **The app already has its own styling?** Go through "Before you start"
  in `UPGRADING-1.0.md` first: variables with the system's names,
  `data-theme` used for something else, backgrounds fixed to one theme.
  They apply to adopting as much as to upgrading, and a build won't show
  them.

## 1. Register the app's accent

Every app owns exactly one hue. Check `app-registry.js` in this package:

- App already has a row → use its hue/chroma.
- New app → compute open slots (`suggestOpenSlots()` in `app-registry.js`),
  pick one, add a row, and commit + push + tag the registry change so the
  hue wheel stays accurate for the next app.
- App has a real pre-existing brand color → keep it as the accent (see
  readme), add a row with its hue and a `note`.

## 2. Wire by stack

**React + bundler (Next.js, Vite, …)**
- Install per step 0.
- No bundler configuration: components ship compiled (`dist/index.js`, React
  as a peer), and TypeScript finds the prop types on its own. Remove any
  `transpilePackages` entry left from before 0.3.0; it's harmless but no longer
  needed.
- Import `"@misterbeardy/design-system/styles.css"` once at the app root,
  before app-local styles. An app that loads the two faces itself imports
  `styles-without-fonts.css` instead. Those are the two supported routes;
  "Which stylesheet to import", below, says which is yours.
- **The two faces come with the package**, so nothing is fetched from Google:
  `styles.css` declares them (`tokens/fonts.css`, files in `fonts/`, every
  subset Google served: latin, latin-ext, Vietnamese, and Cyrillic and Greek
  for JetBrains Mono; variable, weights 400–700, SIL OFL 1.1) and they load
  from your own origin. A strict Content-Security-Policy needs no
  `fonts.googleapis.com` or `fonts.gstatic.com`, and a build needs no network
  to a font host. Delete any `next/font/google` or Google `<link>` for Space
  Grotesk or JetBrains Mono. To load them through Next's font pipeline
  instead (it preloads them and sets the fallback metrics), skip `fonts.css`
  and point `next/font/local` at the package's files, then declare the two
  variables yourself, as the comment in `tokens/fonts.css` shows:
  ```js
  // app/layout.js at the project root. In src/app/layout.js the path starts
  // "../../node_modules/…": it is relative to the file that calls localFont.
  import localFont from "next/font/local";
  const grotesk = localFont({
    src: "../node_modules/@misterbeardy/design-system/fonts/space-grotesk-latin.woff2",
    variable: "--font-space-grotesk", weight: "400 700", display: "swap",
  });
  const mono = localFont({
    src: "../node_modules/@misterbeardy/design-system/fonts/jetbrains-mono-latin.woff2",
    variable: "--font-jetbrains-mono", weight: "400 700", display: "swap",
  });
  // <html className={`${grotesk.variable} ${mono.variable}`}>
  ```
  That example loads only the latin files: `next/font/local` has no
  per-file `unicode-range`, so latin-ext, Vietnamese, Cyrillic and Greek text
  falls back to the system face. An app with such text imports `fonts.css`
  (through `styles.css`) instead of using `next/font/local`.
  The variable classes go on `<html>`, not `<body>`: `--font-display` is
  computed on `:root` and has to see them there.
  Import `styles.css` from JavaScript (`import "@misterbeardy/design-system/styles.css"`
  in `app/layout`), not with an `@import` that
  `postcss-import` inlines: that tool doesn't rebase `url()`, so the font
  paths would resolve against your own CSS.
- **Set your own text in the system's two faces**, not just the components'.
  Components set their own type; everything else on the page inherits from
  your `body` and your framework. So `body { font-family: var(--font-display); }`,
  and numbers and data in `var(--font-mono)` with
  `font-variant-numeric: tabular-nums`. If the app loaded faces of its own
  (Geist, Inter, …), stop loading them. An app that keeps them ends up with
  design-system Buttons in Space Grotesk among text in another face. Tailwind
  and shadcn/ui: see step 5.
- Use the primitives:
  ```js
  import {
    Button, Card, Chip, Input, StatTile,                  // page-level pieces
    Group, Row, GlyphTile, Segmented, Switch, StatStrip,  // grouped-list vocabulary
  } from "@misterbeardy/design-system";
  ```
  Usage rules are in the `.prompt.md` beside each component source.

#### Which stylesheet to import

There are two, and every setup uses exactly one of them.

| Import | When |
|---|---|
| `@misterbeardy/design-system/styles.css` | The default. Everything: the two faces, the tokens and `core.css`. |
| `@misterbeardy/design-system/styles-without-fonts.css` | The app loads the faces itself (`next/font`, or faces of its own that it maps onto `--font-display` and `--font-mono`). The same files as `styles.css` minus `tokens/fonts.css`. |

```js
// app/layout.tsx, main.tsx: before the app's own styles
import "@misterbeardy/design-system/styles.css";
```

```css
/* or from CSS: globals.css, straight after Tailwind's own import */
@import "tailwindcss";
@import "@misterbeardy/design-system/styles-without-fonts.css";
```

Either works from JavaScript or from CSS, with two things to know:

- **From CSS, put it at the top, with the other imports.** An `@import` may
  follow another `@import` but nothing else: it has to come before every
  other rule in the file, and some bundlers (Turbopack) reject one that
  doesn't.
- **`styles.css` through `postcss-import`: import it from JavaScript
  instead.** That tool inlines the file without rebasing `url()`, so the font
  paths in `fonts.css` would resolve against your own CSS.
  `styles-without-fonts.css` has no `url()` and is safe either way.

**Don't import the token files one by one.** Earlier versions of this guide
offered that as the route for an app that couldn't take `fonts.css`, and five
apps took it. It works until the package gains a file: an app listing
`typography.css`, `colors.css`, `spacing.css`, `motion.css`, `materials.css`
and `core.css` by hand gets nothing from a seventh until someone edits its
import list, and nothing tells them to. Replace the list with one line:

```diff
-@import "@misterbeardy/design-system/tokens/typography.css";
-@import "@misterbeardy/design-system/tokens/colors.css";
-@import "@misterbeardy/design-system/tokens/spacing.css";
-@import "@misterbeardy/design-system/tokens/motion.css";
-@import "@misterbeardy/design-system/tokens/materials.css";
-@import "@misterbeardy/design-system/core.css";
+@import "@misterbeardy/design-system/styles-without-fonts.css";
```

(With `tokens/fonts.css` at the top of that list, the one line is
`styles.css`.) The single files stay exported, for a tool that wants one of
them: a script reading `colors.css`, a page that needs only the tokens. An
app's own stylesheet should not be that tool.

Neither file is optional in parts. `typography.css` is the type scale every
component sets its text from (`--type-button`, `--type-row-label`, …) and
downloads nothing; without it Buttons, Chips and StatTiles fall back to the
page's font. `core.css` draws `Button`, `Input`, `Select`, `Textarea`, `Card`
and `Chip` outright, and carries the rules the other components can't express
inline: `Row`'s hairline separators, `:last-child`, hover, focus rings, and
the `box-sizing` the rows depend on. Without it those six are bare browser
controls. Both entry points include both, which is the
reason to use an entry point.

Loading the fonts yourself? `fonts.css` is the one file you skip, so declare
what it would have: map your faces onto the two names the type scale reads —
`--font-display` and `--font-mono` — and declare the font variables on
`<html>`, not `<body>`: a `:root` custom property can't resolve a variable
declared on a descendant, and every descendant then inherits the broken value.

**Non-React JS app with a build step**
- Install and import `styles.css` the same way.
- `Button`, `Input`, `Select`, `Textarea`, `Card` and `Chip` need no
  replicating: write the markup in `guidelines/plain-html.md` and `core.css`
  draws them.
- Replicate the other component shapes from `guidelines/*.card.html` and the
  inline styles in `components/core/*.jsx`, always via tokens.

**Static HTML / no npm** (a Python app, a static site)
- Copy the system in with `ds-vendor`, which ships with the package. It needs
  Node on the machine that runs it, not in the app:

  ```sh
  npx --yes -p github:MisterBeardy/design-system#v1.7.1 ds-vendor static/vendor/design-system --icons check,close
  ```

  The folder gets `styles.css`, `styles-without-fonts.css`, `tokens/*.css`,
  `components/core/core.css` and `fonts/` at the same paths the package has,
  each stylesheet headed with the version it came from, and a `vendor.json`
  with a hash of every file. Link `styles.css` from the page and commit the
  whole folder. Icons are copied by name: `--icons` adds some (`--icons all`
  for every one), and a later run refreshes the ones already there. A page
  that works out an accent in the browser adds `--registry` once, which
  copies `app-registry.js` too.
- **To move to a new release, run the same command with the new tag.** It
  rewrites what changed and removes what the system no longer has.
- **Never edit the copy.** Overrides (the accent block, the app's own rules)
  go in the app's stylesheet, loaded after it. CI holds that:

  ```yaml
  - uses: actions/setup-node@v4
    with: { node-version: 22 }
  - run: npx --yes -p github:MisterBeardy/design-system#v1.7.1 ds-vendor --check static/vendor/design-system
  - run: npx --yes -p github:MisterBeardy/design-system#v1.7.1 ds-check
  ```

  `--check` fails when a file in the folder was edited or is missing, when
  the folder holds a file that isn't the system's, or when the folder is at
  another version than the tag in the command, so the two move together in
  one pull request.
- `ds-check` (section 10) is the same ratchet the npm apps run. It reads the
  app's templates, stylesheets and scripts (`.html`, `.j2`, `.jinja`, `.css`,
  `.js` and the rest of its list) and skips any folder named `vendor` or
  `design-system`, so keep the copy in a folder with one of those names. It
  passes without checking anything until there is a baseline, so write one
  once and commit `ds-check.json`:

  ```sh
  npx --yes -p github:MisterBeardy/design-system#v1.7.1 ds-check --update
  ```

  Where section 10 says `npx --no -- ds-check`, an app without the package
  installed uses this longer form.
- Build component shapes from `guidelines/plain-html.md` and
  `guidelines/grouped-list.card.html`: plain HTML against the same classes
  and tokens, with `core.css` drawing Button, Input, Select, Card and Chip.
- This is the one sanctioned copy. Recording the version and the hashes is
  what makes it refreshable instead of drift.

**A screen that is touched, or read from a distance** (a workbench tablet, a
kiosk, a wall dashboard): set `data-density="comfortable"` on `<html>`, or on
that page's wrapper, instead of redefining `--type-*` in the app. It raises the
small type and draws controls at 44px; `guidelines/density.md` lists what
changes. Both stylesheets above include it, and so does a folder written by
`ds-vendor`. An app that still imports the token files one by one adds
`tokens/density.css` after the others.

## 3. Accent override

In the app's root stylesheet, paste the block the registry prints for it.
Don't apply the formula by hand; copying the output is what keeps every app
on the same one:

```sh
node -e 'import("@misterbeardy/design-system/app-registry").then(r => console.log(r.accentCssFor("<app-key>")))'
```

It prints `--accent`, `--accent-soft`, `--accent-text` and `--on-accent` for
`:root` and for `[data-theme="dark"]`, then the app's high-contrast accent in an
`@media (prefers-contrast: more)` part. Paste all of it: the block comes after
the package's CSS, so leaving that part out would override the package's
high-contrast accent with your normal one. Declare the accent nowhere else:
a second declaration on a more specific selector (`:root[data-theme="light"]`,
say) silently wins over the pasted block. A new app goes into
`app-registry.js` first (step 1); `npm run check` in this package then confirms
its button label and glyphs meet their contrast floor in both themes, and 7:1
in high contrast.

Never override neutrals or the status tokens — those are identical across
the portfolio by design.

## 4. Dark mode

Tokens flip under `[data-theme="dark"]` on `<html>`. If the app already has
a dark-mode mechanism (Tailwind `.dark` class, `prefers-color-scheme`, a
theme picker), have that mechanism **also set `data-theme="dark"` on
`<html>`** — do not duplicate token values under a different selector.

An app's own colours need their own dark and high-contrast values. The system
strengthens its borders, muted text and status fills under `prefers-contrast:
more`, but it can't reach an app's own chrome: any token the app defines for
its own surfaces needs a `@media (prefers-contrast: more)` value too, in both
themes.

## 5. Bridging an existing UI framework

If the app already uses Tailwind, shadcn/ui, MUI, CSS modules, etc., don't
rip it out. Point the framework's theme layer at the tokens so existing
components inherit them:

- **Tailwind v4**: `@theme { --color-bg: var(--bg); --color-surface:
  var(--surface); … }`.
  For type, add `--font-sans: var(--font-display);` to an `@theme inline`
  block, so `font-sans` and Tailwind's default body font are Space Grotesk.
  Leave `--font-mono` out of `@theme`: it's the same name the type scale
  reads, so the design system's JetBrains Mono already reaches Tailwind's
  `font-mono`, and a value in `@theme inline` would replace it in every
  `font-mono` utility.
  The radii clash the same way. Tailwind 4's `rounded-sm`, `-md`, `-lg`
  and `-xl` read `--radius-sm/md/lg/xl`, which the design system sets to
  6, 10, 14 and 20px (Tailwind's own are 4, 6, 8 and 12). So importing the
  tokens makes every `rounded-*` rounder: a `rounded-xl` card goes from
  12px to 20px. That's right for screens moving to the design system's
  shapes, but not in a pull request that shouldn't change how anything
  looks. There, keep Tailwind's scale for now in an `@theme inline
  reference` block (`--radius-sm: 0.25rem;` …) and drop it when the
  screens move over. `--ease-out` and `--ease-in-out` are shared names
  too, with the same curves as Tailwind's, so they change nothing.
  For breakpoints, set the two variants the app uses to the design
  system's widths, in rem as Tailwind's own are:
  `@theme { --breakpoint-md: 45rem; --breakpoint-lg: 68.75rem; }` (720px
  and 1100px, see `guidelines/breakpoints.md`). Then `md:` means "tablet
  and up" and `lg:` "desktop and up", at the same widths as `SideNav` and
  `Popover` (at the browser's default 16px font; rem queries move with a
  reader's own font size, px ones don't).
- **shadcn/ui** (on Tailwind v4, where a colour is used as
  `var(--background)`; the older `hsl(var(--background))` form needs the
  wrapper removed first): replace the values shadcn generated in `:root`
  with this map, and delete its `.dark` block. The tokens change with the
  theme, so the map follows; left in, `.dark` brings shadcn's own colours
  back in dark mode.

  ```css
  :root {
    --background: var(--bg);
    --foreground: var(--text-ink);
    --card: var(--surface);
    --card-foreground: var(--text-ink);
    --popover: var(--surface);
    --popover-foreground: var(--text-ink);
    --primary: var(--accent);
    --primary-foreground: var(--on-accent);
    --secondary: var(--surface-alt);
    --secondary-foreground: var(--text-ink);
    --muted: var(--surface-alt);
    --muted-foreground: var(--text-muted);
    --destructive: var(--danger);
    --destructive-foreground: var(--on-danger);   /* older shadcn only */
    --input: var(--border);
    --ring: var(--accent);
    --chart-1: var(--data-1);   /* and so on to --chart-5 */
    --sidebar: var(--surface);
    --sidebar-foreground: var(--text-ink);
    --sidebar-primary: var(--accent);
    --sidebar-primary-foreground: var(--on-accent);
    --sidebar-accent: var(--surface-alt);
    --sidebar-accent-foreground: var(--text-ink);
    --sidebar-border: var(--border);
    --sidebar-ring: var(--accent);
  }
  ```

  shadcn and the design system both use three names, so they are not in
  that list. Delete shadcn's own definitions of `--border`, `--accent` and
  `--accent-foreground` (in `:root` and in `.dark`), or they replace the
  design system's wherever `globals.css` loads after the tokens.

  - **`--border`** is the same name and the same idea. With shadcn's
    definition gone, the design system's value reaches shadcn unchanged.
  - **`--accent`** is shadcn's hover tint, and the design system's brand
    colour. Never set `--accent` to a tint. Point shadcn's utility at the
    soft pair instead, in the `@theme inline` block shadcn generated:

    ```css
    @theme inline {
      --color-accent: var(--accent-soft);
      --color-accent-foreground: var(--accent-text);
    }
    ```

  - **`--radius`**. shadcn builds its scale from one value: its generated
    `@theme inline` block has `--radius-sm: calc(var(--radius) - 4px)` up
    to `--radius-xl: calc(var(--radius) + 4px)`, which is 6, 8, 10 and 14px
    at shadcn's default (newer templates go on to `--radius-4xl`). The design system's `--radius-sm/md/lg/xl` are 6,
    10, 14 and 20px. With both in place, shadcn's components are rounded on
    one scale and the design system's on the other, side by side on the
    same screen. Delete the `--radius-sm`, `-md`, `-lg` and `-xl` lines from
    the `@theme inline` block: `rounded-md` and the rest then read the
    design system's tokens, and a shadcn `Button` gets the same corners as
    the system's. Keep `--radius` itself, because the larger steps and some
    components still calculate from it. `rounded-md`, `-lg` and `-xl` get
    rounder (`-sm` stays 6px), so do it in a pull request that is allowed
    to change how things look, with before and after screenshots.
- **MUI / styled-components**: feed the CSS vars into the theme object.

New and touched UI migrates toward the system primitives. Migration is
always incremental — screens convert as they're touched, never a mass
restyle pass. But move a **whole screen at once**: a screen half in the
system's style and half in the app's own looks worse than either, so when you
touch one, convert all of it (every group, row, control and chip on it) in the
same change.

**What "migrates toward" means concretely.** Read the **Visual language**
section of `readme.md` before touching UI; it's the authority. The short
version, because it's what most conversions are:

- Settings-, list-, and stats-shaped UI is built from `Group` / `Row` /
  `GlyphTile` / `Segmented` / `Switch` / `StatStrip` — not bespoke cards.
- Colour lives on the `GlyphTile`, never as a wash on the card surface. If
  you're reaching for `bg-gradient-to-br from-*-50`, that's the pattern this
  language replaces.
- `tone` is for colour that means **state**; `color` is for colour that
  encodes **data** (category palettes, per-vehicle colours, medal tiers). Data
  colour never collapses into the accent.
- Short tab rows and year/range pickers become `Segmented`; a row of five or more page sections becomes `Tabs`. Settings checkboxes
  become `Switch`.
- Cards stay flat. Only what floats over the page takes a shadow (`Sheet`,
  `Popover`, `Menu`, `Dialog`, `Toast`), and translucency is only for a
  panel over live content (`.ds-glass`). Vibrancy is a signal, not a texture.

An app that only bridges tokens has adopted the palette, not the design. The
palette was never the hard part.

## 6. Status + content rules (all stacks)

- Outcome states use `--success` / `--warning` / `--danger` (+ `-soft` /
  `-text`) — never ad-hoc greens and reds. React: `<Chip tone="success">PAID</Chip>`.
- Information that isn't an outcome (a hint, a note, "new") uses `--info` (+ `-soft` /
  `-text`), never an ad-hoc blue. React: `<Chip tone="info">NEW</Chip>`.
- Status renders as short uppercase mono chips, not verbose copy.
- Labels are literal; no emoji in UI chrome; numbers set in JetBrains Mono;
  at most one solid-accent action per view.
- A desktop page sits in the page shell: `<PageShell>` with a `<PageHeading>`
  first (plain HTML: `class="ds-page"` and `class="ds-page-heading"`). Pick
  one of the three widths by what the page is (`narrow` for a form, the
  default for a list, `wide` for a dashboard) and don't write a `max-width`,
  a page padding or a title size of your own. See `guidelines/page.md`.

## 7. Record it in the app's CLAUDE.md

Add this section, filled in:

```markdown
## Design system
Uses @misterbeardy/design-system (github.com/MisterBeardy/design-system).
- Installed via: <file:../design_system | github:…#vX.Y.Z>
- Pre-deploy: switch to the latest pinned tag (file: breaks cloud builds)
- Accent: hue <H>, chroma <C> (key "<app-key>" in app-registry.js)
- Dark mode bridge: <how data-theme="dark" gets set>
- Framework bridge: <none | tailwind @theme | shadcn var map | …>
- Type: page text in var(--font-display) (Space Grotesk), numbers and data in
  var(--font-mono) (JetBrains Mono, tabular). No other faces loaded. Tailwind:
  --font-sans → var(--font-display); --font-mono stays out of @theme.
- Styles imported: <styles.css | styles-without-fonts.css, because the app loads the faces with …>
- Settings/list/stats UI uses Group/Row/GlyphTile/Segmented/Switch/StatStrip.
  Colour goes on the glyph tile, never on the card surface. Data colour
  (<name the app's categorical palettes>) never collapses into the accent.
- Before UI work, read node_modules/@misterbeardy/design-system/readme.md —
  especially "Visual language" — and the .prompt.md beside each component used.
- Never copy tokens; never hardcode a color that exists as a token.
- CI runs `npx --no -- ds-check`; ds-check.json holds the baseline. Lower it, never raise it.
```

## 8. Show it off: the presskit

Once the app is on the system, and again whenever it ships a feature worth
showing, refresh its presskit so lookwhatibuilt.today shows it as it is now.
`PRESSKIT.md` has the prompt to paste into the app's session and the format
it produces.

## 9. The universal kickoff prompt

Paste this into a session in any app, any stack:

```text
Adopt our shared design system in this project. It lives at ../design_system
if that folder exists, otherwise github:MisterBeardy/design-system (pin the
latest tag). Read readme.md — rules and philosophy, especially the "Visual
language" section — and ADOPTING.md (mechanics) inside it. Then detect this
app's stack and follow the matching ADOPTING.md path end to end: install,
accent registration from app-registry.js, dark-mode bridging to
data-theme="dark", framework bridging to the tokens, and the CLAUDE.md
section.

Do the wiring now, and show me one screen converted to the grouped-list
language (Group/Row/GlyphTile/Segmented/Switch/StatStrip) so I can see it
land. Then stop — the rest of the screens migrate incrementally as they're
touched, never in a mass restyle pass.

Two things that are easy to get wrong: import one of the two entry points
(styles.css, or styles-without-fonts.css if the app loads the fonts itself),
never the token files one by one, or the app misses any file a later release
adds. And don't bridge the app's
categorical/data colours to the accent — data colour is sacred; it comes from
the data palette (--data-1 … --data-6, <GlyphTile data={n}>), in the order
dataOrderFor("<app-key>") gives.
```

Already adopted an older version? Same prompt — it's incremental by
construction. Point it at the latest tag and it'll reconcile what's missing
(most likely: the grouped-list primitives, `core.css`, and the motion and
materials tokens, none of which existed before v0.2.0).

## 10. Keep it that way: `ds-check`

An app that has adopted the tokens drifts back one literal at a time: a
`#1f2937` here, a `font-size: 13px` there. `ds-check` ships with the package
and stops that. It counts four kinds of hard-coded value in the app's source
and fails when any count goes up:

| Kind | What it counts |
|---|---|
| `colours` | `#hex`, `rgb()`, `hsl()`, `oklch()`, `oklab()` written out |
| `palette` | Tailwind's own palette classes (`bg-slate-800`, `text-red-500`) |
| `fontSizes` | `font-size` or `fontSize` with a number, `text-[13px]` |
| `radii` | `border-radius` or `borderRadius` with a number, `rounded-[6px]` |

It is a ratchet, not a gate. The app starts from whatever it has today:

```sh
npx --no -- ds-check            # prints the counts and, before there is a baseline, the ten worst files
npx --no -- ds-check --update   # writes ds-check.json; commit it
```

Write it that way every time. `--no` stops npx from downloading: without it,
when the package isn't installed (a failed `npm ci`, a fresh clone), npx
fetches whatever package is called `ds-check` on the public registry and runs
it. The `--` goes with it: once `--no` is there, npx (npm 10) takes the
flags that follow for itself, so `npx --no ds-check --update` runs a plain
check and never writes the baseline.

Then add one step to the app's CI, after `npm ci`:

```yaml
- run: npx --no -- ds-check
```

From then on a pull request can lower a count but not raise it. A failure
names the kind, the files that went up and the tokens to use instead.
`npx --no -- ds-check --list colours` prints every line that has one, with
its file
and line number (add a folder to narrow it: `--list colours src/app`).

A count that went down fails as well, until the new baseline is committed:
run `npx --no -- ds-check --update` in the pull request that did the work. That is
what locks the gain in; otherwise the next pull request could add the same
number back.

What it leaves alone, and how to tell it about the rest:

- **Tokens being defined.** A line that gives a custom property its value
  (`--brand: #123456;`) is not counted, so the accent block from
  `accentCssFor()` and an app's own tokens pass.
- **Comments, and these folders at any depth:** `node_modules`, `vendor`,
  `dist`, `build`, `out`, `coverage`, `public`, `__tests__`, `ios`,
  `android`, and `design-system` (a vendored copy of this package). Also
  `*.test.*`, `*.spec.*`, `*.stories.*`, `*.min.*`, hidden folders and
  symbolic links. A `tests/` or `e2e/` folder is checked unless you list it
  in `ignore`.
- **An issue number in a sentence.** `#138` is a legal colour, but in a
  string or in JSX text it is nearly always a reference ("fixed in #138",
  "(#1390)"). A short all-digit `#` after a plain word, or in brackets of its
  own, is not counted. It still is after `=`, a comma, a quote or a
  function's bracket, anywhere in a declaration's value (`"#333"`,
  `border: 1px solid #333`, `linear-gradient(#111, #222)`), and always in a
  `.css` or `.scss` file. Where it can't tell, it counts.
- **Real exceptions.** A colour that is data (a team's kit colour from an
  API), or a brand asset. Put `ds-check-ignore` in a comment on that line and
  say why, or wrap a block in `ds-check-disable` and `ds-check-enable`
  comments.
- **Folders that aren't the app's UI** (design documents, mock-ups, email
  templates). List them in `ds-check.json`:

  ```json
  { "include": ["src", "app"], "ignore": ["docs/", "src/emails/"] }
  ```

  `include` is what the baseline covers: folders, or single files
  (`"index.html"`). An entry that doesn't exist stops the check with an
  error, so a renamed `src/` can't pass as "nothing found". `ignore` is
  folders and file paths, matched from the start of the path. `"docs/**"`
  is read as `"docs/"`; any other `*` (`"**/*.html"`) stops the check,
  because it would match nothing and say nothing. A named file over 600 kB
  stops it too.

The counts come from patterns, not a parser, so they are close, not exact.
That is enough for a ratchet, which only needs the same answer for the same
code. An app that doesn't install the package with npm (it copies the CSS in)
runs the script from a checkout or with
`npx --yes --package=github:MisterBeardy/design-system#vX.Y.Z -- ds-check`
(there the download is the point, and it names this repository and a tag).

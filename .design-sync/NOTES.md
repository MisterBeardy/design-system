# design-sync notes — @misterbeardy/design-system

Target: the **"lookwhatibuilt.today" Design System artifact** in Claude
(https://claude.ai/code/artifact/3d0d682e-18ce-4858-ac7b-864582d9ae8d, recorded in `.design-sync/artifact.json`).
It is what the claude.ai/design project `38437aad-…` became when it moved to Claude on 2026-12-10;
`projectId` in config.json is that old project, kept as the record. It is the only mirror: a
hand-built "MisterBeardy Design System" artifact existed beside it until December 2026, and what
it had that this one lacked (the accent registry, the adopting guide) now comes from
`guidelines/registry.md` and `guidelines/adopting.md`.
Shape: **package** (no Storybook). 39 components (since v1.6.0), all authored previews, all graded good.
Last synced: v1.6.0 (2026-12-10), the first sync to the artifact; it added previews for the 13
components new since 1.3.0 (Badge, Dialog, Menu, PageHeading, PageShell, Progress, SearchField,
SideNav, Slider, Swatches, Table, Tabs, Tooltip).

**Which branch to sync.** The mirror shows the last release, so the sync reads what `main` has (the last release: v1.6.0). Work lands on `dev` (see `CONTRIBUTING.md`); `dev` and `main` differ only between releases. The sync's own durable changes (config, previews, this file) go in a PR against `dev`.

## Repo-specific setup (the gotchas that cost time — do these before the converter)

- **`react` is a peerDep and `@types/react` isn't a dependency.** The committed
  `package-lock.json` (CI's `npm ci`) installs only esbuild and react, so add the rest
  to the repo's own `node_modules` WITHOUT touching `package.json` or the lockfile:
  `npm i --no-save react react-dom @types/react`. Point the converter at
  `--node-modules ./node_modules`. `@types/react` MUST sit next to the repo's `.d.ts`
  files or ts-morph resolves React utility types to `any` → empty prop bodies +
  `[ZERO_MATCH]`.
- **Components are discovered from the `types` entry** (`components/core/index.d.ts`,
  declared in `package.json` since 0.4.0). `findTypesRoot` reads it, and each
  component's source is found by name under `components/` (`<Name>.jsx`), so there is
  no `componentSrcMap`. **When a component is added, add it to `docsMap`**: its doc is
  `<Name>.prompt.md`, which the sibling probe (`<Name>.md`/`.mdx`) doesn't match.
- **In-repo tokens need a self-symlink.** `copyTokens` only copies from a package in
  `node_modules`, and `tokensGlob` alone is a no-op without `tokensPkg`. We symlink the
  DS into its own node_modules so `tokensPkg` resolves:
  `mkdir -p node_modules/@misterbeardy && ln -sfn ../.. node_modules/@misterbeardy/design-system`.
  Then `cfg.tokensPkg="@misterbeardy/design-system"` + `cfg.tokensGlob="tokens/*.css"`
  copy the 5 token files. **This symlink is gitignored — recreate it on a fresh clone.**
- **`cssEntry` is `components/core/core.css`** (the real component stylesheet → `_ds_bundle.css`),
  NOT the repo's `styles.css` barrel. Pointing it at the barrel copies the barrel's
  `@import "./tokens/..."` lines into `_ds_bundle.css` at the bundle root where they
  404 (`[CSS_IMPORT_MISSING]`). The generated `styles.css` rebuilds the closure
  (tokens + `_ds_bundle.css`) correctly.
- **Playwright:** cached chromium build `1228` ↔ playwright `1.61.1`. Install that exact
  version into `.ds-sync/` or the render check fails with "Executable doesn't exist".

## Decisions

- **Docs = the repo's hand-authored `.prompt.md`.** Wired via `cfg.docsMap` (they end in
  `.md` so they pass the doc-extension gate). This preserves the rich design intent;
  the converter appends the synthesized `## Props` section. Far better than synthesizing.
- **`Icon` uses `cardMode: column`** (`cfg.overrides.Icon`) — its 16-glyph `TheSet`
  story is wider than a grid cell, so the card cropped it (`[GRID_OVERFLOW]`).
- **`Input` uses `cardMode: column`** (`cfg.overrides.Input`) — its 320px stories overflow
  a grid cell otherwise (`[GRID_OVERFLOW]`).
- **`Sheet`, `PageHeader`, `TabBar` and `Toolbar` use `cardMode: column`** — their previews
  are 390px phone-width frames (a Sheet needs a stand-in map under it, a TabBar a whole
  screen for the list to run under, a Toolbar the content column it lines up with), wider
  than a grid cell (`[GRID_OVERFLOW]`).
- **Card modes for the 1.6.0 components.** `Dialog`, `Tooltip` and `Menu` are `cardMode: single`.
  Dialog portals a fixed backdrop over the whole viewport. Menu portals its open list with
  `position: fixed`, which escapes the grid cell (`[GRID_OVERFLOW]`). Tooltip has no `open` prop and
  only one shows at a time, so each story focuses its button on mount, and a grid card would show
  only the last one. `Table`, `PageHeading`, `PageShell`, `SideNav`, `Badge`, `Slider`, `Swatches`, `Tabs` are
  `column` (wider than a grid cell: `[GRID_OVERFLOW]`). Column-mode capture runs at
  900x700 with 24px padding: keep frames under ~850px or they clip. The `.d.ts` `@startingPoint`
  viewport hints only apply in `single` mode.
- **SideNav** previews pin `layout="rail"` or `"list"` (the default `auto` flips to the phone list
  under 720px). The rail's footer reaches the bottom only in a flex column with a height and
  `style={{ flex: 1, minHeight: 0 }}`. **PageShell** draws nothing: its previews outline it with a
  dashed `var(--border)` so the widths read (preview glue, not the component).
- **Menu** previews hold it open with `useState(true)` + `onOpenChange` in a 270px frame.
- **Overlay previews position the component inside a frame** instead of letting it fix to
  the viewport: `Sheet` gets `style={{ position: 'absolute' }}` over a relative map frame,
  `TabBar` gets `fixed={false}` plus absolute positioning at the foot of a phone frame.
  `Popover` is absolutely positioned already and needs only a tall enough frame.
- **Preview glyphs come from `Icon`, never a typed character.** The design agent imitates
  previews, so a `✓` in a preview becomes `✓` in its designs (caught on the v0.8.0 sync in
  Popover's sort menu).
- **Fonts are local files from the release after 1.2.0.** `tokens/fonts.css` declares `@font-face` for Space Grotesk + JetBrains Mono from
  `fonts/*.woff2` (every Google subset, variable, OFL). Until then it `@import`ed Google Fonts → `[FONT_REMOTE]`. Until the 1.3.0 sync `.design-sync/config.json` only globbed `tokens/*.css`, which copied `fonts.css` without `fonts/` (`[FONT_DANGLING]`), so previews would have fallen back to system faces. Fixed with `"extraFonts": ["tokens/fonts.css"]`; the bundle now carries `fonts/` (9 woff2 + fonts.css) and the warning is gone.
- **`resync.mjs` ignores `--force`** (it logs "unrecognized argument"). The anchor's sourceKeys decide what re-verifies; `package-capture.mjs` does honour `--force`.
- **Guidelines are synced as markdown.** The `guidelines/*.card.html` visual preview
  cards aren't synced (they're HTML, not the markdown `guidelinesGlob` copies); the
  `guidelines/*.md` are, via `cfg.guidelinesGlob="guidelines/*.md"`. They land at
  `guidelines/guidelines/*.md` in the bundle (the glob preserves the package-relative
  subpath) with a generated `guidelines/index.md` — the double-nesting is cosmetic; the
  index links resolve correctly. But a guideline path written by hand into
  `conventions.md` must use the doubled form (`guidelines/guidelines/registry.md`):
  that is the path the artifact has. The `category:` frontmatter sets each card's group in
  the DS pane.
- **Both forms are generated.** `guidelines/*.md` and `guidelines/*.card.html` are
  written by `npm run build` from `guidelines/src/`, with every token value filled in
  from `tokens/*.css` (`scripts/build-guidelines.mjs`). Edit `guidelines/src/`, never
  `guidelines/` directly. The glob is one level deep, so `guidelines/src/` (which still
  has `{{--token}}` placeholders) is never picked up by the sync.

## Known render warns

- Not statically showable, by design: Tooltip on hover (focus shows the same), the indeterminate
  Progress band (animated; caught mid-track), SideNav's phone back-bar flow, Tabs' manual activation.
- Otherwise the render check is clean (39/39, bad 0, thin 0).
- `[DTS_STYLE_SYSTEM]` fires on **Icon**, whose props extend `SVGAttributes`: the
  converter drops the inherited presentational attributes and keeps the real API
  (`name`, `size`, `label`, plus the `IconName` union inlined). Expected, not a
  problem; don't set `cfg.dtsPropsFor.Icon`. Before the fonts were bundled `[FONT_REMOTE]` was the only informational line;
  see the Fonts note above.

## Re-sync risks (what can silently go stale)

- **Per-clone setup is gitignored:** the `--no-save` react install AND the
  `node_modules/@misterbeardy/design-system` self-symlink. Recreate both before running
  `resync.mjs`, or the build fails at discovery/token-copy.
- **`icons/*.svg` generate two committed files** (`components/core/iconData.js`
  and `iconNames.d.ts`) during `npm run build`. Run the repo build before the
  converter after touching icons, or the bundle ships stale glyphs.
- **`docsMap` is hand-enumerated** because the docs are named `.prompt.md`. A new
  component still appears (discovery reads the types entry), but without its doc until
  it's added to `docsMap`.
- **Fonts** (after 1.2.0) are bundled files; before that they needed Google Fonts reachable at render time.
- **Authored previews** in `.design-sync/previews/*.tsx` import from
  `@misterbeardy/design-system` and are tied to the current component APIs (props like
  `variant`, `tone`, `options`, `stats`). A breaking API change needs the preview updated, and its
  story names too: the export names become the card labels the design agent reads, so
  they follow the props (1.0 renamed PageHeader's `WithSubtitleAndActions` story to
  `WithSubAndTrailing` when the props became `sub` and `trailing`).

## 2026-12-10 artifact sync: things to fix next time

- `components/bundle.css` declares the nine @font-face rules twice: once from `tokens/fonts.css` and again from `fonts/fonts.css`, which `extraFonts` adds. That's about 155 KB of repeated base64 and changes nothing on screen. Drop one source on the next sync.
- The docs read-through found these. The two that were in the repo's own docs (Popover's example, the doubled Layers section) are fixed in the source. What is left:
  - A converter follow-up, not a repo source fix: the `components/index.d.ts` the sync generates (not the repo's `components/core/index.d.ts`) uses React types it never imports (CSSProperties, ReactElement, ...). It also refers to item and option types it never declares (MenuItem, SelectOption, TableColumn, ...), and it cuts a union short at `/* +164 more */`.
- `guidelines/registry.md` is written by `npm run build` from `app-registry.js` (the `{{registry:…}}` placeholders in `scripts/build-guidelines.mjs`), so the app table needs no hand edit when a key is added.
- Still only in the retired hand-built artifact, and not ported: a usage note and contrast ratio on each token, the type scale as token groups (`type.groups` is empty here; `guidelines/type-scale.md` covers it in prose), and the Cover card. The converter writes `tokens.json`, so those would be converter work.

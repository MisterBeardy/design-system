---
category: Foundations
---
<!-- Generated from guidelines/src/adopting.md by scripts/build-guidelines.mjs, with values from tokens/*.css. Edit that file, not this one, then run npm run build. -->

# Adopting — putting an app on the system

Every app installs the same package, `@misterbeardy/design-system`. Tokens are never copied into an app: copying is the drift the package exists to prevent. The one allowed copy is a throwaway HTML mock, or an app that can't use npm (a Python app, a static site), which gets its copy from the package's `ds-vendor` command: that writes the files with the version they came from, and its `--check` fails CI when the copy is edited by hand.

This is the short form, for deciding how a design will be built. `ADOPTING.md` in the package has every step, with the code.

## Styles

- **One of two stylesheets, imported once at the app root**, before the app's own styles. `styles.css` is the two faces, the tokens and `core.css`. An app that loads the faces itself (`next/font`) imports `styles-without-fonts.css`: the same files without `tokens/fonts.css`.
- **Never import the token files one by one.** An app listing them by hand gets nothing from a file the package adds later (`density.css` was one).
- **The two faces come with the package**, as files served from the app's own origin. Nothing is fetched from Google, and no other face is loaded.
- **The app's own text goes in the same two faces.** Components set their own type; everything else inherits from `body`. So `body { font-family: var(--font-display) }`, and numbers and data in `var(--font-mono)` with tabular figures. An app that keeps Geist or Inter ends up with system Buttons among text in another face.

## Colour and theme

- **Accent**: paste the block `accentCssFor("<app-key>")` prints. See [registry](registry.md). Never apply the formula by hand, and never override neutrals, status colours or the data palette.
- **Data colour**: charts and category tiles use `var(--data-n)` or `GlyphTile data={n}`, in the order `dataOrderFor("<app-key>")` gives, and `var(--ramp-n)` for counts. An app's own category colours are never mapped onto the accent.
- **Information that isn't an outcome** (a hint, a note, "new") uses `--info`, with `--info-soft` and `--info-text`, never a blue of the app's own.
- **Dark mode**: tokens flip under `[data-theme="dark"]` on `<html>`. An app with its own mechanism (Tailwind's `.dark`, a picker) has it set `data-theme="dark"` as well. Token values are never repeated under another selector.
- **High contrast needs nothing**, as long as the app styles with the tokens and has pasted its current accent block. See [contrast](contrast.md).
- **An app's own colours need their own dark and high-contrast values.** The system can't reach chrome it didn't draw.

## An app that already has a framework

It is bridged, not ripped out.

- **Tailwind 4**: point `@theme` at the tokens (`--color-bg: var(--bg)`), put `--font-sans: var(--font-display)` in an `@theme inline` block, and set the two breakpoints the app uses to the system's: `--breakpoint-md: 45rem; --breakpoint-lg: 68.75rem`. See [breakpoints](breakpoints.md).
- **Tailwind's radii clash.** `rounded-sm` to `rounded-xl` read `--radius-sm` to `--radius-xl`, which the system sets to 6px, 10px, 14px and 20px (Tailwind's own are 4, 6, 8 and 12px). Importing the tokens makes every `rounded-*` rounder: right for a screen moving to the system's shapes, wrong in a change that shouldn't alter how anything looks.
- **shadcn/ui**: replace the values it generated with a map onto the tokens (`--background: var(--bg)`, `--primary: var(--accent)`, and so on) and delete its `.dark` block. Delete its own `--border`, `--accent` and `--accent-foreground`: the system uses those names, and `--accent` is the brand colour, never a hover tint.
- **No React?** `Button`, `Input`, `Select`, `Textarea`, `Card` and `Chip` are drawn by the stylesheet from plain markup. See [plain-html](plain-html.md).

## Screens

- **Convert a whole screen at a time**, as screens are touched, never in a mass restyle. A screen half in the system's style and half in the app's own looks worse than either. An app that only bridges tokens has adopted the palette, not the design.
- **A desktop page sits in the page shell**: `PageShell` with a `PageHeading` first, at one of its three widths. No `max-width`, page padding or title size of the app's own. See [page](page.md).
- **A screen that is touched, or read from a distance** (a workbench tablet, a kiosk, a wall dashboard) sets `data-density="comfortable"`. It doesn't redefine `--type-*`. See [density](density.md).

## Keeping it that way

- **Deploys pin a release tag**: `github:MisterBeardy/design-system#vX.Y.Z`. A `file:` link is for local work and breaks cloud builds. `CHANGELOG.md` has the Upgrading notes for each release.
- **`ds-check` runs in CI.** It ships with the package and counts four kinds of hard-coded value in the app's source: colours written out, Tailwind's own palette classes, numeric font sizes and numeric radii. It fails when a count goes up, and when one goes down until `npx --no -- ds-check --update` records the new baseline, so a gain is locked in by the change that made it. A real exception takes a `ds-check-ignore` comment that says why.
- **The app's CLAUDE.md records it**: how the package is installed, the accent key, the dark-mode bridge, the framework bridge, and which of the two stylesheets it imports.

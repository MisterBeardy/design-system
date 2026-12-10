# Changelog

What changed in each release of `@misterbeardy/design-system`, newest first.
Apps pin a tag (`github:MisterBeardy/design-system#vX.Y.Z`): before moving to a
newer one, read the **Upgrading** notes of every release in between. Those are
the changes an app can see or has to act on.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Every pull request adds its line under **Unreleased**; a release moves them
under its version (see `CONTRIBUTING.md`).

## [Unreleased]

## [1.6.0] — 2026-12-10

Eleven new components (`Dialog`, `Menu`, `Tabs`, `Table`, `Tooltip`, `Slider`,
`SearchField`, `Progress`, `Badge`, and the `PageShell` and `PageHeading`
page frame), a `danger` button, a second, roomier density, and `SideNav` as
an app's main sidebar. The basic controls are now drawn by `core.css`, so
plain HTML can use them, and an app imports one stylesheet. `ds-check` is a
command apps run in CI, and the package has component tests. Nothing is
removed, but read **Upgrading**: several changes can alter what an app
shows, on a phone above all.

### Upgrading

- **Rows inside a wrapper get their separators back.** A `Row` wrapped in a
  link or an `<li>` was the last child of its wrapper, so core.css hid
  its separator and the list had none. Inside a `Group` a row now loses its
  rule only when nothing follows it in the card. A list that looked right only because of
  that bug (wrapped rows meant to have no rules) will now show them. An app
  that patched this itself (`.my-link .ds-row:last-child::after { display:
  block }`) can delete the patch; leaving it in does no harm.
- **`SideNav`'s rail is now styled by `core.css`, not by inline styles.**
  It renders the same (checked pixel for pixel against 1.5.0, with and
  without icons, light and dark), but three things follow:
  - An app rule that out-ranks two classes, such as `.sidebar a:hover` or
    `.settings button { padding }`, can now restyle an item; before, nothing
    could. Check any page where a `SideNav` sits inside app-styled chrome.
  - A `className` or `style` on `SideNav` used to lose to its inline layout
    and now wins.
  - The `--sidenav-item-bg` variable is gone. Nothing documented it; an app
    that set it should style `.ds-sidenav-item` instead.
  An app that loads `core.css` in a cascade layer should know that every
  unlayered app rule now beats the rail.
- **`SideNavItem` is now a union** (a page or section, a heading, a
  divider). Passing `items` is unchanged, but TypeScript code that reads
  `item.label` or `item.children` from a `SideNavItem`, or extends it, should
  use `SideNavSection`, which is the old shape and is now exported with
  `SideNavHeading` and `SideNavDivider`.
- **The phone list tints the current page's row** when `SideNav` is given a
  `value` and no `children`.
- **An app that imports the token files one by one, or vendors them, adds
  `tokens/density.css`** if it wants the new density (below). Without the
  file nothing changes: every component falls back to the size it has always
  had. `styles.css` imports it already.
- **Don't define these variables in an app's own CSS:** `--row-pad-y`,
  `--button-pad`, `--button-pad-sm`, `--control-pad`, `--segment-pad`,
  `--segment-pad-sm`, `--chip-pad`, `--switch-width`, `--switch-height` and
  `--checkbox-size`. The components now read them (that is how the density
  reaches them), so an app that happens to use one of the names resizes the
  system's controls. None of the portfolio's apps does today.
- **`GlyphTile` now carries the classes `ds-glyph` and `ds-glyph-auto`**
  beside any `className` the app passes. Nothing is styled from them at the
  default density.
- **`Popover` now sits above `Sheet`** (z-index 800 to 950; the sheet stays at
  900). A popover opened from a control inside a sheet used to open behind
  it. An app that stacked something of its own between 800 and 950 to sit
  above popovers should move it to a layer token.
- **`SideNav` and `Popover` change shape at 720px, not 700px.** Their
  `narrow` default is now the tablet breakpoint. Between 700 and 719px wide
  the rail becomes the list and an anchored popover becomes a sheet, where
  before they did not. An app that passes `narrow` itself is unaffected.
- **An app that imports the token files one by one should switch to one
  line.** `styles-without-fonts.css` if its list leaves out
  `tokens/fonts.css`, `styles.css` if it has it. Nothing breaks if it
  doesn't, but it will miss any token file a later release adds.
  `ADOPTING.md`, "Which stylesheet to import", has the diff.
- **`core.css` now draws `Button`, `Input`, `Select`, `Textarea`, `Card` and
  `Chip`.** An app that imports `styles.css` has nothing to do. An app that
  imports token files one by one must also import `core.css` (it always had
  to, for separators and focus rings): without it these six are now bare
  browser controls.
- **An app that imports `styles.css` unlayered, with no id-scoped rules on
  form controls, looks the same.** The rules carry the weight of an id, so
  they beat the app CSS the inline styles beat (`button { … }`,
  `button:hover { … }`, a utility class); `style` on the element still beats
  them. Check for three things, each of which now wins where it could not
  win over an inline style:
  - a rule with an id in its selector that reaches a button or a field
    (`#app button:hover`, Tailwind 3's `important: "#app"`);
  - `core.css` imported into a cascade layer, which puts it under every
    unlayered app rule: import it unlayered;
  - these components inside a shadow root, where the stylesheet has to be
    loaded too.
- **Small edges that moved.** A control inside a `<fieldset disabled>` is now
  dimmed like one with `disabled` on itself. A `Button` given a `size` the
  system doesn't know is drawn at `md` instead of with the browser's padding.
- **An `Icon` gets its `display` from `core.css` now, not an inline style**,
  and is inline directly inside a `Button` (beside a label) or a `Chip`; see
  Fixed. Three things to check in an app:
  - A wrapper added to put an icon beside a label (`<span style={{ display:
    "flex", gap: 6 }}><Icon /> Add</span>`) still works, because the icon is
    no longer a direct child of the button. It can be deleted; type a space
    between the icon and the label instead.
  - A `Button` you turned into a flex row yourself (`style={{ display:
    "flex", gap: 6 }}` on the Button, with the `Icon` directly inside) keeps
    its layout, but the glyph is lifted by about 1px, and with a 20px
    icon the button is the height of its label (about 2px shorter). Drop the
    style to get the built-in layout.
  - `Button` now sets `data-icon-only` when its only child is an `Icon`.
    Plain-HTML buttons that hold only an `<svg class="ds-icon">` should set
    it too (`guidelines/plain-html.md`). It looks at the child itself, so an
    icon-only button whose `Icon` is inside your own component or a fragment
    is not marked, and is about 1.5px shorter than before (the height of a
    button with a label). Pass `data-icon-only=""` to keep the old size.
  - A `Chip` holding only an icon is now the height of a chip with text
    (24px; it was 22px with a 12px icon and 26px with a 16px one).
- **Text controls are 16px on a touch screen** (#140), see Fixed. On a
  phone or tablet, check any screen with a form:
  - A boxed `Input` or `Select` is about 3px taller (44px to 47px), a
    `SearchField` the same, a small `SearchField` about 4px taller, and a
    three-line `Textarea` about 9px taller.
  - In a `Field` row the value is now larger than its label (16px beside
    13px), and a bare `Select`'s value goes from 12px to 16px.
  - A row or toolbar given a fixed height to fit a field will clip it; let
    it size itself.
  - `SearchField`'s type now comes from `core.css`, not an inline style, and
    it carries `data-size="sm"` when small.
  - An app that set `maximum-scale=1` or `user-scalable=no` in its viewport
    tag to stop the zoom should take it out: it also stops pinch zoom, and
    it is no longer needed.

### Added

- **`Row` takes `href`, `as` and `selected`** (#100). `href` makes the row an
  `<a>`; `as` swaps in the app's router link (`as={Link}`); `selected` tints
  the current row and sets `aria-current`. Use them instead of wrapping a row.
- **`ds-group-list`**, the class on a `Group`'s card. Plain HTML puts it on
  the card that holds its rows so wrapped rows keep their separators.
- **`ds-check`, a command apps run in CI** (#103). It counts hard-coded
  colours, Tailwind palette classes, font sizes and radii in an app's source,
  compares them with a committed baseline (`ds-check.json`) and fails when
  any count goes up, or goes down without the baseline being updated.
  `npx ds-check --update` writes the baseline;
  `ADOPTING.md`, step 10, has the rest. Nothing changes for an app until it
  adds the step.
- **`SideNav` can be an app's main sidebar** (#101). Items take `href`
  (with `linkAs` for the router's link), `badge` and `linkProps`;
  `{ heading: "…" }` and `{ divider: true }` go between items; `header` and
  `footer` are slots above and below; `collapsed` gives an icon-only rail;
  `backHref` makes the phone's back bar a link; `onChange` is optional.
  `--sidenav-width` sets the rail's column beside a page.
- **The rail in plain HTML.** The `ds-sidenav-*` classes carry the whole
  layout, and `SideNav.prompt.md` has the markup.
- **A desktop page shell: `PageShell` and `PageHeading`.** `PageShell` is the
  column a page sits in: one of three widths (`width="narrow"`, the default,
  `"wide"`, or `"full"` for no cap), the gutter around it and one gap between
  its blocks. `PageHeading` is the page's title: the name at the left in
  `--type-heading`, an optional muted line under it, and the page's actions
  at the far end, which drop under the title when the two don't fit on one
  line. The page is
  left-aligned beside a sidebar; `align="center"` is for an app without one.
  The layout is all in `core.css` (`.ds-page`, `.ds-page-heading`), so plain
  HTML gets the same page. `PageHeader`, the phone's pinned bar, is
  unchanged. A `Toolbar` directly inside a `PageShell` has no vertical
  padding of its own; anywhere else it is as before. See `guidelines/page.md`.
- **Page tokens**: `--page-narrow` (640px), `--page` (960px), `--page-wide`
  (1280px), `--page-gutter` (16px on a phone, growing to 32px) and
  `--section-gap` (24px).
- **A second density, `data-density="comfortable"`**, for a screen that is
  touched or read from further away: a workbench tablet, a kiosk, a wall
  dashboard. Set it on `<html>`, or on one page's wrapper. Every small type
  role goes up about two pixels (row labels 13 to 15px, section heads 10 to
  12px, text fields 14 to 16px, nothing under 11px), rows, glyph tiles and
  the chrome grow with it, and `Button`, `Input`, `Select`, `Segmented` and a
  one-line `Row` are drawn at 44px or more for any pointer; `Switch`, `Checkbox`,
  `Swatches` and `SideNav`'s rail grow too. It is an attribute and variables
  (`tokens/density.css`), with no prop, so a Jinja or static page gets it the
  same way. Use it in place of redefining `--type-*` in an app's stylesheet.
  `guidelines/density.md` has every value and where it stops.
- Guideline placeholders `{{comfortable:…}}`, `{{comfortable-px:…}}` and
  `{{comfortable-spec:…}}`, which state a token's value at that density.
- **Layer tokens** in `tokens/materials.css`: `--layer-sticky` (700),
  `--layer-sheet` (900), `--layer-dialog` (920), `--layer-popover` (950) and
  `--layer-toast` (1000). `PageHeader`, `TabBar`, `Sheet`, `Popover` and
  `Toast` read them instead of a number written into each component, so an
  app can place its own overlays relative to them. The order is in the
  elevation guideline (#119).
- **`Dialog`**: a centred panel over a dimmed page, for a confirmation or a
  short form. `title`, `actions` (the row of buttons), `width` (`"sm"` 400px,
  `"md"` 560px, or a length) and `dismissible` (false for a question that
  must be answered: no close button, and Escape and a click outside do
  nothing). Focus moves in, stays in, and returns to the opener. It sits on
  `--layer-dialog`, under a `Popover` opened from inside it. New token
  `--scrim`, the dim behind it (#117).
- **`Button variant="danger"`**: a solid `--danger` fill with an `--on-danger`
  label, for the final step of a destructive action (the button inside the
  confirmation, not the one that opens it). The colour check now holds that
  label to 4.5:1 in both themes (#118).
- **Named breakpoints**: tablet at 720px and desktop at 1100px. They are
  `--bp-tablet` and `--bp-desktop` in `tokens/spacing.css`, and
  `BREAKPOINTS`, `up()` and `below()` from
  `@misterbeardy/design-system/breakpoints` for `matchMedia` and framework
  config. A new guideline, `guidelines/breakpoints.md`, has the two media
  queries to copy and says what changes at each width; `ADOPTING.md` has the
  Tailwind setting (#120).
- **`Progress`**: a bar for a job the person is waiting on. `value` and
  `max` fill it; without a `value` it is indeterminate, a band that travels
  the track (and holds still under reduced motion). `label` sits above it
  with the percentage, or `valueText` ("3 of 12 files"), opposite. Tones
  `accent`, `success`, `warning`, `danger`; sizes `sm` and `md` (#124).
- **`Table`**: records compared across the same few fields. `columns`
  (`numeric` ones are right-aligned in the mono face with tabular figures),
  `rows`, `rowKey`, `header`, `label`, `footer`, `dense` and `empty`; a
  column also takes `nowrap`, `align`, `width`, `render` and `rowHeader`. It scrolls
  sideways inside its own card when the columns don't fit, so a wide table
  never widens the page. The look is in `core.css`, so a plain
  `<table class="ds-table">` inside `<div class="ds-table-wrap">` gets it
  without React (#125).
- **`Tabs`**: the sections of one page, each with its own panel, for when
  there are more than a `Segmented` holds. `items` (each with an optional
  `count`), `value`, `onChange`, `label`, and the current panel as
  `children`. A real tablist: arrow keys, Home and End move along the row,
  and `activation="manual"` makes Enter or Space choose. The row scrolls sideways on
  one line when it doesn't fit (#126).
- **`SearchField`**: a search or filter box with a magnifier, a clear button
  that appears once there is text, and an optional `count` of what's left
  that is read out when it changes. `label` is required and doubles as the
  placeholder. Works held (`value`, `onChange`) or in a plain form (`name`);
  sizes `md` and `sm` (#127).
- **`Badge`**: a count or a dot on something else. Wrap a control and it
  rides on the top corner; alone, it sits inline at the end of a `Row`.
  `count` (0 shows nothing; past `max` it reads "99+"), `dot`, `showZero`,
  tones `accent`, `neutral` and `danger`, and a `label` read out in place of
  the bare number when it is used alone. It mirrors in a right-to-left layout. The colour check now holds `--on-danger` on `--danger` to
  4.5:1 (#129).
- **`Menu`**: a list of actions behind a button. `items` (with `icon`, `hint`,
  `danger`, `disabled`, `href` and separators), `onSelect(id)`, `align` and
  `placement`. Arrow keys move, letters jump to an item, Escape closes, and
  focus returns to the trigger. It is drawn on the body, so a scrolling table
  can't clip it (#128).
- **Icon `more`**: three dots, for the button that opens a menu.
- **`Tooltip`**: a short label beside a control on hover and on keyboard
  focus, hidden on Escape, on blur and on press. It flips below when there is
  no room above, follows the control on scroll, and is drawn on the body, so
  nothing clips it.
  New token `--type-tooltip` (#130).
- **`Slider`**: a number picked by dragging, on a real range input. `value`,
  `min`, `max`, `step`, a `label` with the value shown beside it, `format`
  for the unit, `onChange` along the drag and `onChangeEnd` when it ends.
  Works alone or inside a `Field` (#131).
- **`styles-without-fonts.css`**: everything in `styles.css` except
  `tokens/fonts.css`, for an app that loads the two faces itself. It replaces
  the hand-written list of token files that five apps carry. `npm run check`
  now fails if the two entry points list different files, or if a
  `tokens/*.css` file is in neither or is missing from `package.json`'s
  `exports` (#122).
- **Plain HTML can draw the six basic controls.** `Button`, `Input`,
  `Select`, `Textarea`, `Card` and `Chip` take their whole look from classes
  and attributes in `core.css` (`ds-button` + `data-variant` and `data-size`,
  `ds-input`, `ds-select-wrap`, `ds-textarea`, `ds-card`, `ds-chip` +
  `data-tone`), and the React components render exactly those, so the two
  can't drift. An `<a class="ds-button">` is drawn as a button too.
  `guidelines/plain-html.md` has the markup (#121).
- **Component tests.** `npm test` renders every exported component in a
  browser and checks that none throws or logs a React warning, that each draws
  in light and dark and fits a 390px screen, that every control shows a focus
  ring, that the controls with keyboard behaviour of their own respond to it,
  and that Popover, Sheet, Dialog, Menu, Tooltip and Toast open in the right
  place and give focus back when they close. CI runs it on every pull
  request. Nothing changes for apps: the tests are not in the published
  package. (#123)

### Changed

- **`ADOPTING.md` names two supported import routes** and no longer offers
  the file-by-file one. It also drops the claim that `styles.css` downloads
  fonts from Google, which stopped being true in 1.0.
- **`Card` and `Chip` now carry a class (`ds-card`, `ds-chip`)**, merged with
  any `className` they are given.
- **The registry says which rows are in use, and That'll Be 5 Bucks keeps
  its orange** (#104). The app has pasted `accentCssFor("commandcenter")`
  (hue 45) since 1.4.0, while its own `fivebucks` row said teal (hue 185),
  a colour it never showed. The `fivebucks` row is now that orange (hue 45,
  chroma 0.15), and the `commandcenter` row is gone: its key still works
  and gives the same CSS, byte for byte, until the next major release. No
  app's colours move by upgrading; anything that read the `fivebucks` row
  directly (a press kit, a mock-up) now gets hue 45 where it got 185. The
  teal is free for another app.
  The header states the rule (one row per app, used under its own key).

### Fixed

- **`Segmented` works from the keyboard like the radio group it says it is.**
  It announced `role="radiogroup"` but every option was its own Tab stop and
  the arrow keys did nothing. Now Tab lands on the chosen option only (the
  first one when nothing is chosen), the arrow keys move the choice and wrap
  round (mirrored in a right-to-left page), and Home and End jump to the
  ends, the same as `Swatches`. It looks the same. An `onKeyDown` passed to
  `Segmented` still runs first, and calling `preventDefault()` in it stops
  the move. (#148)
- **A wrapped `Row` lost its separator** (#100), see Upgrading.
- **The type-scale guideline named the deprecated `--text-*` shorthands**
  (#105). It now says `--type-*`.
- **`Popover`**: a `Menu` opened from inside a popover is treated as part of
  it. Choosing an item or pressing Escape in the menu no longer closes the
  popover.
- **An `Icon` and its label sit on one line in a `Button` and a `Chip`.**
  `<Button><Icon name="plus" /> Add trip</Button>`, the example in the Icon
  docs, drew the icon above the text, because an icon is a block. Directly
  inside a Button or a Chip it now joins the line of text, centred on the
  label, and adds no height. A text-only button, a button whose only child
  is an `Icon`, and a chip without an icon are unchanged, pixel for pixel.
  (#143)
- **Focusing a text field no longer zooms the page on an iPhone** (#140).
  Safari zooms in on a field whose type is under 16px and stays zoomed.
  `Input`, `Select`, `Textarea` and `SearchField` are now 16px on a touch
  screen (`pointer: coarse`), boxed or bare in a `Field`. With a mouse
  nothing changes.

### Documentation

- **`ADOPTING.md` has the full shadcn/ui bridge** (#107): the variable map,
  and what to do about the three names shadcn and the design system both use
  (`--border`, `--accent`, `--radius`).

## [1.5.0] — 2026-11-18

The warning colour moves from amber toward olive-gold in every app, most apps
get a new data-colour order, the system's buttons stop picking up an app's
global `button` styles, and `Swatches` and `SideNav` are new. Read
**Upgrading**: the first three can change what an app shows.

### Upgrading

- **Pin `#v1.5.0`.** Nothing is removed or renamed, so no code has to
  change, but three things can change what an app shows, below.
- **The warning colour moves from hue 80 to about hue 98, in every app.**
  `--warning`, `--warning-soft` and `--warning-text` (light, dark and both
  high-contrast sets) take new hues (98 for the solid, 95 to 100 for the soft
  and text), from amber toward olive-gold. Lightness and chroma stay, except
  the high-contrast light `--warning-text` (L 0.43 to 0.42, to stay at 7:1);
  all 429 colour checks pass. At H80 it sat 5 to 10 degrees from OneOfUs and
  IdleAirport and 35 from Command Center (H45), where an orange accent and a
  warning banner read as the same colour; at H98 it is 23 or more from each.
  Three things to check when you move to this release:
  - **An app that redefines the warning tokens** keeps the old colour until it
    changes its own copy: That Will Be Five Bucks does this in
    `src/app/globals.css`. Delete the override, or set the new values.
  - **A vendored copy of `tokens/colors.css`** (Infra Console) changes only
    when it is re-vendored.
  - **Wes Cup (H95) and Infra Console (H125, in dark)** sit closest to the new
    warning; a warning chip and an accent chip can look alike there. The label
    or icon, as always, is what tells them apart. The first data colour
    (`--data-1`, H95) is also close to it; `status.md` says so.
- **Data colours come in a new order for most apps** (#73). `dataOrderFor()`
  now moves every slot within 15 of the app's accent, in the light or the dark
  theme, to the end, where it used to move only the one nearest in light. An
  app that assigns series with `dataOrderFor()` gets different colours for
  them: IdleAirport's first series is plum (`--data-2`) instead of ochre, which
  sat beside its amber accent in dark. Orders for every app are in
  `app-registry.js`; Command Center's doesn't change. An app that hard-coded
  slots changes nothing, but can read its new order there.
- **An app's global `button` styles no longer reach the system's buttons**
  (#73). If an app relied on them (a hover lift on `Row`s, say), they stop
  applying; an app that wrote resets for `Row` and `Segmented` can delete them.

### Added

- **The system's buttons reset what they don't set** (#73). `Row`, `Segmented`,
  `TabBar`, `Button` and the new `Swatches` and `SideNav` render real
  `<button>`s, so an app's `button { … }` and `button:hover { … }` rules used
  to give them uppercase labels, a pill radius, a drop shadow and a hover lift.
  `core.css` now resets the properties each one leaves to the stylesheet
  (transform, shadow, text-transform, letter-spacing, margin, minimum sizes,
  and Row's background, border and radius), at a specificity that beats
  `button:hover` but not an app rule written more specifically.
- **`Swatches`** (#73): pick one colour from a few, a theme or a livery
  preset. A `radiogroup` of round chips with a ring in ink on the chosen one;
  arrow keys, Home and End move and choose, disabled options are skipped, and
  each chip's name is its accessible label and tooltip. `color` takes any CSS
  background, so a two-tone preset is a gradient. 28px chips, 32px with 44px
  tap areas on a touch screen.
- **`SideNav`** (#73): the pages inside one part of an app (a settings
  screen), down its side, with one level of sections. A section opens and
  closes under its name, and opening one goes to its first page. Below
  `narrow` (700px) it becomes chevron `Row`s in `Group`s, a section's pages
  under its name. Given the page as `children`, it lays it out beside the
  rail, or on a phone shows the list or the page under a back bar
  (`onChange(null)`), moving focus to the page's heading and back to its row.
- A `chevron-left` icon, for the back bar.
- `app-registry.js` rows carry `dataOrder` (the whole order) and exports
  `DATA_NEAR_ACCENT`; `dataLast` stays on every row as the order's last slot.

## [1.4.0] — 2026-11-04

The accent registry gains a row for Command Center, the surfacebuddy web app.

### Upgrading

- **Pin `#v1.4.0`.** Nothing to change for an app that doesn't use the new key.
  The surfacebuddy web app moves its pin from `#v1.3.0` and re-prints its
  accent block with `accentCssFor("commandcenter")`, which it pastes today.

### Added

- **Command Center has an accent.** The registry gains a `commandcenter` row
  (hue 45, chroma 0.15, the only open slot) for the surfacebuddy web app, whose
  stand-in olive at hue 125 shared Infra Console's.

## [1.3.0] — 2026-11-03

The two typefaces ship with the package, so nothing loads from Google. `Popover`
can sit beside what it edits, there's an `info` tone, and `Row` takes `help`.
Nothing moves unless an app uses the new props, and an app that imports
`styles.css` gets the same faces from its own origin. A vendored copy of
`fonts.css`, or a `postcss-import` setup, needs a change: see Upgrading.

### Upgrading

- **Pin `#v1.3.0`.** The fonts are in the package (#82). `styles.css` (through
  `tokens/fonts.css`) now declares Space Grotesk and JetBrains Mono from files
  in `fonts/`, so the page, the build and a strict Content-Security-Policy no
  longer need `fonts.googleapis.com` or `fonts.gstatic.com`. An app that
  imports `styles.css` changes nothing and gets the same faces, in the same
  subsets, from its own origin; it can delete a Google `<link>` or
  `next/font/google` for those two families. An app that skips `fonts.css` and
  loads its own copies is unaffected. `ADOPTING.md` shows the
  `next/font/local` setup. Two things to check:
  - **A copy you vendored** (a static page, a mockup that links
    `tokens/fonts.css`): copy `fonts/` next to `tokens/` too, or the page
    falls back to system faces without an error.
  - **An app that inlines `@import "@misterbeardy/design-system/styles.css"`
    through `postcss-import`** (some Tailwind v3 setups) rather than importing
    it from JavaScript: that tool doesn't rebase `url()`, so the font paths
    resolve against the app's own CSS and the build fails with "Module not
    found". Import the stylesheet from JavaScript, as the guide shows.

### Added

- **Space Grotesk and JetBrains Mono ship with the package** (#82): `fonts/`
  holds every subset Google served for them (latin, latin-ext and Vietnamese
  for both, plus Cyrillic and Greek for JetBrains Mono), each a variable
  WOFF2 covering weights 400 to 700, about 114 KB in all, with each family's
  SIL Open Font License text, exported as
  `@misterbeardy/design-system/fonts/*`. `tokens/fonts.css` declares them with
  `@font-face` (`font-display: swap`, Google's own `unicode-range` per subset,
  so a page downloads only the subsets its text uses) in place of the Google
  `@import`, keeping `--font-display` and `--font-mono` and their fallback
  stacks.
- **An `info` status tone** (#73): `--info`, `--info-soft`, `--info-text` and
  `--on-info`, in light, dark and both high-contrast sets, for information that
  isn't an outcome (a hint, a note, "new"). `Chip`, `Banner` (with the info
  icon), `GlyphTile` and `StatStrip`'s `subTone` take `tone="info"`. It is a
  blue at lower chroma than the accents; where an app's accent is a blue too,
  keep the label or icon, not the hue, as the difference. Nothing changes
  unless an app uses it.
- **`Row` takes `help`** (#73): the full description of a setting, behind an ⓘ
  button after the row's control that opens it under the row (`aria-expanded`
  and `aria-controls`; `defaultHelpOpen` starts it open). Keep a one-line `sub`
  for anything a person must not skim past. Ignored on a row with `onClick`.
- **A map base-layer guideline** (`map.md`, with a card): land, water,
  boundary and label colours derived from the neutrals, light and dark. Water
  in light is a cool tint (`--info` mixed into `--bg`), because pure warm
  neutral makes coastlines vanish.
- **`status.md`** says how to tell an accent near the warning hue (70–80) from
  `--warning`, and an info chip from an accent chip, without relying on hue.
- **`ADOPTING.md`**: an app's own tokens need their own `prefers-contrast:
  more` values, and a screen moves to the system whole, not half at a time.
- **`Popover` can sit beside what it edits** (#74). Pass `anchor` (an element,
  ref or function) and the panel opens to the right of it, or the left when
  there's no room, lined up with its top, and follows it on scroll and resize.
  `pointer` adds a pointer aimed at the anchor. Below `narrow` (700px) it
  becomes a bottom sheet with the anchor scrolled above it (`topInset` clears a
  sticky bar), as it does when neither side of the anchor has room. `.ds-editing` outlines the target. Nothing changes unless an
  app passes `anchor`.

## [1.2.0] — 2026-10-13

`Row` can wrap its text, and shows the full string in a tooltip. Nothing moves
unless an app passes `wrap`.

### Upgrading

- **Pin `#v1.2.0`.** Nothing to change. Pass `wrap` to a `Row` whose label or
  sub-label can run long and has no hover to read it on (a phone): it then
  flows onto more lines instead of ending in an ellipsis. Every string label
  and sub-label also carries a `title` now, so a native tooltip appears on
  hover where text was cut.

### Added

- `Row` takes `wrap`: label and sub-label flow onto more lines instead of
  ending in an ellipsis. Off by default, so nothing moves.
- **Notes and Save in the mockup picker**, so the person deciding can say
  "saved" instead of reporting their choices by hand. A Notes field (grows to
  about four lines, draft kept in `localStorage`, a dot in the collapsed pill
  when it has text) and a Save button (or `S`). In a claude.ai artifact that
  declares `capabilities: {db: {}, user: {}}`, Save writes
  `mockup-saves/<timestamp>` and `mockup-saves/latest`: the title, URL, time,
  every row's value, label, letter and whether it was recommended, the notes
  and the viewer's id. With no db (a local file), it copies the same JSON to
  the clipboard and downloads `mockup-choices-<slug>-<timestamp>.json`, and
  says which. The button reads "Saved ✓ 14:32" after a save, an "unsaved
  changes" marker shows while things differ from it, and errors show inline.
  `mount({ save: false | { collection } })`, `MockupPicker.save()` and
  `MockupPicker.notes()`; `guidelines/mockups.md` and `SKILL.md` say to
  publish mockups with `db` and read the saves with ArtifactData. Both also list the
  artifact viewer's CSP rules that break mockups silently (one skeleton-less
  file, `data:` images, CDN-only scripts, no query string, no downloads, one
  page per mockup).

- **`infraconsole` in the app registry**: hue 125, chroma 0.13, for the
  homelab's infra-console (MisterBeardy/home-infrastructure, issue 148). An
  olive in the widest open gap, between Wes Cup and ParametricChaos, and it
  passes every colour check in both themes. `dataLast` is 1, the slot nearest
  it.

- **The mockup picker, and the rule that every mockup uses it**
  (`components/mockup/mockup-picker.js`, `guidelines/mockups.md`). A floating
  dark panel with one row per open design choice: each button sets an
  attribute on `<html>` and the mockup's CSS draws that option, so A and B are
  compared on the real layout, on one page. A Theme row (light / dark /
  system) is built in; the recommended option is marked and is where the page
  starts; the URL carries the state (`?accent=45&mock=min|off`); `A` / `B`
  pick and `X` flips on the active row; it collapses to a pill and is a bottom
  sheet at phone width. Dependency-free, tokens only, and for mockups, never
  an app: `SKILL.md` now says every mockup with open choices presents them
  this way instead of as separate pages or screenshots. Also exported as
  `@misterbeardy/design-system/mockup-picker`.

- **`sessionlog` in the app registry**: hue 340, chroma 0.15, for the
  session log portal (MisterBeardy/gh-dashboard, issue 155). A magenta-pink in
  the widest open gap, between Modeler and ScoreACardGame, and it passes every
  colour check in both themes. `dataLast` is 2, the slot nearest it.

- **`PRESSKIT.md`: presskits are part of the design system.** The format an
  app's `presskit/` folder follows for lookwhatibuilt.today, moved here from
  that repo, and when to refresh it: a new app, after a design-system
  upgrade, and after a feature worth showing off. One short prompt covers
  all three. `ADOPTING.md` (step 8) and `UPGRADING-1.0.md` (step 10) end with
  it, and it ships in the package, so every app has it in `node_modules`.

### Changed

- **`UPGRADING-1.0.md` starts with "Before you start: check the app"**, the
  problems a build won't show: `dev` behind `main`, your own variables with
  the system's names, `data-theme` used for something else, backgrounds fixed
  to one theme, white text on the accent, fonts loaded twice, emoji as icons,
  and what the screenshots will need. `ADOPTING.md` points to it. Found by
  checking all twelve apps before their upgrades.
- **`ADOPTING.md` step 5 warns that Tailwind 4's `rounded-*` read the
  system's radii.** `--radius-sm/md/lg/xl` are 6, 10, 14 and 20px here and 4,
  6, 8 and 12px in Tailwind, so importing the tokens makes every `rounded-*`
  rounder. The step says how to keep Tailwind's scale until the screens move
  over. Found by whatwillimodel.today's Tailwind 4 upgrade.
- `Row` puts the full text of a string label or sub-label in its `title`: a
  native tooltip on hover, so text the ellipsis cut can be read.

## [1.1.0] — 2026-09-24

Registry names that match lookwhatibuilt.today's naming convention (RFC-011),
and a registry row for the card game. Nothing renders differently: the renamed
keys give the same colours as before.

### Upgrading

- **Pin `#v1.1.0`**, and use each app's new key: `wescup` (was `drinkwin`),
  `modeler` (was `whatwillithink`) and `scoreacardgame` (new).
- **Two app keys are renamed; the old ones still work.** `drinkwin` is now
  `wescup` and `whatwillithink` is now `modeler`, to match each project's slug
  under lookwhatibuilt.today's naming convention (RFC-011). The old keys give
  the same colours in `accentTokensFor`, `accentCssFor` and `dataOrderFor`, so
  nothing breaks. Move to the new key when you next upgrade; the old ones are
  removed at the next major release.

### Added

- **`scoreacardgame` in the app registry**: hue 20, chroma 0.16. It sits in the
  widest open gap, between Modeler and OneOfUs, and passes every colour check
  in both themes.
- **`ALIASES` and `appFor(key)` in `app-registry.js`.** `ALIASES` maps each
  renamed key to its new one; `appFor` returns an app's registry row and
  follows a renamed key.

## [1.0.1] — 2026-09-23

A documentation release. The 1.0 upgrade guide is corrected by following it
on three apps (that-will-be-five-bucks from v0.3.0, oneofus.beer and
idrovewhere.today from v0.1.2), and `ADOPTING.md` now says an app sets its own
text in the system's faces. No component, token or class changed, so nothing
renders differently.

### Upgrading

- **Pin `#v1.0.1` rather than `#v1.0.0`**, so the `UPGRADING-1.0.md` and
  `ADOPTING.md` in your `node_modules` are the corrected ones. The package
  code is identical.

### Changed

- **`ADOPTING.md` now says to set the page's own text in the system's faces**,
  not just the components': `body` in `--font-display`, numbers and data in
  `--font-mono`, no other faces loaded, and for Tailwind 4, `--font-sans`
  mapped and `--font-mono` left out of `@theme`. Its `CLAUDE.md` template and
  the Claude Design conventions header say the same. Found auditing the apps'
  fonts: idrovewhere.today still sets its own text in Geist and Geist Mono.
  No package change.

### Fixed

- **`UPGRADING-1.0.md` corrected after a second test upgrade**, on
  that-will-be-five-bucks from v0.3.0:
  - Step 2 now installs the tag by name. Editing it in `package.json` and
    running `npm install` leaves a GitHub dependency on its old version.
  - Step 5 now says to delete every other accent declaration: one on a
    more specific selector silently outranks the pasted block. It also
    says high contrast reaches only the accent in an app that sets its
    own neutrals.
  - Step 6's search now lists only the 26 type tokens. It used to list an
    app's own `--text-*` colours too, such as `--text-faint`. The 1.0.0
    notes below have the same slip: rename only the names they list, not
    "every `var(--text-…)`".
  - Step 8: shorter controls aren't only a Tailwind effect.

  `ADOPTING.md` gets the same accent warning. No package change.
- **`UPGRADING-1.0.md` refined after a third test upgrade**, on oneofus.beer
  from v0.1.2. Step 5's accent search now looks only at stylesheets, and
  says a stylesheet the app never loads can be ignored. Step 6 now splits
  into two searches: copied type tokens to delete, then uses to rename.
  No package change.
- **`UPGRADING-1.0.md`, step 4:** in a Tailwind 4 app `--font-mono` is also
  Tailwind's own `font-mono` variable, so pointing it at JetBrains Mono
  changes every `font-mono` in the app. Found upgrading idrovewhere.today.
  No package change.

## [1.0.0] — 2026-09-23

The first stable release. From here the public API (every component's props,
the tokens, the classes) only changes in a major version, so an app on 1.x can
take any 1.x release without editing its code. What 1.0 adds over 0.8.0: the
API made consistent before it's frozen (#46), a high-contrast theme that turns
on with the reader's system setting (#18), `tokens/fonts.css`, so every app
can import the type scale (#47), and a build that fails on an undocumented
token (#44).

### Upgrading

**Moving from any 0.x version? Start with `UPGRADING-1.0.md`**, which
collects every step from v0.1.0 onwards, in order, marked by the version it
applies to. (#47)

- **Paste your accent block again.** `accentCssFor("<app-key>")` now prints
  a third part, `@media (prefers-contrast: more) { … }`, with your app's
  high-contrast accent. Your block comes after the package's CSS, so an old
  one without that part keeps your primary buttons at normal contrast when a
  reader asks for more. (#18)
- **Input and Textarea placeholders** are `--text-muted` instead of the
  browser's grey: warmer in light, lighter in dark, where the browser's grey
  was 3.2:1 on the surface, under the 4.5:1 floor. (#18)

The public API was reviewed as a whole before 1.0 (#46), and everything that
named one idea two ways now names it one way. Each change below is a rename:
nothing renders differently.

- **Type tokens are `--type-*`.** The 26 font shorthands move from `--text-*`
  to `--type-*`: `font: var(--text-body)` becomes `font: var(--type-body)`,
  and the same for `display`, `heading`, `subhead`, `label`, `row-label`,
  `row-sub`, `row-value`, `section`, `stat`, `stat-label`, `button`,
  `button-sm`, `input`, `segment`, `segment-sm`, `segment-sub`, `chip`,
  `chip-display`, `tile-label`, `tile-value`, `tile-sub`, `page-sub`, `tab`,
  `message-title` and `message`. `--text-ink` and `--text-muted` are colours
  and **don't change**. The old names still work, as aliases, until 2.0: to
  move now, replace every `var(--text-…)` in your CSS that isn't `--text-ink`
  or `--text-muted`.
- **The Google Fonts download has its own file, `tokens/fonts.css`**, along
  with `--font-display` and `--font-mono`. `tokens/typography.css` is now just
  the type scale and downloads nothing, so every app can import it. Apps that
  import `styles.css` see no change. Apps that import token files one by one
  should now import `typography.css` too: without it, since 0.4.0, Button,
  Chip, StatTile and every other component have fallen back to the page's
  font. Add `fonts.css` as well unless you host the fonts yourself, in which
  case keep setting the two families in your own CSS. If you copied the type
  tokens into your CSS by hand, delete the copy and import the file. Found by
  testing the 1.0 upgrade guide on idrovewhere.today (#47).
- **`PageHeader`:** `actions` → `trailing`, `subtitle` → `sub`.
- **`Banner`:** `onDismiss` → `onClose`, `dismissLabel` → `closeLabel`.
- **`Toast`:** `inline` → `fixed={false}`. The polarity flips: `fixed`
  defaults to `true`, as TabBar's does.
- **`StatStrip`:** `subTone: "muted"` → `subTone: "neutral"`. The type of a
  `stats` entry is `StatStripItem`, not `Stat`.
- **`Checkbox`:** `onChange` is required in the types, as Switch's is.
  A checkbox without one couldn't be ticked anyway.
- **`.material-glass` → `.ds-glass`**, the one public class that lacked the
  `ds-` prefix.

None of the renamed props is used by an app today; the type tokens are, in
about 20 places across two apps, and the aliases cover them.

### Added

- **A high-contrast theme.** When the reader's system asks for more contrast
  (`prefers-contrast: more`), the tokens move by themselves, in light and
  dark: every text colour to 7:1 on every surface it sits on (4.5:1 for large
  text), every border to 3:1, status fills to 4.5:1 under their glyphs, and
  separators to a full 1px. It's the same warm palette, moved only as far as
  each role needs; ink, the surfaces and the data palette already pass. The
  Segmented track and the Banner, told apart by shade alone before, get an
  edge, and the Sheet and TabBar turn opaque, since text on glass has no
  fixed contrast. Each app's accent gets a high-contrast value from the
  registry. `npm run check` holds all of it to target for every app in both
  themes, and `guidelines/contrast.md` documents it. Light and dark are
  unchanged. (#18)
- `guidelines/motion.md`: the four durations and three curves, what each is
  for, and why motion never carries meaning. Motion was the one token family
  with no guideline; the check below found it. (#44)

### Changed

- The guideline build now fails when a token in `tokens/*.css` is named by
  no guideline, and says which. It already caught a guideline stating a wrong
  value; this catches a token nobody documented, which is how `--type-page-sub`,
  `--type-tab` and the message roles each went unlisted for a release. It also
  filled the gaps it found: `--on-neutral` in the neutrals table, and the
  glass recipe's `--glass-blur` and `--glass-saturate` in the elevation
  guide. The deprecated `--text-*` aliases are exempt, with the reason in
  the script. (#44)
- The conventions header the Claude Design agent reads lists the chrome
  tokens (`--type-page-sub`, `--type-tab`, `--header-height`,
  `--tabbar-height`) and `--type-label`, names the Popover among the three
  things that carry a shadow, and describes what `_ds_bundle.css` holds as it
  is now. It reaches the project at the 1.0 sync. (#45)
- Every `label` that's read by screen readers but not shown now says so, in
  the same words, where it's declared (Segmented, Switch, Sheet, Popover,
  TabBar, Toolbar, Icon, Skeleton). Toast's `action` says why it's an object
  where Banner's and EmptyState's are nodes. (#46)
- Work now lands on `dev`, and `main` moves only at a major release: the
  next version on `main` is 1.0.0. Until then an app that needs something
  early can pin a pre-release tag on `dev` (`v1.0.0-beta.1`, …); pinning
  `v0.8.0` keeps working exactly as before. `CONTRIBUTING.md` has both
  routines, and CI runs on pushes to `dev` as well as `main`.

### Fixed

- `guidelines/elevation.md` still called the `Sheet` the one translucent
  surface; since 0.8.0 the `TabBar` is too, on the same argument, and
  `guidelines/chrome.md` already said so. It now says translucency is spent
  twice, and that the TabBar takes the recipe but not the shadow.

## [0.8.0] — 2026-09-23

Elevation and app chrome, and generated guidelines. (#11, #16, #20)

### Upgrading

- Nothing changes for existing code. This release adds components, tokens
  and documentation; no existing component, token or class behaves
  differently.
- The guidelines are still at `guidelines/*.md` and `guidelines/*.card.html`.
  They're now built from `guidelines/src/`, which the package also ships, so
  a copy of a guideline in an app should be taken from `guidelines/`, never
  `src/`: the sources hold `{{--token}}` placeholders instead of values.

### Added

- `Sheet` and `Popover`, the elevation vocabulary the tokens have described
  all along. `Sheet` is a panel over live content — a map, a canvas, a video:
  translucent, `--radius-xl` top corners, `--shadow-sheet`, and it never dims
  what's behind it. It isn't modal, so the content behind stays usable and
  reachable; Escape closes it, and so does dragging its handle down. `solid`
  and the reader's own reduced-transparency setting both give the opaque
  version. `Popover` is a small panel anchored to its trigger, with
  `--shadow-popover`, a focus trap, Escape, click-outside and focus returned
  to the trigger; it flips above or across when the viewport has no room.
  A new `guidelines/elevation.md` says what may float and when translucency
  is allowed. (#11)
- `PageHeader`, `Toolbar` and `TabBar` — the frame around the content, the
  level the kit had nothing for. `PageHeader` is one compact height and stays
  one: title centred, optional subtitle, one or two icon actions, sticky by
  default. `Toolbar` sits loose on the page background under it, with no
  surface of its own, and scrolls away with the list it filters; it's built
  from the controls the system already has. `TabBar` is bottom navigation with
  `--accent-text` on the current tab and nothing else, translucent on the same
  argument as the `Sheet` — the list runs under it and keeps moving. New
  tokens: `--header-height`, `--tabbar-height`, `--text-page-sub`,
  `--text-tab`. A new `guidelines/chrome.md` says which screens take which and
  how they compose with `Group`. (#16)

### Changed

- The guidelines are generated. `guidelines/*.md` and `guidelines/*.card.html`
  are now written by `npm run build` from `guidelines/src/`, with every token
  value filled in from `tokens/*.css`, and CI fails when they're out of date.
  They used to restate the values by hand in two forms, kept honest only by a
  note asking for both to be edited. Generating them also fixed the drift it
  was there to prevent: `type-scale.md` was missing `--text-message-title` and
  `--text-message` (added in 0.6.0), and `radius.md` still described
  `--radius-xl` as app-code-only after the `Sheet` started using it. Nothing an
  app imports changed. (#20)

## [0.7.0] — 2026-09-22

The house icon set, the form vocabulary, and a token audit. (#14, #15, #21)

### Upgrading

- **An `Input` marked `aria-invalid` now draws a 2px `--danger` border.**
  Before, the attribute changed nothing visually. An app that already sets it
  gets the error look for free; one that sets it on a field it doesn't mean to
  mark should stop setting it.
- Nothing else changes for existing code: the rest of this release is new
  components, new files and documentation.

### Added

- `Icon` and the house icon set: 16 glyphs (`check`, `close`, `plus`,
  `chevron-right`, `chevron-down`, `alert`, `info`, `inbox`, `search`,
  `calendar`, `pin`, `map`, `bolt`, `ruler`, `thermometer`, `trophy`) on a
  20×20 grid with a 1.75 stroke, drawn in `currentColor`. `<Icon name="pin" />`
  in React; `@misterbeardy/design-system/icons/pin.svg` without it.
  `ICON_NAMES` lists them and `IconName` types them. `icons/*.svg` is the
  single source: `npm run build` generates the component's data from it and
  fails on a glyph drawn off the house style. A new
  `guidelines/iconography.md` covers sizes, colour and adding one. (#15)
- The form vocabulary: `Field`, `Select`, `Textarea` and `Checkbox`. A form
  is a grouped list: each `Field` is a row in a `Group` with the label on the
  left and the control drawn bare on the right, and it wires the label,
  `aria-invalid` and `aria-describedby`. Errors turn the row `danger-text`
  with an alert glyph and a line saying how to fix it. `Select` is a native
  select. `Checkbox` is a real checkbox with an accent tick box, on its own
  or as a `row`. `Input` gains `bare`, and a 2px `--danger` border when
  `aria-invalid`. A new `guidelines/forms.md`; `npm run check` holds the
  checkbox outline and the invalid border at 3:1. (#14)

### Changed

- Every token with no component consumer now says what app code it's for,
  beside its definition: `--border-soft` (a quiet divider inside a card),
  `--radius-xl` (large panels), `--duration-fast`, `--duration-slow` and
  `--duration-slower`, and the glass and sheet-shadow tokens. None were
  removed: the apps use them. The readme says how to decide this for a new
  token. (#21)

### Fixed

- `guidelines/radius.md` gave `--radius-pill` as 9999px; it's 999px.

## [0.6.0] — 2026-09-22

Feedback and states, touch targets, and a changelog. (#12, #13, #17, #19)

### Upgrading

- **On touch screens, tappable Rows are 44px tall** (37.5px without a
  sub-label before). Mouse and trackpad are unchanged.
- Controls stacked closer than their 44px tap areas now overlap on touch:
  the later one takes the tap. Two small Buttons (33px) stacked need 11px
  between them.

### Added

- `CHANGELOG.md`, reconstructed back to 0.1.0, and a release routine in
  `CONTRIBUTING.md`. `npm run check` now fails when the package version has no
  entry here. (#19)
- On touch screens, every control takes taps across at least 44×44px: Button,
  Segmented options and the Switch through an invisible tap area, drawn at the
  same size; tappable Rows by growing to 44px. Before, only Input reached it:
  the Switch took taps across 23px, a small Button 34px, a Segmented option
  31px. (#17)
- `Banner` and `Toast`, for feedback. A Banner is an outcome that stays until
  it's dealt with, in its tone's `-soft` fill and `-text` ink: the one surface
  allowed a status tint. A Toast is a brief "that worked" over the page, one
  at a time, 5 seconds or 8 with an action, held while hovered or focused,
  announced through a live region. It's a surface card with a border and
  `--shadow-popover`. New type roles `--text-message-title` and
  `--text-message`. (#12)
- `Skeleton`, `EmptyState` and `ErrorState`, for loading, empty and failed
  content, and a "States and feedback" section in the readme saying which
  goes where (offline is a warning Banner). `npm run check` now also holds
  the Banner's text on its fill, and each app's Toast action, at 4.5:1. (#13)

## [0.5.0] — 2026-09-22

Accent contrast, on-colours and the data palette. (#8, #9, #10)

### Upgrading

- **Every app's light-theme accent is darker** (lightness 0.60 → 0.54), so its
  button label reaches 4.5:1. An app that sets its own accent should replace
  that block with the one `accentCssFor("<app-key>")` prints: the old values
  fail contrast and have no `--on-accent`.
- **Dark theme: labels and glyphs on coloured fills are now dark**, not white:
  the primary Button's label, every GlyphTile glyph, and the Switch knob when
  on.
- **StatStrip deltas** use the status `-text` colours instead of the solid
  fills, so they read darker in light and lighter in dark.
- **Data colour has a palette.** Replace hand-picked `GlyphTile color=` data
  colours with `data={1…6}`, in the order `dataOrderFor("<app-key>")` gives;
  chart series use `var(--data-1)` … `var(--data-6)`, counts
  `var(--ramp-1)` … `var(--ramp-7)`. `color=` still works, unchanged.

### Added

- On-colours: `--on-accent`, `--on-success`, `--on-warning`, `--on-danger`,
  `--on-neutral`. White in light, `#211f1c` in dark.
- The data palette `--data-1` … `--data-6` with `--on-data`: six category
  colours that stay distinguishable for colour-blind viewers, first slots most
  distinct.
- The sequential ramp `--ramp-1` … `--ramp-7`: a warm ink stepping only in
  lightness.
- `GlyphTile data={1…6}`.
- `accentTokensFor()`, `accentCssFor()`, `dataOrderFor()`, `DATA_SLOTS` and a
  `dataLast` field per app in `app-registry.js`.
- `npm run check` (118 checks, also in CI): the default accent matches the
  registry, and every label, glyph, data colour and ramp step meets its
  contrast and colour-blind separation floor, for every registered app.
- `guidelines/data.md` and its specimen card.

### Changed

- `accentFor()` uses lightness 0.54 for the light theme.
- `ADOPTING.md` tells apps to paste `accentCssFor` output instead of applying
  the formula by hand.

### Fixed

- `accentFor()` printed floating-point noise for some dark accents
  (`0.11900000000000001` for IdleAirport); it now rounds to four places.

## [0.4.0] — 2026-09-22

Correctness: states, types and consistency. (#2, #3, #4, #5, #6, #7)

### Upgrading

- **Controls in apps with a Tailwind preflight get 3–9px shorter.** Button,
  Chip, Input, Segmented and StatTile now fix their line height at 1.3 instead
  of inheriting the host's (Tailwind sets 1.5), so they're the same height in
  every app.
- **Secondary buttons are 2px shorter**, matching primary (40px).
- **Input now fits its container.** It overflowed by 30px without a host
  box-sizing reset; drop any workaround.
- **TypeScript now sees the prop types**, so code that leaned on untyped
  imports may surface type errors.
- A `className` on Row, Switch, Button or Input now adds to the component's
  own class instead of replacing it (which used to drop separators and focus
  rings).

### Added

- Focus rings on Button and Input, and disabled states that fade to 50% like
  Row and Switch.
- Eleven control and tile type tokens (`--text-button`, `--text-input`,
  `--text-chip`, `--text-segment`, `--text-tile-value` and the rest); the
  components use them instead of literal sizes.
- A `types` entry in `package.json`.
- CI that fails when the committed `dist/` doesn't match the sources.

### Changed

- `--row-inset` is derived with `calc()`, and Row moves it for a GlyphTile
  with its own `size`.
- Chip tracking is `--tracking-caps` (0.05em, was 0.04em).

### Fixed

- `readme.md` and `ADOPTING.md` still told Next.js apps to add
  `transpilePackages`, and the readme listed files that aren't in the repo.
- `index.d.ts` used the global `JSX` namespace, which `@types/react` 19
  removed.

## [0.3.0] — 2026-08-20

### Upgrading

- `transpilePackages` is no longer needed. It's harmless if it stays.
- **Known issue: TypeScript lost the package's prop types in this release.**
  Moving the entry to `dist/index.js` left no types beside it, and the package
  declared no `types` entry. Fixed in 0.4.0.

### Changed

- Components ship compiled to plain JS (`dist/index.js`, ESM, React external)
  instead of raw `.jsx`. Next on DollarDeploy declined to transpile the `.jsx`
  and failed with "Module parse failed: Unexpected token".

### Added

- Markdown guidelines (`guidelines/*.md`) beside the specimen cards, and the
  inputs for syncing the system to the lookwhatibuilt.today Claude Design
  project (`.design-sync/`).

## [0.2.1] — 2026-07-16

### Changed

- `ADOPTING.md` teaches the grouped-list language: the primitives in the
  import example, `core.css` required when cherry-picking token files, font
  variables declared on `<html>`, data colour never bridged to the accent, and
  a kickoff prompt that converts one screen.

## [0.2.0] — 2026-07-16

The Apple HIG grouped-list language becomes the default UX.

### Upgrading

- Apps that cherry-pick token files instead of importing `styles.css` must
  also import `core.css`, or Row separators and focus rings don't render.
- Group's corner is 12px (was 14px) and GlyphTile is 23px (was 22px).

### Added

- Group, Row, GlyphTile, Segmented, Switch and StatStrip.
- `components/core/core.css`: Row hairlines, hover, focus rings and the
  box-sizing the rows depend on.
- Tokens: `--hairline`, `--glyph-size`, `--row-pad-x`, `--row-gap`,
  `--row-inset`, `--radius-card`, the grouped-list type roles, a motion scale
  that honours `prefers-reduced-motion`, and `.material-glass`.

### Fixed

- The default accent shipped lightness 0.58 while the registry computed 0.60;
  it now matches the registry.

## [0.1.2] — 2026-07-04

### Fixed

- `components/core/index.d.ts`: TypeScript couldn't resolve the package's
  exports at all.

## [0.1.1] — 2026-07-03

### Added

- `ADOPTING.md`: per-stack wiring, dark-mode and framework bridging, accent
  registration and a kickoff prompt for coding agents.

## [0.1.0] — 2026-07-03

### Added

- The system, imported from the Claude Design project: tokens, specimen
  cards, Button, Card, Chip, Input and StatTile, and the accent registry.
- Status tokens (`--success`, `--warning`, `--danger` with `-soft` and
  `-text`) and the matching Chip tones.
- npm packaging as `@misterbeardy/design-system`.

### Fixed

- `styles.css` imports `typography.css` first, so its Google Fonts `@import`
  stays valid.

[Unreleased]: https://github.com/MisterBeardy/design-system/compare/v1.6.0...HEAD
[1.6.0]: https://github.com/MisterBeardy/design-system/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/MisterBeardy/design-system/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/MisterBeardy/design-system/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/MisterBeardy/design-system/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/MisterBeardy/design-system/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/MisterBeardy/design-system/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/MisterBeardy/design-system/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/MisterBeardy/design-system/compare/v0.8.0...v1.0.0
[0.8.0]: https://github.com/MisterBeardy/design-system/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/MisterBeardy/design-system/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/MisterBeardy/design-system/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/MisterBeardy/design-system/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/MisterBeardy/design-system/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/MisterBeardy/design-system/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/MisterBeardy/design-system/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/MisterBeardy/design-system/compare/v0.1.2...v0.2.0
[0.1.2]: https://github.com/MisterBeardy/design-system/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/MisterBeardy/design-system/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/MisterBeardy/design-system/releases/tag/v0.1.0

# MisterBeardy Design System — how to build with it

A small React kit (39 components) with a flat, calm, Apple-HIG-grouped-list
visual language. Inline styles reading CSS custom properties — **no utility
classes, no provider, no build step required.**

## Setup (do this once)

1. **Load the stylesheet.** Everything visual comes from `components/bundle.css`
   (the tokens and the component rules, joined). Without it, components render
   as unstyled boxes — the tokens they read are undefined.
2. **Tint the page.** Set the app background to `var(--bg)` (a warm off-white
   `#f6f5f3`, never pure white). The system is deliberately **flat — no
   shadows**; depth comes entirely from the `--surface`/`--bg` contrast plus 1px
   borders. (Only what floats over the page carries a shadow token: a `Sheet`, a
   `Popover`, a `Dialog`, an open `Menu` and a `Toast`. A `Tooltip` and the
   translucent `TabBar` have none.)
   A `Group` or `Card` on a white page looks like it's floating; the
   fix is the page background, not a shadow.
3. **Dark mode** is `[data-theme="dark"]` on a root element — every token has a
   dark value. **No provider or ThemeProvider exists or is needed.**
4. **High contrast is automatic.** When the reader's system asks for more
   contrast (`prefers-contrast: more`) the tokens move to a 7:1 theme by
   themselves, light and dark. Style with the tokens and it works; a
   hard-coded colour won't follow, and never add a contrast theme of your own.
5. **Set your own text in the system's faces.** Components set their own
   type; your layout glue doesn't inherit it. Put
   `font-family: var(--font-display)` on the page root, and set every number or
   data value you lay out yourself in `var(--font-mono)` with
   `font-variant-numeric: tabular-nums`. Never load another face.

## The styling idiom: tokens, not classes

Style your own layout glue with `var(--*)` tokens (in a `style` prop or your own
CSS). Components carry their own look; you compose them and space them.

| Group | Tokens |
|---|---|
| Surfaces | `--bg` `--surface` `--surface-alt` `--border` `--border-soft` `--hairline` |
| Text | `--text-ink` `--text-muted` |
| Accent slot (per-app) | `--accent` `--accent-soft` `--accent-text` `--on-accent` (text or glyph on a solid accent) |
| On-colours | `--on-success` `--on-warning` `--on-danger` `--on-info` `--on-neutral` (glyph on that solid fill) |
| Status (app-agnostic) | `--success[-soft/-text]` `--warning[-soft/-text]` `--danger[-soft/-text]` `--info[-soft/-text]` (information that isn't an outcome: a hint, a note, "new") |
| Data (categories, series) | `--data-1`…`--data-6` (in that order), `--on-data` (glyph on a data fill) |
| Ramp (counts, density) | `--ramp-1` (least) … `--ramp-7` (most) |
| Fonts | `--font-display` (Space Grotesk), `--font-mono` (JetBrains Mono) |
| Type shorthands | `--type-display` `--type-heading` `--type-subhead` `--type-body` `--type-label` `--type-section` `--type-row-label` `--type-row-sub` `--type-row-value` `--type-stat` `--type-stat-label` `--type-message-title` `--type-message` `--type-page-sub` `--type-tab` |
| Spacing | `--space-1`…`--space-6` |
| Chrome | `--header-height` (a sticky offset under `PageHeader`), `--tabbar-height` (the room a list leaves above `TabBar`) |
| Page | `--page-narrow` `--page` `--page-wide` (the three column widths `PageShell` offers), `--page-gutter` |
| Breakpoints | `--bp-tablet` `--bp-desktop` (write the number in a media query: a custom property doesn't work there) |
| Layers | `--layer-sticky` `--layer-sheet` `--layer-dialog` `--layer-popover` `--layer-toast` (an overlay's `z-index`, never a number of your own) |
| Radius | `--radius-sm` `--radius-md` `--radius-lg` `--radius-card` `--radius-pill` `--radius-xl` |
| Tracking | `--tracking-caps` `--tracking-label` `--tracking-stat` |

**The `--accent` is a slot** — each app overrides `--accent`/`--accent-soft`/
`--accent-text` with its own hue; everything else is identical across apps.
**Designing for a named app? Use its row in `guidelines/guidelines/registry.md`**: its
accent, and the order it takes the data colours in. How an app is put on the
system is in `guidelines/guidelines/adopting.md`.
Status tokens are **never** overridden, so a "PAID" chip reads the same
everywhere. Color lives on small elements (a `GlyphTile`, a `Chip`), never as a
surface wash — that keeps color meaningful. (One exception: a `Banner`, whose
tint is the message.)

## Idiom rules that keep designs on-brand

- **Grouped lists are the default UX.** Related `Row`s live inside one `Group`;
  the `Group` header is where the grouping earns its keep. Rows own their
  padding so separators inset to the label edge — don't wrap rows in a padded div.
- **`GlyphTile` carries color, holds an `Icon`** at 13px (never an emoji — the
  system bans emoji in chrome). `Icon name=…` draws the house glyphs: `check`
  `close` `plus` `more` `chevron-right` `chevron-left` `chevron-down` `alert`
  `info` `inbox` `search` `calendar` `pin` `map` `bolt` `ruler` `thermometer`
  `trophy`; 16px beside text. `tone` = semantic state; `data={1…6}` = a category
  from the data palette. Charts colour series with `var(--data-1)` …
  `var(--data-6)` in that order and counts with `var(--ramp-1)` (least) …
  `var(--ramp-7)` (most); never the accent or a status colour for data.
- **`Switch`** is on/off *now* (track goes `--success`, not accent). **`Segmented`**
  is "one of a few peers" (3–4 max). **`Chip`** is `mono` uppercase for status.
- One headline metric per screen sets `accent` on `StatTile`/`StatStrip`.
- **A panel over the page is one of three components.** `Dialog` is a centred modal
  panel for a confirmation or a short form, the only thing that dims the page.
  `Sheet` is a panel over live
  content (a map, a video): translucent, never dims what's behind, not modal.
  `Popover` is a small panel anchored to its trigger (`trigger={<Button …/>}`),
  focus trapped, Escape closes. An open `Menu` and a `Toast` take the Popover's
  shadow; a `Tooltip` has none. Everything else stays flat — no shadows.
- **Forms are grouped lists.** Each input is a `Field` row in a `Group`
  (`<Field label="Trip name"><Input … /></Field>`; also `Select`, `Textarea`);
  Field draws the control bare and wires the label, `aria-invalid` and
  `aria-describedby`. Errors go in Field's `error`. Yes/no on submit is
  `<Checkbox row … />`; takes-effect-now is `Switch`. Boxed `Input`/`Select`/
  `Textarea` only for a lone control; a search box is `SearchField`.
- **Feedback and states.** `Banner` for an outcome that stays until it's dealt
  with (errors, offline is a warning Banner); `Toast` only for "that worked",
  one at a time, never an error. Loading is a `Skeleton` in the shape of the
  content, inside its `Group`; empty is an `EmptyState` filling the panel;
  failed is an `ErrorState` where the content would be. The Banner is the one
  surface allowed a status tint.
- **App chrome is three components.** `PageHeader` is one compact height and
  never collapses on scroll (title centred, one or two icon actions, sticky by
  default). `Toolbar` sits loose on the page background under it and scrolls
  away with the list it filters — no surface, no border, built from `Segmented`,
  `Button` and `Chip`. `TabBar` is the bottom navigation, translucent like the
  `Sheet` because the list runs under it, with `--accent-text` on the current
  tab and nothing else; the scrolling area above needs
  `calc(var(--tabbar-height) + env(safe-area-inset-bottom, 0px))` at its foot.
- **A desktop page is three more.** `PageShell` is the column the page sits in
  (its width, gutter and section gap; it draws nothing), `PageHeading` is the
  page's title and actions, and `SideNav` is the places in one part of the app
  down its side (it becomes a plain list on a phone).
- **Records compared down a column are a `Table`**; a list of things you tap
  into stays a `Group` of `Row`s. `Tabs` split one page into sections; a
  `Menu` is a list of actions behind a button; a `Badge` is a count or a dot
  on a control, never a word (that is a `Chip`).

## Where the truth lives

- `components/bundle.css`: the token definitions plus the rules that need real
  selectors (Row separators and hover, the focus rings, the Switch and Checkbox
  inputs, the Sheet's and TabBar's glass, the Toolbar's sideways scroll, the
  Skeleton's pulse, and touch targets). `tokens.css` and `tokens.json` list the
  tokens on their own.
- Per component: `components/<Name>/README.md` (usage and intent, hand
  written) and `components/index.d.ts` (every `<Name>Props`, the props contract).

## One idiomatic snippet

```jsx
import { Group, Row, GlyphTile, Icon, Switch } from '@misterbeardy/design-system';

<div style={{ background: 'var(--bg)', padding: 'var(--space-5)' }}>
  <Group header="Units" footer="Applies to every trip.">
    <Row glyph={<GlyphTile tone="accent"><Icon name="ruler" size={13} /></GlyphTile>}
         label="Distance" value="Miles" chevron />
    <Row label="Show chargers"
         trailing={<Switch checked={on} onChange={setOn} label="Show chargers" />} />
  </Group>
</div>
```

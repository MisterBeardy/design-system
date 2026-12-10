<!-- Generated from guidelines/src/page.md by scripts/build-guidelines.mjs, with values from tokens/*.css. Edit that file, not this one, then run npm run build. -->
# Pages

What makes two pages look like the same app is not the components on them. It
is where the page starts, how wide it runs, how its title is set and how far
apart its blocks sit. `PageShell` and `PageHeading` fix those four, so a page
is built by choosing one width and filling it.

```jsx
<PageShell as="main" width="narrow">
  <PageHeading title="Settings" sub="Changes apply when you save" actions={<Button size="sm">Save</Button>} />
  <Group header="Profile">…</Group>
  <Group header="Notifications">…</Group>
</PageShell>
```

Plain HTML gets the same from `class="ds-page"` and `class="ds-page-heading"`;
the markup is in `PageShell.prompt.md` and `PageHeading.prompt.md`.

## Three widths

| Token | Value | `width` | For |
|---|---|---|---|
| `--page-narrow` | 640px | `"narrow"` | a form, a settings page, one record being edited |
| `--page` | 960px | `"default"` | a list, a detail page |
| `--page-wide` | 1280px | `"wide"` | a dashboard, a table, a console |

Pick by what the page is. A form wider than `--page-narrow` puts each label a
long way from its control; a dashboard narrower than `--page-wide` stacks
tiles that were meant to be compared side by side. A list sits between: wide
enough for a value at the end of each row, narrow enough that the eye gets
from the label to the value without losing the row.

Each width includes the gutter on both sides, so the content of a default
page is two gutters narrower than `--page`.

`width="full"` removes the cap, for a page that owns the window: a map, a log
viewer. It is not a fourth width for a page that felt cramped. If a page needs
its own `max-width`, it is one of the three and the content needs rethinking.

## The gutter and the gap

| Token | Value | |
|---|---|---|
| `--page-gutter` | `clamp(var(--space-4), 4vw, var(--space-6))` | around the page: 16px on a phone, 32px from an 800px window up |
| `--section-gap` | 24px | between the blocks of a page |

The gutter is fluid, not switched at a breakpoint, so there is no window
width at which the page jumps.

`--section-gap` is the one space between a page's blocks: the heading, a
`Group`, a `StatStrip`, a `Toolbar`. `PageShell` sets its children's top and
bottom margins to zero, and a `Toolbar` directly inside it drops its vertical
padding, so nothing adds to it. Space inside a block (a label
and its control, the rows of a group) is the block's business and uses the
`--space-*` scale.

## Left-aligned, not centred

Beside a sidebar the page starts where the sidebar ends. Whatever the window
has beyond the page's width stays empty at the far side.

Centred, the left edge of the page moves every time the window is resized,
and moves by a different amount on a narrow page than on a wide one, so going
from Settings to a dashboard shifts the title sideways. Left-aligned, the
title is in the same place on every page, and that is the first thing a
person's eye finds.

An app with no sidebar has nothing to align against: `align="center"` (or
`data-align="center"`) centres the page in the window.

## The title

`PageHeading` is the page's name in `--type-heading`, one muted line under it
in `--type-message`, and the page's actions at the far end, level with the
bottom of the text.

It is content, not chrome. It has no surface and no rule under it, and it
scrolls away with the page: the sidebar already says where you are. That is
the difference from `PageHeader` (see `chrome.md`), a phone's pinned bar with
a centred title. Use `PageHeader` where there is a `TabBar` and no sidebar;
use `PageHeading` on a page beside a sidebar. A responsive app can use
`PageHeading` at every width: when the title and the actions don't fit on one
line, the actions drop under the title.

Filters are not page actions. They belong to the list, so they go in a
`Toolbar` under the heading.

## Wide content

The shell doesn't scroll sideways. A table or a chart wider than the page
goes in its own wrapper with `overflow-x: auto`, so the page's title and
gutter stay put while the table moves.

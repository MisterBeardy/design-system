---
category: Spacing
---
<!-- Generated from guidelines/src/breakpoints.md by scripts/build-guidelines.mjs, with values from tokens/*.css. Edit that file, not this one, then run npm run build. -->

# Breakpoints — two widths, three sizes

A layout changes at two widths, the same two in every app. Don't pick a number of your own: the reason the same page used to reflow at 700px in one app, 720 in the next and 768 in a third is that each one did.

| Size | Width | Token |
|---|---|---|
| Phone | below 720px | |
| Tablet | 720px and up | `--bp-tablet` |
| Desktop | 1100px and up | `--bp-desktop` |

## What changes at each

| | Phone | Tablet | Desktop |
|---|---|---|---|
| `SideNav` | A list you go into and back from | A rail beside the page | The same |
| An anchored `Popover` | A sheet from the bottom edge | Beside its anchor | The same |
| Columns | One | One, or two where the content is short | Room for a second column beside the main one |
| Primary action of a form | Full width | Its own width, at the end | The same |

Start from the phone layout and add to it at each width, so the queries are all `min-width`. Most pages need only the tablet one.

## Writing the query

A custom property can't be used inside `@media` or `@container`: `@media (min-width: var(--bp-tablet))` matches nothing. So a stylesheet writes the number.

```css
/* tablet and up */
@media (min-width: 720px) { … }

/* desktop and up */
@media (min-width: 1100px) { … }

/* phone only, when a rule really has to be undone rather than added */
@media (max-width: 719.98px) { … }
```

The `.98` keeps a phone-only rule and a tablet rule from both applying at a fractional width such as a zoomed browser's 719.5px.

In script, take them from the package instead of writing the number:

```js
import { BREAKPOINTS, up, below } from "@misterbeardy/design-system/breakpoints";

window.matchMedia(up("tablet"));     // "(min-width: 720px)"
window.matchMedia(below("tablet"));  // "(max-width: 719.98px)"
BREAKPOINTS.desktop;                 // 1100
```

In Tailwind 4, point the two variants at the same widths (`ADOPTING.md`, section 5).

## When not to use one

- **A component that should respond to its own width**, a card that stacks when its column is narrow, wants a container query or a wrapping flex row, not a breakpoint. The viewport being wide says nothing about the column it was put in.
- **Sizes that can slide** (a page gutter, a heading) use `clamp()`, so there is no width at which they jump.
- **Touch** is not a width. Tap areas grow under `@media (pointer: coarse)`, which the components already do.

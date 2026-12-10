---
category: Foundations
---
<!-- Generated from guidelines/src/density.md by scripts/build-guidelines.mjs, with values from tokens/*.css. Edit that file, not this one, then run npm run build. -->

# Density

The system has two scales. The default is the compact one: rows are furniture, with 13px labels and 10px section heads, which is right at a desk. **Comfortable** is the same system for a screen that is touched, or read from further away than a laptop: a tablet on a workbench, a kiosk, a dashboard on a wall.

```html
<html data-density="comfortable">
```

Put the attribute on `<html>` for the whole app, or on one page's wrapper for that page alone. It is an attribute and a set of variables (`tokens/density.css`), with no component prop, so React, a Jinja template and a static page all get it the same way. Leave the attribute off for the default; there is no value that turns it back down inside a comfortable subtree.

Don't raise the type yourself by redefining `--type-*` in an app's stylesheet. That moves the type and leaves the controls, the tap areas and the separator insets where they were.

## What changes

Every small type role goes up by about two pixels and none stays below 11px. Display and heading type don't move: they were already sized to be read from a distance.

| Token | Default | Comfortable |
|---|---|---|
| `--type-subhead` | 600 17px/1.3 | 600 18px/1.3 |
| `--type-body` | 400 15px/1.65 | 400 16px/1.6 |
| `--type-label` | 500 11px/1.4 mono | 500 13px/1.4 mono |
| `--type-section` | 600 10px/1.4 mono | 600 12px/1.4 mono |
| `--type-row-label` | 400 13px/1.35 | 400 15px/1.35 |
| `--type-row-sub` | 400 11px/1.35 | 400 13px/1.35 |
| `--type-row-value` | 400 12px/1.35 mono | 400 14px/1.35 mono |
| `--type-stat` | 700 19px/1.15 | 700 22px/1.15 |
| `--type-stat-label` | 400 9px/1.4 mono | 400 11px/1.4 mono |
| `--type-button` | 600 14px/1.3 | 600 16px/1.25 |
| `--type-button-sm` | 600 13px/1.3 | 600 14px/1.3 |
| `--type-input` | 400 14px/1.3 | 400 16px/1.3 |
| `--type-segment` | 500 12px/1.3 | 500 14px/1.3 |
| `--type-segment-sm` | 500 11px/1.3 | 500 12px/1.3 |
| `--type-segment-sub` | 400 10px/1.3 | 400 12px/1.3 |
| `--type-chip` | 600 11px/1.3 mono | 600 12px/1.3 mono |
| `--type-chip-display` | 600 11px/1.3 | 600 12px/1.3 |
| `--type-tile-label` | 400 10px/1.3 mono | 400 12px/1.3 mono |
| `--type-tile-value` | 700 24px/1.3 | 700 28px/1.3 |
| `--type-tile-sub` | 400 11px/1.3 mono | 400 13px/1.3 mono |
| `--type-page-sub` | 400 11px/1.35 | 400 13px/1.35 |
| `--type-tab` | 500 10px/1.2 | 500 12px/1.2 |
| `--type-message-title` | 600 14px/1.35 | 600 16px/1.35 |
| `--type-message` | 400 13px/1.45 | 400 15px/1.45 |

A text field at 400 16px/1.3 is also at the size below which iOS zooms the page when the field takes focus. At the default density the text controls are raised to 16px on a touch screen for the same reason (`guidelines/forms.md`, "On a phone").

The grouped list and the chrome grow with the type:

| Token | Default | Comfortable |
|---|---|---|
| `--glyph-size` | 23px | 28px |
| `--row-pad-x` | 12px | 16px |
| `--row-gap` | 10px | 12px |
| `--row-inset` (derived) | 45px | 56px |
| `--header-height` | 52px | 60px |
| `--tabbar-height` | 56px | 64px |

## Controls come out at 44px

At the default density a control is drawn small and, on a touch pointer only, given an invisible 44px tap area. At comfortable the control itself is 44px, or keeps its tap area whatever the pointer says, because a kiosk panel often reports a mouse.

These variables exist only at this density. Each component reads its own with the default as the fallback (`var(--button-pad, 10px 19px)`), so an app that doesn't load `tokens/density.css` draws what it always did. They are the system's to set: an app that wants a different size wants a different component. Don't define variables with these names in an app's own CSS; the components would pick them up at either density.

| Variable | Default (the fallback) | Comfortable | Draws |
|---|---|---|---|
| `--row-pad-y` | 10px | 12px | a one-line `Row` at 44px without a glyph, 52px with one; interactive rows, `Field`s and checkbox rows have a 44px floor |
| `--button-pad` | 10px 19px | 11px 20px | `Button` at 44px |
| `--button-pad-sm` | 7px 13px | 8px 14px | `Button size="sm"` at 36px, with a 44px tap area |
| `--control-pad` | 12px 14px | 11px 14px | `Input` and `Select` at 45px; `Textarea` by its rows |
| `--segment-pad` | 6px 12px | 10px 14px | `Segmented` at 44px |
| `--segment-pad-sm` | 4px 8px | 6px 10px | `Segmented size="sm"` at 34px, with a 44px tap area |
| `--chip-pad` | 5px 12px | 6px 14px | `Chip` |
| `--switch-width`, `--switch-height` | 37px, 22px | 46px, 28px | `Switch`, with a 44px tap area |
| `--checkbox-size` | 20px | 24px | `Checkbox` |

`SideNav`'s rail items are 44px tall, `Swatches` are 32px, and the glyphs the components draw at a fixed size grow with what holds them: the one in a `GlyphTile` at the token size, a `TabBar` tab's, a `Checkbox`'s tick. A `GlyphTile` given its own `size` is the app's, and keeps its glyph.

## Where it stops

- **Your own CSS follows only where it uses the tokens.** A page that sets `font-size: 12px` stays at 12px. `font: var(--type-row-sub)` and `padding: var(--row-pad-x)` follow.
- **On `<html>`, it out-ranks an app's own `:root` values** for the tokens above (`:root[data-density]` is the more specific selector). An app that sets `--header-height` itself sets it again for this density.
- **A `Popover` opened `beside` its trigger** is drawn in `document.body`; it copies the attribute from where its trigger sits, so it matches. Anything else an app portals out of a comfortable subtree needs the attribute too.
- **The deprecated `--text-*` aliases** follow only when the attribute is on `<html>`.
- **A Tailwind `@theme` that reads `--type-*`** follows only when it is `@theme inline`.

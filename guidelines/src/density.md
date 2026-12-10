---
category: Foundations
---

# Density

The system has two scales. The default is the compact one: rows are furniture, with {{size:--type-row-label}}px labels and {{size:--type-section}}px section heads, which is right at a desk. **Comfortable** is the same system for a screen that is touched, or read from further away than a laptop: a tablet on a workbench, a kiosk, a dashboard on a wall.

```html
<html data-density="comfortable">
```

Put the attribute on `<html>` for the whole app, or on one page's wrapper for that page alone. It is an attribute and a set of variables (`tokens/density.css`), with no component prop, so React, a Jinja template and a static page all get it the same way. Leave the attribute off for the default; there is no value that turns it back down inside a comfortable subtree.

Don't raise the type yourself by redefining `--type-*` in an app's stylesheet. That moves the type and leaves the controls, the tap areas and the separator insets where they were.

## What changes

Every small type role goes up by about two pixels and none stays below 11px. Display and heading type don't move: they were already sized to be read from a distance.

| Token | Default | Comfortable |
|---|---|---|
| `--type-subhead` | {{spec:--type-subhead}} | {{comfortable-spec:--type-subhead}} |
| `--type-body` | {{spec:--type-body}} | {{comfortable-spec:--type-body}} |
| `--type-label` | {{spec:--type-label}} | {{comfortable-spec:--type-label}} |
| `--type-section` | {{spec:--type-section}} | {{comfortable-spec:--type-section}} |
| `--type-row-label` | {{spec:--type-row-label}} | {{comfortable-spec:--type-row-label}} |
| `--type-row-sub` | {{spec:--type-row-sub}} | {{comfortable-spec:--type-row-sub}} |
| `--type-row-value` | {{spec:--type-row-value}} | {{comfortable-spec:--type-row-value}} |
| `--type-stat` | {{spec:--type-stat}} | {{comfortable-spec:--type-stat}} |
| `--type-stat-label` | {{spec:--type-stat-label}} | {{comfortable-spec:--type-stat-label}} |
| `--type-button` | {{spec:--type-button}} | {{comfortable-spec:--type-button}} |
| `--type-button-sm` | {{spec:--type-button-sm}} | {{comfortable-spec:--type-button-sm}} |
| `--type-input` | {{spec:--type-input}} | {{comfortable-spec:--type-input}} |
| `--type-segment` | {{spec:--type-segment}} | {{comfortable-spec:--type-segment}} |
| `--type-segment-sm` | {{spec:--type-segment-sm}} | {{comfortable-spec:--type-segment-sm}} |
| `--type-segment-sub` | {{spec:--type-segment-sub}} | {{comfortable-spec:--type-segment-sub}} |
| `--type-chip` | {{spec:--type-chip}} | {{comfortable-spec:--type-chip}} |
| `--type-chip-display` | {{spec:--type-chip-display}} | {{comfortable-spec:--type-chip-display}} |
| `--type-tile-label` | {{spec:--type-tile-label}} | {{comfortable-spec:--type-tile-label}} |
| `--type-tile-value` | {{spec:--type-tile-value}} | {{comfortable-spec:--type-tile-value}} |
| `--type-tile-sub` | {{spec:--type-tile-sub}} | {{comfortable-spec:--type-tile-sub}} |
| `--type-page-sub` | {{spec:--type-page-sub}} | {{comfortable-spec:--type-page-sub}} |
| `--type-tab` | {{spec:--type-tab}} | {{comfortable-spec:--type-tab}} |
| `--type-message-title` | {{spec:--type-message-title}} | {{comfortable-spec:--type-message-title}} |
| `--type-message` | {{spec:--type-message}} | {{comfortable-spec:--type-message}} |

A text field at {{comfortable-spec:--type-input}} is also at the size below which iOS zooms the page when the field takes focus. At the default density the text controls are raised to 16px on a touch screen for the same reason (`guidelines/forms.md`, "On a phone").

The grouped list and the chrome grow with the type:

| Token | Default | Comfortable |
|---|---|---|
| `--glyph-size` | {{--glyph-size}} | {{comfortable:--glyph-size}} |
| `--row-pad-x` | {{px:--row-pad-x}}px | {{comfortable-px:--row-pad-x}}px |
| `--row-gap` | {{--row-gap}} | {{comfortable:--row-gap}} |
| `--row-inset` (derived) | {{px:--row-inset}}px | {{comfortable-px:--row-inset}}px |
| `--header-height` | {{--header-height}} | {{comfortable:--header-height}} |
| `--tabbar-height` | {{--tabbar-height}} | {{comfortable:--tabbar-height}} |

## Controls come out at 44px

At the default density a control is drawn small and, on a touch pointer only, given an invisible 44px tap area. At comfortable the control itself is 44px, or keeps its tap area whatever the pointer says, because a kiosk panel often reports a mouse.

These variables exist only at this density. Each component reads its own with the default as the fallback (`var(--button-pad, 10px 19px)`), so an app that doesn't load `tokens/density.css` draws what it always did. They are the system's to set: an app that wants a different size wants a different component. Don't define variables with these names in an app's own CSS; the components would pick them up at either density.

| Variable | Default (the fallback) | Comfortable | Draws |
|---|---|---|---|
| `--row-pad-y` | 10px | {{comfortable:--row-pad-y}} | a one-line `Row` at 44px without a glyph, 52px with one; interactive rows, `Field`s and checkbox rows have a 44px floor |
| `--button-pad` | 10px 19px | {{comfortable:--button-pad}} | `Button` at 44px |
| `--button-pad-sm` | 7px 13px | {{comfortable:--button-pad-sm}} | `Button size="sm"` at 36px, with a 44px tap area |
| `--control-pad` | 12px 14px | {{comfortable:--control-pad}} | `Input` and `Select` at 45px; `Textarea` by its rows |
| `--segment-pad` | 6px 12px | {{comfortable:--segment-pad}} | `Segmented` at 44px |
| `--segment-pad-sm` | 4px 8px | {{comfortable:--segment-pad-sm}} | `Segmented size="sm"` at 34px, with a 44px tap area |
| `--chip-pad` | 5px 12px | {{comfortable:--chip-pad}} | `Chip` |
| `--switch-width`, `--switch-height` | 37px, 22px | {{comfortable:--switch-width}}, {{comfortable:--switch-height}} | `Switch`, with a 44px tap area |
| `--checkbox-size` | 20px | {{comfortable:--checkbox-size}} | `Checkbox` |

`SideNav`'s rail items are 44px tall, `Swatches` are 32px, and the glyphs the components draw at a fixed size grow with what holds them: the one in a `GlyphTile` at the token size, a `TabBar` tab's, a `Checkbox`'s tick. A `GlyphTile` given its own `size` is the app's, and keeps its glyph.

## Where it stops

- **Your own CSS follows only where it uses the tokens.** A page that sets `font-size: 12px` stays at 12px. `font: var(--type-row-sub)` and `padding: var(--row-pad-x)` follow.
- **On `<html>`, it out-ranks an app's own `:root` values** for the tokens above (`:root[data-density]` is the more specific selector). An app that sets `--header-height` itself sets it again for this density.
- **A `Popover` opened `beside` its trigger** is drawn in `document.body`; it copies the attribute from where its trigger sits, so it matches. Anything else an app portals out of a comfortable subtree needs the attribute too.
- **The deprecated `--text-*` aliases** follow only when the attribute is on `<html>`.
- **A Tailwind `@theme` that reads `--type-*`** follows only when it is `@theme inline`.

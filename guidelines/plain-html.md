---
category: Components
---
<!-- Generated from guidelines/src/plain-html.md by scripts/build-guidelines.mjs, with values from tokens/*.css. Edit that file, not this one, then run npm run build. -->

# Plain HTML — the same controls without React

`Button`, `Input`, `Select`, `Textarea`, `Card` and `Chip` are drawn entirely by `core.css`. The React components render a class and a few attributes and nothing else, so a page that links `styles.css` and writes the same markup gets the same control, pixel for pixel: a Jinja template, a static page, a server-rendered view.

```html
<link rel="stylesheet" href="…/styles.css">
```

## Button

```html
<button class="ds-button" data-variant="primary">Save</button>
<button class="ds-button" data-variant="secondary">Cancel</button>
<button class="ds-button" data-variant="soft">Share</button>
<button class="ds-button" data-variant="ghost">Skip</button>
<button class="ds-button" data-variant="danger">Delete trip</button>

<button class="ds-button" data-variant="primary" data-size="sm">Save</button>
<button class="ds-button" data-variant="primary" disabled>Save</button>
```

`data-variant` is required: it is what turns the look on. `data-size` is `sm` or left off.

An icon beside the label is an `<svg class="ds-icon">` typed before or after it, with a space between: the class puts it in the line of text, centred on the label. A button holding only an icon takes `data-icon-only` as well, so the glyph stays a block, and an `aria-label` to name it.

```html
<button class="ds-button" data-variant="primary">
  <svg class="ds-icon" viewBox="0 0 20 20" width="16" height="16" fill="none"
       stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
       aria-hidden="true"><path d="M10 4.5v11M4.5 10h11"/></svg>
  Add trip
</button>
```

A link that should look like a button takes the same class and attributes on an `<a>`. A link can't be `disabled`; write `aria-disabled="true"`, which dims it and stops clicks, and leave out its `href`.

```html
<a class="ds-button" data-variant="secondary" href="/trips">All trips</a>
```

## Input and Textarea

```html
<input class="ds-input" placeholder="Trip name">
<input class="ds-input" value="Twelve" aria-invalid="true">
<input class="ds-input" value="Locked" disabled>

<textarea class="ds-input ds-textarea" rows="3"></textarea>
```

`aria-invalid="true"` draws the danger border, and tells a screen reader, in one attribute. Put the reason in text under the field.

## Select

The native control, with the house chevron laid over its end. The wrapper is what positions the chevron.

```html
<span class="ds-select-wrap">
  <select class="ds-input ds-select">
    <option value="mi">Miles</option>
    <option value="km" selected>Kilometres</option>
  </select>
  <svg class="ds-select-chevron" viewBox="0 0 20 20" width="16" height="16" fill="none"
       stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
       aria-hidden="true"><path d="M4.5 7.5 10 13l5.5-5.5"/></svg>
</span>
```

While a placeholder option is showing, add `data-empty="true"` to the `<select>` so it reads as a placeholder, in the muted colour.

## Card and Chip

```html
<div class="ds-card">…</div>

<span class="ds-chip" data-tone="neutral">Draft</span>
<span class="ds-chip" data-tone="success">Paid</span>
<span class="ds-chip" data-tone="danger">Overdue</span>
<span class="ds-chip" data-tone="accent" data-mono="false">New</span>
```

Tones: `neutral`, `accent`, `ink`, `success`, `warning`, `danger`, `info`. `data-mono="false"` sets the chip in the display face instead of mono.

## Inside a Field row

A control inside a `Field` row in a `Group` is drawn bare, because the Group is the box: add `data-bare="true"` to the control (and to the `ds-select-wrap`), and use the chevron-right path `M7.5 4.5 13 10l-5.5 5.5` at 14px. The row itself is `ds-row ds-field`; copy its markup from the React `Field` for now.

## Changing how one looks

These rules carry the weight of an id, on purpose: an app's own `button { … }`, `input { … }` or a utility class doesn't restyle a system control by accident. To change one control, use its `style` attribute. To change them all, change the token (`--accent`, `--radius-md`, `--type-button`). A property the system doesn't set, such as `margin` or `width` on a button, is yours to set from any stylesheet, a utility class included (`ml-auto`, `mt-4`, `w-full`). A real `<button>` also has its `height`, `min-width` and `min-height` put back to `auto`, so a class for one of those does nothing: use `style`, or size the element around it.

Three things get past that weight, so avoid them:

- A rule with an id in its selector (`#app button:hover { … }`) out-ranks the system's.
- Importing `core.css` into a cascade layer (`@import "…" layer(x)`) puts it under every unlayered rule the app has. Import it unlayered.
- Inside a shadow root the stylesheet doesn't apply unless it is loaded there too.

## What isn't here yet

`Row`, `Group`, `Segmented`, `Switch` and the rest still set part of their look inline in the React components. Their classes carry behaviour (separators, hover, focus rings) but not the whole look.

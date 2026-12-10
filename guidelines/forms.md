---
category: Components
---
<!-- Generated from guidelines/src/forms.md by scripts/build-guidelines.mjs, with values from tokens/*.css. Edit that file, not this one, then run npm run build. -->

# Forms — grouped lists that take input

A form is a grouped list whose rows take input. Related fields share a `Group` with a header naming them, exactly like a settings screen; the page stays tinted and the Group is the only box.

| Piece | Use |
|---|---|
| `Field` + `Input` | A line of text: a name, a number, an address |
| `Field` + `Select` | One of five or more options, or a list that changes. The platform's own picker opens |
| `Field` + `Textarea` | Prose. Its label goes above it and it takes the full width |
| `Checkbox row` | Yes or no, applied on submit |
| `SearchField` | Narrowing what's on screen as you type: a list, a table, a page of settings. A tool over the content, not one of a form's questions |
| `Segmented` | One of two to four peers, always visible |
| `Swatches` | One colour from a few: a theme, a livery. Name the chosen one in text beside it |
| `Switch` | On or off, taking effect now: a settings screen with no Save button |
| `Slider` | A number where the rough amount matters more than the exact figure: volume, opacity, zoom. Its value is always shown beside it. A number someone will type is an `Input` |

## Layout

- Label on the left in `type-row-label`, value on the right, drawn bare: no border or fill of its own. A Field row is 44px tall on a touch screen, and the whole row draws the focus ring.
- One line of help under a row when the label isn't enough. A sentence about the whole group goes in the Group footer.
- One primary action after the last Group: a full-width `Button` on a phone. Cancel, when there is one, is a secondary Button or the navigation's back.
- On their own (a single field on a card), `Input`, `Select` and `Textarea` are boxed: Input's surface, 1px border and `radius-md`. A search box is a `SearchField`, which is the same box with a magnifier, a clear button and a count.

## Errors

- Check when the person leaves a field or submits, not on every keystroke.
- `Field error="…"` replaces the help line. The label, value and message turn `danger-text` and an alert glyph follows the value: never colour alone. `aria-invalid` and `aria-describedby` are set for you.
- Say what's wrong and how to fix it, in the person's words: "Numbers only: take out the km." Never "Invalid input".
- A submit that fails for a reason outside any one field (offline, a server error) is a danger `Banner` above the form.

## On a phone

On a touch screen every text control (`Input`, `Select`, `Textarea`, `SearchField`, boxed or bare in a `Field`) is set at 16px, whatever its size with a mouse. Below 16px, Safari on an iPhone zooms the page in when a field takes focus and leaves it zoomed. Don't stop the zoom with `maximum-scale=1` or `user-scalable=no` in the viewport tag: that also stops people pinching to zoom. A field of your own that isn't one of these needs the same 16px.

A field is a few pixels taller on a touch screen for it, so don't give a row or a toolbar that holds one a fixed height.

## Accessibility

- Every control has a visible label. A placeholder is an example, never the label.
- Keep the native controls: `Checkbox` and `Switch` are real checkboxes, `Slider` is a real range input, `Select` is a real `<select>`, so keyboards, screen readers and autofill work unchanged.
- Colour: `danger-text` on the surface is at least 4.5:1, and an unticked checkbox outline and an invalid border at least 3:1, in both themes (`npm run check` holds all three).

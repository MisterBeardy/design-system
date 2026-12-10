Button — the call-to-action control used for every clickable action across apps.

```jsx
<Button variant="primary">Send to customer</Button>
<Button variant="secondary">Cancel</Button>
```

Variants: `primary` (solid accent with an `--on-accent` label: white in light,
dark in dark, 4.5:1 or better for every app; use it for the one main action per view), `secondary`
(bordered, neutral — the default for anything not the headline action), `soft`
(accent-tinted background, for a secondary action that still wants some accent
presence), `ghost` (no fill/border, for the lowest-emphasis action, e.g. "remove"),
`danger` (solid `--danger` with an `--on-danger` label, 4.5:1 or better in both themes).
Sizes: `md` (default) and `sm` (inline/table-row actions). Every variant is the
same height, so a primary and a secondary sit level side by side.

An `Icon` beside the label needs no wrapper: it sits in the line of text,
centred on the label, and the button stays the height of one without an icon.
The gap is the space you type between them, so type one. A 16px icon goes
beside text; a 20px one goes alone, with an `aria-label` on the button.
Put the `Icon` itself in the button: one wrapped in your own component isn't
recognised as alone, so add `data-icon-only=""` to that button.

```jsx
<Button><Icon name="plus" /> Add trip</Button>
<Button variant="secondary">Next <Icon name="chevron-right" /></Button>
<Button variant="ghost" aria-label="Close"><Icon name="close" size={20} /></Button>
```

`danger` is for the **final step** of something that can't be undone: the
"Delete trip" button in the confirmation, not the "Delete" that opens it. The
control that starts a destructive action stays `secondary` or `ghost`, so a
list of rows doesn't become a column of red. It takes the place of the primary
in its view, never sits beside one, and its label names what will happen
("Delete trip", "Remove 3 photos"), not "OK" or "Yes".

```jsx
<Button variant="secondary" onClick={close}>Keep it</Button>
<Button variant="danger" onClick={remove}>Delete trip</Button>
```

Built-in states, nothing to add per app: keyboard focus draws the system's 2px
`--accent` ring, offset 2px outside the button (`--text-ink` on `danger`, so
the ring still shows in an app whose accent is red); `disabled` drops to 50% opacity
with no pointer, the same as `Row` and `Switch`. On a touch screen it takes taps
across at least 44×44px, drawn at the same size, and a small button's (33px) area
reaches about 5.5px past its edge: stack two of them 11px apart.

Under `data-density="comfortable"` (see `guidelines/density.md`) it is drawn larger, with its 44px tap area for any pointer, not only a touch one.

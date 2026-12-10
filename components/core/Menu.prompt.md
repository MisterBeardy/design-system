Menu — a list of actions behind a button.

```jsx
<Menu
  label="Invoice actions"
  align="end"
  trigger={<Button variant="ghost" size="sm" aria-label="More"><Icon name="more" /></Button>}
  onSelect={(id) => run(id)}
  items={[
    { id: "edit", label: "Edit" },
    { id: "duplicate", label: "Duplicate", hint: "⌘D" },
    { id: "export", label: "Export as PDF", disabled: !paid },
    { separator: true },
    { id: "delete", label: "Delete", danger: true },
  ]}
/>
```

It is for **doing things** to what the trigger sits on: a row's "more" button,
an "Add" button with three kinds of thing to add. Picking one value from a
list is a `Select`. A panel with controls in it (a filter, a short form) is a
`Popover`. Two to four views to switch between is a `Segmented` or `Tabs`.

**Keep it short and in words.** Up to about seven items, each a verb ("Edit",
"Move to…"). The action most people want goes first. Group with a separator
rather than a heading. An icon is optional; give one to every item or to none,
so the labels line up.

**One destructive item, last, under a separator**, marked `danger`. It still
needs its own confirmation step when it can't be undone: a menu is easy to
mis-click.

**A disabled item stays in the list** and is still read out, so people learn
the action exists. Hide it instead only when it will never apply here.

The menu opens and closes itself; pass `open` and `onOpenChange` only when
something else needs to know. `onSelect(id)` runs after it has closed and
focus is back on the trigger, so a dialog opened from an item returns focus
to the right place afterwards. An item with `href` is a link.

It opens under the trigger and flips above when there is no room. `align="end"`
lines it up with the trigger's end edge, for a trigger at the end of a row.
It is drawn on the body, so a scrolling table or a card can't clip it.

Keys: Enter, Space or Arrow Down on the trigger opens it (Arrow Up opens on
the last item). Arrow keys move and wrap, Home and End jump, typing letters
jumps to the item that starts with them, Enter or Space chooses, Escape
closes, Tab closes and moves on. On a touch screen each item is 44px tall.

**Name it.** A trigger that is only an icon needs its own `aria-label`
("More"), and the menu a `label` saying what the actions are for ("Invoice
actions").

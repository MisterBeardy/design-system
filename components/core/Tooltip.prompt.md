Tooltip — a short label on hover and on keyboard focus.

```jsx
<Tooltip content="Duplicate">
  <Button variant="ghost" size="sm" aria-label="Duplicate"><Icon name="plus" /></Button>
</Tooltip>

<Tooltip content="Syncs every 15 minutes while the app is open">
  <Button variant="secondary" size="sm">Sync now</Button>
</Tooltip>
```

It names an icon-only button for people who can see it, or adds a few words
to a control: a shortcut, what will happen, the full text of something cut
short. A few words, plain text, no links or buttons inside.

**It is never the only place a fact lives.** A touch screen has no hover, so a
phone never shows it. Anything people need (a rule, a limit, why something is
off) goes on the page: a `Field`'s help text, a `Row`'s `sub`, or `help` on a
`Row` for a longer explanation behind an ⓘ. An ⓘ that opens an explanation on
a tap is a `Popover`, not a Tooltip.

**It goes on a control**, something that takes keyboard focus: a `Button`, a
link, an input. On plain text or an icon nobody can tab to, a keyboard never
finds it.

**An icon-only button still needs its `aria-label`.** The tooltip is the
visible copy of that name. When the two say the same thing the tooltip is for
the eye only; when it says more, it is read out after the name as a
description, and a screen reader finds that description without hovering.

It shows after half a second of hover (`delay`), at once on keyboard focus,
and at once when moving from one tooltip to the next. It hides when the mouse
leaves, on blur, on Escape and when the control is pressed. Escape closes the
tooltip only, not the `Popover` or `Sheet` it is in. The mouse can move onto
it without it going away. One shows at a time.

It sits above the control and flips below when there is no room
(`placement="bottom"` prefers below). It follows the control while the page
scrolls and goes once the control is out of the window. It is drawn on the
body, so a scrolling table or a card can't clip it, and it adds no box round
the control, so the control keeps its place in a row or a grid. It is ink
and the page colour reversed, with no shadow.

Give it one element as its child, not text or a fragment.

Don't put one on a disabled button: a disabled button takes no focus and
fires no hover in some browsers. Say why it is disabled in text beside it.

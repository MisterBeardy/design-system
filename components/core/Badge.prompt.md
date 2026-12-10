Badge — a count or a dot on something else.

```jsx
<Badge count={unread}>
  <Button variant="ghost" size="sm" aria-label={`Inbox, ${unread} unread`}><Icon name="inbox" /></Button>
</Badge>

<Row label="Overdue invoices" trailing={<Badge count={3} tone="danger" label="3 overdue" />} chevron />

<Badge dot><Button variant="ghost" size="sm" aria-label="Calendar, new activity"><Icon name="calendar" /></Button></Badge>
```

It marks **how many**, or just **that there is something**, on a control that
leads there: an inbox button, a tab, a navigation row. It is a number or a
dot, never a word. A word in the content ("PAID", "OVERDUE") is a `Chip`.

Wrap something and the badge rides on its top corner, with a thin ring of the
page colour so it reads as sitting on the control. On a surface that isn't the
page, set `--badge-ring` to that surface (`style={{ "--badge-ring":
"var(--surface)" }}`). With no children it is the mark alone, with no ring,
to place at the end of a `Row` or beside a label.

A `count` of 0 shows nothing: no news isn't worth a mark. `showZero` keeps it
for a tally that should always be there. Past `max` (99) it shows "99+". A
number in a string (`"3"`) is treated as that number; a negative number or
`NaN` shows nothing.
`dot` drops the number, for "something is new" when the amount doesn't matter.

Tones: `accent` for what wants attention (unread, new, to do), which is most
badges; `neutral` for a plain tally that isn't asking for anything; `danger`
for a count of things that are wrong (failed, overdue). One badge colour per
view where you can: three accent badges in a row say nothing.

**Say what the number counts.** A badge wrapped round a control sits beside
it, not inside it, so a screen reader that lands on the control doesn't hear
the badge. Put the count in the control's own name: `aria-label={`Inbox,
${unread} unread`}`. Leave `label` off there, or it is read a second time.

Used alone inside something (the end of a `Row`, inside a tab), give it a
`label` ("3 overdue"): it is read out in place of the bare number. A dot has
no text at all, so it always needs one of the two.

It isn't interactive and takes no focus. The thing it sits on is the control.

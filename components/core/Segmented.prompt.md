Segmented — pick exactly one of a few.

```jsx
<Segmented label="Range" value={range} onChange={setRange}
  options={[{ value: "30d", label: "30 days" },
            { value: "1y",  label: "Year" },
            { value: "all", label: "All time" }]} />
```

Replaces short tab rows, year pickers, date-range pickers — anything structurally "one
of a few". Why it earns its place: the pattern it replaces (a row of bordered
buttons, or two stacked option cards) spends far more width and height to say
the same thing, and reads as several decisions instead of one.

**Three or four options, maximum.** It stays legible down to about four; past
that use `Tabs` for the sections of a page, or a `Row` with a chevron into a
real picker for a choice, rather than squeezing. If the
labels are truncating, you've already passed the limit.

Rendered as a `radiogroup`, not a row of buttons, so arrow keys and screen
readers treat it as the single choice it is. `label` is the group's accessible
name and isn't optional.

Not a toggle. Two options that are on/off ("Enabled" / "Disabled") is a
`Switch`; two options that are peers ("Miles" / "Kilometres") is this.

On a touch screen each option takes taps across 44px of height, reaching
beyond the track while drawn at the same size. Leave room above and below
before the next control.

Under `data-density="comfortable"` (see `guidelines/density.md`) it is drawn larger, with its 44px tap area for any pointer, not only a touch one.

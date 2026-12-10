Progress — how far along a job is.

```jsx
<Progress label="Uploading 14 photos" value={uploaded} max={14} valueText={`${uploaded} of 14`} />

<Progress label="Matching trips to roads" />   {/* no value: indeterminate */}
```

For work the person started and is waiting on: an upload, an import, an
export, a sync. Also for a level against a limit (storage used, a quota).
Put it beside or under the thing being worked on, with a `label` that says
what is happening.

It is not for content that is arriving: that is a `Skeleton`, in the shape of
what will appear. And it is not a spinner: there are none in this system.

With a `value` the bar fills to `value / max` and moves to a new value
smoothly. **Without one it is indeterminate**: a band travels the track, for
work whose length isn't known. Switch to a value as soon as there is one;
never fake a percentage. Under reduced motion the band holds still as a faint
full-width fill.

The value is shown opposite the label as a whole percentage. Give `valueText`
when a count means more than a percentage ("3 of 12 files", "1.2 GB of
5 GB"); it is shown and read out in its place. `showValue={false}` hides it.

`tone` is `accent` by default. Use a status tone only when the bar itself
reports an outcome: `warning` for a quota nearly full, `danger` for one that
is over or a job that failed where it stopped, `success` for one that
finished and stays on screen. The tone is never the only signal: say it in
the label too.

It is `role="progressbar"` with the label as its name and the value, or
`valueText`, as what a screen reader reads. Without a visible `label`, pass
`aria-label`. When the job finishes, say so where the result appears (a
`Toast`, the new row); the bar itself doesn't announce completion.

`size="sm"` is a 4px bar for inside a `Row`; the default is 6px.

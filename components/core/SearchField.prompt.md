SearchField — a box for narrowing what's on screen.

```jsx
<SearchField label="Search trips" value={q} onChange={setQ}
             count={q ? `${shown.length} of ${trips.length}` : undefined} />
```

For filtering a list, a table or a page of settings as you type, and for a
search that goes somewhere on Enter. It is an `Input` with three things a
search always needs: a magnifier at the start, a clear button that appears
once there is text, and an optional count of what's left.

`label` says what is being searched ("Search trips", "Find a setting"). It
is the field's name for screen readers and its placeholder unless you give a
different `placeholder`. It isn't optional: a magnifier alone names nothing.

`count` sits at the end in the mono face and is read out when it changes,
so someone who can't see the list shrink still hears "3 of 230". Give it
words or a pair of numbers, not a bare number, which is read out as just
"14". Show it
while there is a query; say "No matches" rather than 0 when nothing is left,
and put an `EmptyState` where the results would be.

The clear button empties the field, calls `onChange("")` (and `onClear`),
and puts focus back in the field.

Hold the text yourself with `value` and `onChange`, or leave `value` out and
give it a `name` inside a plain `<form>`: the clear button works either way.
Other input attributes (`id`, `name`, `autoFocus`, `onKeyDown`,
`enterKeyHint`) pass through to the `<input>`; `className` and `style` go on
the box around it.

`size="sm"` fits a `Toolbar`; the default matches `Input`. On a touch screen both are set at 16px, so an iPhone doesn't zoom the page when the field takes focus, and the small one is about 4px taller there.

Filter as the person types when the list is already loaded. When each
search costs a request, wait for a pause or for Enter, and show a `Skeleton`
where the results will be.

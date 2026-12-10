Slider — a number picked by dragging.

```jsx
<Slider label="Opacity" value={opacity} onChange={setOpacity} format={(n) => `${n}%`} />

<Slider label="Zoom" min={0.5} max={4} step={0.1} value={zoom} onChange={setZoom}
        onChangeEnd={save} format={(n) => `${n.toFixed(1)}×`} />

<Field label="Volume"><Slider value={volume} onChange={setVolume} /></Field>
```

Use it where **the rough amount matters more than the exact figure**, and
where seeing the effect while dragging is the point: volume, opacity, zoom,
a blur radius. A number someone knows and will type (a price, an odometer, a
year) is an `Input`. One of a few named settings (Low, Medium, High) is a
`Segmented`.

**Show the number.** The read-out sits beside the label and updates as the
thumb moves. Give it its unit with `format` (`"40%"`, `"1.5×"`); the same text
is what a screen reader hears. Turn it off (`showValue={false}`) only when
the number means nothing to the person, like a brightness with no scale.

**Name it.** `label` puts the name above the track. Inside a `Field` leave it
out: the Field's label is tied to the slider, and the number goes after the
track. Anywhere else with no visible label, pass `aria-label`.

`onChange` runs all the way along a drag, for a live preview. `onChangeEnd`
runs once when the drag ends (and on each key press), for anything too heavy
to repeat on every step: a save, a re-render of something big.

Keep the range honest: `min` and `max` are the real limits, and `step` is the
smallest change worth making. Aim for a hundred steps or fewer, so the arrow
keys get somewhere.

It is a real range input: the arrow keys move one `step`, Page Up and Page
Down a bigger one, Home and End go to the ends, and it works in a `<form>`,
reset included. `className` and `style` go on the wrapper; everything else
goes on the input.
The filled part of the track is the accent colour. On a touch screen its tap
area is 44px tall.

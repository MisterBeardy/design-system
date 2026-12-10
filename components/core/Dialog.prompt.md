Dialog — a question or a short task that has to be dealt with first.

```jsx
const [open, setOpen] = useState(false);

<Dialog open={open} onClose={() => setOpen(false)} title="Delete this trip?"
        actions={<>
          <Button variant="secondary" onClick={() => setOpen(false)}>Keep it</Button>
          <Button onClick={remove}>Delete trip</Button>
        </>}>
  Blue Ridge Parkway, 82 miles, and its 14 photos will be removed. This can't be undone.
</Dialog>
```

Use it for a confirmation or a short form: something small enough to finish
in one go, that the page shouldn't carry on without. It sits in the middle of
the page and **dims everything behind it**, the only thing in the system that
does. That is the difference from a `Sheet`: under a sheet the page stays live
and usable; under a dialog it is out of reach.

Reach for something else when:

- the content behind still matters (a map, a canvas): `Sheet`;
- it belongs to one control (a filter, a menu): `Popover`;
- it is long, or has steps: a screen of its own;
- it only reports an outcome: `Toast`, or a `Banner` if it must stay.

`title` is the question or the name of the task, and the dialog's accessible
name. Write a confirmation as the question itself ("Delete this trip?"), and
name the buttons for what they do ("Delete trip", "Keep it"), not "OK" and
"Cancel". `actions` is the row along the bottom, the way out first and the
action last; on a phone the buttons share the width.

`width` is `"sm"` (400px) for a confirmation, `"md"` (560px) for a form, or a
length of your own. The dialog never exceeds the viewport, and the body
scrolls if the content is taller than the screen, with the title and actions
staying put.

Opening moves focus to the first control in the body, or the first action when
the body has none (put `autoFocus` on a control to choose another). **Focus
stays inside while it's open**, and `body` doesn't scroll (an app that scrolls
a container of its own locks that itself). Escape, a
press on the dimmed page, and the close button all call `onClose`; closing
puts focus back where it was.

`dismissible={false}` is for a question that must be answered: no close
button, and Escape and a press outside do nothing. Give it `actions`, since
they are then the only way out. Use it rarely.

A `Popover` opened from inside a dialog sits above it, and its Escape, or a
press outside it, closes only the popover. Give that popover an `anchor`:
without one it is laid out inside the dialog's scrolling body and gets clipped.

PageHeading — the title of a desktop page.

```jsx
<PageHeading
  title="Jobs"
  sub="12 open, 3 waiting on parts"
  actions={
    <>
      <Button variant="secondary" size="sm">Export</Button>
      <Button size="sm">New job</Button>
    </>
  }
/>
```

The name of the page at the left in `--type-heading`, one quiet line under it
(`--type-message`, muted), and the page's actions at the right, level with the
bottom of the text. It's the first child of a `PageShell`.

It is content, not chrome: no surface, no rule under it, and it scrolls away
with the page. That's the difference from `PageHeader`, which is a phone's
pinned bar with a centred title. A desktop page has a sidebar to say where you
are, so the title doesn't need to stay on screen, and at the left it lines up
with everything under it.

`title` is the page's `<h1>` (`headingLevel` changes the element, not the
size). Keep it to the name of the thing: "Jobs", "Invoice 1042", "Settings".
`sub` is context for the title: a count, a state, one sentence on what the
page is for. Leave it out when there is nothing true to say.

`actions` are the actions of the whole page, the primary one last so it sits
at the corner. Two or three; more go in a `Popover`. When the title and the
actions don't fit on one line, the actions drop under the title; one or two
small buttons still fit beside a short title on a phone.

Filters for a list are not page actions: they go in a `Toolbar` under the
heading.

Plain HTML:

Use a `<div>`, not a `<header>`: outside `<main>`, a `<header>` is announced
as the page's banner, which the app's top bar already is.

```html
<div class="ds-page-heading">
  <div class="ds-page-heading-text">
    <h1 class="ds-page-heading-title">Jobs</h1>
    <p class="ds-page-heading-sub">12 open, 3 waiting on parts</p>
  </div>
  <div class="ds-page-heading-actions">…</div>
</div>
```

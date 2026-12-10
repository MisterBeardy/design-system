PageShell — the column a desktop page sits in.

```jsx
<PageShell as="main">
  <PageHeading title="Jobs" sub="12 open, 3 waiting on parts" actions={<Button size="sm">New job</Button>} />
  <StatStrip stats={stats} />
  <Group header="In progress">…</Group>
  <Group header="Waiting on parts">…</Group>
</PageShell>
```

It does three things and draws nothing: it caps the page at one of three
widths, puts the gutter (`--page-gutter`) around it, and puts one gap
(`--section-gap`) between its children. Every page of the app that uses it
starts at the same left edge, the same distance from the top, with the same
space between blocks.

`width` is chosen by what the page is, not by what looks right today:

| `width` | Token | For |
|---|---|---|
| `"narrow"` | `--page-narrow` | a form, a settings page, one record being edited |
| `"default"` | `--page` | a list, a detail page |
| `"wide"` | `--page-wide` | a dashboard, a table, a console |
| `"full"` | none | a page that owns the window: a map, a log viewer |

Each width includes the gutter on both sides. Don't set a `max-width` of your
own on a page: three widths is the point.

The page is left-aligned: beside a sidebar it starts where the sidebar ends
and the leftover space stays empty at the far side, so the left edge doesn't
move when the window is resized or when you go from a narrow page to a wide
one. `align="center"` is for an app with no sidebar.

The children are the page's blocks: a `PageHeading`, then `Group`s, a
`StatStrip`, a `Toolbar`, a `Banner`. Their top and bottom margins are set to
zero, and a `Toolbar` directly inside the shell drops its own vertical
padding, so the gap is the only space between them. Put anything that needs a
different rhythm (a label tight against its control) inside one block.

A table or chart wider than the page needs its own `overflow-x: auto`
wrapper; the shell doesn't scroll sideways.

`as="main"` when it is the page's main landmark.

Plain HTML (the layout is all in `core.css`):

```html
<main class="ds-page" data-width="narrow">
  <div class="ds-page-heading">…</div>
  <section>…</section>
  <section>…</section>
</main>
```

`data-width` is `narrow`, `wide` or `full` (leave it off for the default);
`data-align="center"` centres it.

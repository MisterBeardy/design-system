SideNav — the places in one part of an app, down its side.

```jsx
<SideNav
  label="Settings"
  value={page}             // null on a phone means "show the list"
  onChange={setPage}
  items={[
    { value: "general", label: "General", icon: "bolt" },
    { value: "display", label: "Display", icon: "map", children: [
      { value: "display/appearance", label: "Appearance" },
      { value: "display/camera",     label: "Camera" },
    ] },
    { value: "about", label: "About", icon: "info" },
  ]}
>
  <SettingsPage page={page} />
</SideNav>
```

For a part of an app with more pages than a `Segmented` holds and fewer than
need search: settings, an account area, a long form split into steps. The
app's own top-level places are a `TabBar` on a phone, not this.

**One level of nesting, no more.** An item with `children` is a section: on
the rail it opens and closes under its name, and opening one goes to its
first page. It is a heading, not a page of its own. The section holding the
current page is always open when you arrive at it.

**Below `narrow` (720px, the tablet breakpoint) it becomes the grouped list a phone expects**:
chevron `Row`s, each section's pages in a `Group` headed by its name, top-level
pages with their icon in a `GlyphTile`. Given the page as `children`,
`SideNav` lays it out for you: beside the rail when there's room, and on a
phone either the list (when `value` is `null`) or the page under a back bar
whose button reads `label` and calls `onChange(null)`. Focus goes to the
page's heading on the way in and back to its row on the way out. Without
`children` it's only the navigation, in whichever form `layout` asks for, and
the page is yours to place.

The current page takes `--accent-soft` with `--accent-text`, the one accent on
the rail, as on the `TabBar`. It's a `<nav>` named by `label` with
`aria-current="page"` on the current page and `aria-expanded` on each
section; items are 44px tall on a touch screen.

## An app's main navigation

The same component is an app's sidebar. Four things make it one:

```jsx
import Link from "next/link";

<SideNav
  label="Main"
  layout="rail"
  linkAs={Link}
  value={current}            // worked out from the route: "/printers/7" is "printers"
  collapsed={collapsed}
  header={<AppName />}
  footer={<Button variant="ghost" size="sm" aria-expanded={!collapsed}
                  aria-controls="main-nav" onClick={toggle}>Collapse</Button>}
  id="main-nav"
  items={[
    { value: "home", label: "Overview", icon: "bolt", href: "/" },
    { value: "inbox", label: "Needs attention", icon: "info", href: "/inbox", badge: 12 },
    { heading: "Workshop" },
    { value: "printers", label: "Printers", icon: "map", href: "/printers" },
    { value: "jobs", label: "Jobs", icon: "ruler", children: [
      { value: "jobs/queue", label: "Queue", href: "/jobs" },
      { value: "jobs/history", label: "History", href: "/jobs/history" },
    ] },
    { divider: true },
    { value: "settings", label: "Settings", icon: "bolt", href: "/settings" },
  ]}
/>
```

- **Links.** An item with `href` is an `<a>`, or the router's link given once
  as `linkAs`. `value` still picks the current item, so derive it from the
  route. `onChange` is optional; when given it also fires on a plain click of
  a link (not a new-tab click, nor a link with `target="_blank"`), which is
  where an app closes its drawer.
- **Headings and dividers** are markers in the same array: `{ heading }`
  labels the items after it, `{ divider: true }` rules them off (a divider
  then a heading gives a rule above the heading). One at the start or end,
  or two dividers in a row, draws nothing.
- **`badge`** is a count or a word after the label. A bare "12" is read as
  "Needs attention 12"; where that isn't clear, pass
  `<>12<span class="sr-only"> unread</span></>`.
- **`header` and `footer`** sit above and below the items. The footer reaches
  the bottom only if the rail has a height: put the rail in a column that
  fills the window (`height: 100dvh`, `display: flex`). The items scroll
  between the two.
- **`collapsed`** shows icons only (an item with no icon shows its first
  letter). Labels stay as each item's accessible name and its `title`; a
  count becomes a dot. It is controlled: the toggle is your button, as above.
  Collapsed, a section goes to its first page and its other pages need the
  open rail, so collapse suits navigation that is mostly flat. The tooltip is
  the browser's `title`, which does not show on keyboard focus or touch.

`SideNav` draws the items, not the panel: the sidebar's background, border
and width are the app's column (`--surface`, a `--border` rule, about 248px,
or 68px collapsed). On a phone an app's top-level places are a `TabBar`; if
the sidebar has more places than a `TabBar` holds, put the rail in a `Sheet`.

## Without React

The rail's layout is all in `core.css`, so plain HTML writes the markup and
gets the same rail. The current item is the one with `aria-current="page"`.

```html
<nav class="ds-sidenav ds-sidenav-rail" data-icons="true" aria-label="Main">
  <div class="ds-sidenav-header">…</div>
  <div class="ds-sidenav-scroll">
    <div class="ds-sidenav-group">
      <ul role="list" class="ds-sidenav-items">
        <li><a class="ds-sidenav-item" href="/" aria-current="page">
          <svg>…</svg><span class="ds-sidenav-label">Overview</span></a></li>
        <li><a class="ds-sidenav-item" href="/inbox">
          <svg>…</svg><span class="ds-sidenav-label">Needs attention</span>
          <span class="ds-sidenav-badge">12</span></a></li>
      </ul>
    </div>
    <div class="ds-sidenav-group" role="group" aria-labelledby="nav-workshop">
      <div class="ds-sidenav-heading" id="nav-workshop">Workshop</div>
      <ul role="list" class="ds-sidenav-items">
        <li>
          <button type="button" class="ds-sidenav-item" aria-expanded="true" aria-controls="nav-jobs">
            <svg>…</svg><span class="ds-sidenav-label">Jobs</span>
            <svg class="ds-sidenav-chevron">…</svg></button>
          <ul role="list" class="ds-sidenav-items ds-sidenav-sub" id="nav-jobs">
            <li><a class="ds-sidenav-item" href="/jobs"><span class="ds-sidenav-label">Queue</span></a></li>
          </ul>
        </li>
      </ul>
    </div>
    <div class="ds-sidenav-group" data-divider="true">…</div>
  </div>
  <div class="ds-sidenav-footer">…</div>
</nav>
```

- A heading is a `div` that names its group, never an `<li>` and never an
  `<h2>`. A divider is `data-divider="true"` on the group it comes before.
- `data-icons="true"` on the rail lines a section's pages up with the labels
  when the top-level items have icons.
- A section's button needs a few lines of script: flip `aria-expanded` and
  set `hidden` on its list. Or leave every section open and use no script.
- `data-collapsed="true"` on the rail gives the icon-only form.
- Rail beside a page: wrap both in
  `<div class="ds-sidenav-layout" data-layout="rail">`, the page in
  `<div class="ds-sidenav-content">`. `--sidenav-width` sets the column.


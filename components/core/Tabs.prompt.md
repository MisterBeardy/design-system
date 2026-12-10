Tabs — the sections of one page, each with its own panel.

```jsx
<Tabs label="Customer sections" value={tab} onChange={setTab}
  items={[
    { value: "jobs", label: "Jobs", count: 12 },
    { value: "invoices", label: "Invoices", count: 3 },
    { value: "vehicles", label: "Vehicles" },
    { value: "notes", label: "Notes" },
    { value: "history", label: "History" },
  ]}>
  {tab === "jobs" && <JobList />}
  {tab === "invoices" && <InvoiceTable />}
  …
</Tabs>
```

Reach for the smallest thing that fits:

- **Two to four short peers**, or a setting rather than a section: `Segmented`.
- **Five to eight sections of one page**, or names too long to squeeze, or
  sections with counts: `Tabs`.
- **More than that, or two levels**: `SideNav`.
- **The app's own top-level places** on a phone: `TabBar`. Those are links
  between screens, not tabs.

The current tab is ink with an accent rule under it; the others are muted.
`count` puts a number beside a name in the mono face. Keep names to a word or
two, and don't mix tabs that show content with ones that do something.

When the row is wider than its space it scrolls sideways, on one line, and
keeps the current tab in view; it never wraps onto two lines.

It is a real `tablist`. Tab reaches the current tab, the arrow keys move
along the row (Home and End jump to the ends), and Tab again moves into the
panel. By default the panel follows the arrow keys. Pass
`activation="manual"` when showing a panel is slow or loads something: the
arrows then only move focus, and Enter or Space chooses.

`children` is the current panel: render only the one that is showing. Leave
`children` out and the tab row stands alone, for a panel that lives elsewhere
in your layout.

`label` names the set for screen readers and isn't optional.

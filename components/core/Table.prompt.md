Table — records compared across the same few fields.

```jsx
<Table
  header="Invoices"
  rowKey="id"
  columns={[
    { key: "customer", label: "Customer" },
    { key: "sent", label: "Sent", numeric: true },
    { key: "status", label: "Status", nowrap: true, render: (r) => <Chip tone={r.paid ? "success" : "neutral"}>{r.paid ? "PAID" : "SENT"}</Chip> },
    { key: "total", label: "Total", numeric: true, render: (r) => money(r.total) },
  ]}
  rows={invoices}
  footer="12 invoices, $4,318.00"
/>
```

Use it when people read **down a column**: comparing amounts, scanning for a
date, finding the one that is overdue. When each line is one thing you tap
into (a trip, a setting), that is a `Group` of `Row`s, not a table: a row
has one label and one value, and a chevron.

`numeric: true` is for anything compared by size or order: counts, money,
dates, durations. Those columns are right-aligned in the mono face with
tabular figures, so digits line up, and they never wrap. Text columns are
left-aligned and wrap, keeping room for a few words a line; `nowrap: true`
is for a short fixed thing (a `Chip`, a code) that should take only the
width it needs. Give units in the heading ("Distance, mi") rather
than in every cell where you can.

The first column names the row for screen readers (mark another with
`rowHeader` if the name isn't first), so put the thing itself there: the
customer, the trip, the file.

`render` returns what goes in a cell when it isn't the raw field: a `Chip`
for a status, a formatted amount, a link. Keep cells to one line of content;
a cell that needs a paragraph belongs on the row's own page.

**It never widens the page.** When the columns don't fit, the card scrolls
sideways and the page stays put; the card is then a keyboard stop so it can
be scrolled with the arrow keys. On a phone, put the two columns that matter
first, or show a `Group` of `Row`s there instead when the table is really a
list.

`dense` tightens the rows for a table that is mostly numbers. `header` and
`footer` sit outside the card as on a `Group`; the header is also the
table's accessible name (pass `label` when there is none). `empty` replaces
the rows when there are none: say why, as an `EmptyState` would.

There is no sorting, selection or paging built in. Sort and page the `rows`
you pass in.

The look lives in `core.css`, so server-rendered or plain HTML gets it from
the classes alone: `<div class="ds-table-wrap"><table class="ds-table">…`,
with `data-numeric="true"` on the `th` and `td` of a number column and
`data-nowrap="true"` on those of a chip column.

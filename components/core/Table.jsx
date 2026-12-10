import { useEffect, useId, useRef, useState } from "react";
import { cx } from "./cx.js";

// Records compared across the same few fields: invoices by date, amount and
// status; trips by distance and time. A Group of Rows is for one thing per
// line that you tap into; a Table is for reading down a column.
//
// It scrolls sideways inside its own card when the columns don't fit, so a
// wide table on a phone never widens the page. The look is all in core.css
// (.ds-table), so a plain <table class="ds-table"> gets it too.
export function Table({
  columns,
  rows = [],
  rowKey,
  header,
  label,
  footer,
  dense = false,
  empty = "Nothing to show",
  className,
  style,
  ...props
}) {
  const wrap = useRef(null);
  const headerId = useId();
  // Whether there is more table than fits. Only then is the card a stop for
  // the keyboard, so it can be scrolled with the arrow keys.
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const measure = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    measure();
    if (typeof ResizeObserver !== "function") return undefined;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    if (el.firstElementChild) watch.observe(el.firstElementChild);
    return () => watch.disconnect();
  }, []);

  const keyOf = (row, i) => (typeof rowKey === "function" ? rowKey(row, i) : rowKey != null ? row[rowKey] : undefined) ?? i;
  const named = header != null && header !== false && header !== "";
  // The table always has a name: the header, the label, or "Table" when the
  // caller gave neither, since a scrolling region without one is a keyboard
  // stop that says nothing.
  const name = label ? { "aria-label": label } : named ? { "aria-labelledby": headerId } : { "aria-label": "Table" };
  // The first column names the row, unless another is marked.
  const marked = columns.some((c) => c.rowHeader);

  return (
    <div {...props} className={cx("ds-table-group", className)} style={style}>
      {named && (
        <div
          id={headerId}
          style={{
            font: "var(--type-section)",
            letterSpacing: "var(--tracking-caps)",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            padding: "2px var(--row-pad-x) 6px",
          }}
        >
          {header}
        </div>
      )}
      <div
        ref={wrap}
        className="ds-table-wrap"
        // A scrolling region has to be reachable and named for a keyboard.
        {...(scrolls ? { tabIndex: 0, role: "region", ...name } : null)}
      >
        <table className="ds-table" data-dense={dense ? "true" : undefined} {...name}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" data-numeric={c.numeric ? "true" : undefined} data-nowrap={c.nowrap ? "true" : undefined} data-align={c.align} style={c.width != null ? { width: c.width } : undefined}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="ds-table-empty">
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr key={keyOf(row, i)}>
                  {columns.map((c, n) => {
                    const names = marked ? !!c.rowHeader : n === 0;
                    const Cell = names ? "th" : "td";
                    return (
                      <Cell key={c.key} scope={names ? "row" : undefined} data-numeric={c.numeric ? "true" : undefined} data-nowrap={c.nowrap ? "true" : undefined} data-align={c.align}>
                        {c.render ? c.render(row, i) : row[c.key]}
                      </Cell>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {footer != null && footer !== false && footer !== "" && <div style={{ font: "var(--type-row-sub)", color: "var(--text-muted)", padding: "6px var(--row-pad-x) 0" }}>{footer}</div>}
    </div>
  );
}

import { useEffect, useId, useRef } from "react";
import { cx } from "./cx.js";

// The sections of one page, each with a panel of its own, when there are more
// of them (or longer names) than a Segmented holds. A row of names over a
// hairline; the current one is ink with an accent rule under it. It is a real
// tablist: arrow keys move along it and the panel belongs to its tab.
export function Tabs({ items, value, onChange, label, activation = "auto", children, className, style, ...props }) {
  const id = useId();
  const list = useRef(null);
  const current = items.findIndex((it) => it.value === value);
  const panelId = `${id}-panel`;
  const hasPanel = children != null && children !== false;
  // The row's one tab stop: the current tab, or the first that can take focus
  // when the value matches none (still loading) or the current one is disabled.
  const usable = current >= 0 && !items[current].disabled;
  const stop = usable ? current : items.findIndex((it) => !it.disabled);

  // Keep the current tab in view when the row scrolls sideways. Scrolls the
  // row only: the rects are compared to the row's own, so it works in either
  // writing direction and never moves the page.
  useEffect(() => {
    const row = list.current;
    const el = row?.querySelector('[aria-selected="true"]');
    if (!el || row.scrollWidth <= row.clientWidth) return;
    const r = row.getBoundingClientRect();
    const t = el.getBoundingClientRect();
    if (t.left < r.left) row.scrollLeft -= r.left - t.left + 16;
    else if (t.right > r.right) row.scrollLeft += t.right - r.right + 16;
  }, [value, items.length]);

  const onKeyDown = (e) => {
    // Alt+Left is Back; Ctrl and Cmd with Home and End belong to the page.
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tabs = [...(list.current?.querySelectorAll('[role="tab"]:not([disabled])') ?? [])];
    const at = tabs.indexOf(document.activeElement);
    if (at < 0) return;
    const rtl = getComputedStyle(list.current).direction === "rtl";
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    const to = step ? tabs[(at + step + tabs.length) % tabs.length] : e.key === "Home" ? tabs[0] : e.key === "End" ? tabs[tabs.length - 1] : null;
    if (!to) return;
    e.preventDefault();
    to.focus();
    // "auto": the panel follows the arrow keys. "manual": Enter or Space
    // chooses, for panels that are slow to show.
    if (activation === "auto" && to.dataset.value !== value) onChange?.(to.dataset.value);
  };

  return (
    <div {...props} className={cx("ds-tabs", className)} style={style}>
      <div ref={list} role="tablist" aria-label={label} className="ds-tabs-list" onKeyDown={onKeyDown}>
        {items.map((it, i) => {
          const active = i === current;
          return (
            <button
              key={it.value}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              data-value={it.value}
              aria-selected={active}
              aria-controls={hasPanel && active ? panelId : undefined}
              // One stop for the whole row; the arrow keys move within it.
              tabIndex={i === stop ? 0 : -1}
              disabled={it.disabled}
              onClick={() => onChange?.(it.value)}
              className="ds-tabs-tab"
            >
              <span>{it.label}</span>
              {/* The space is for the name a screen reader builds: "Jobs 12". */}
              {it.count != null && " "}
              {it.count != null && <span className="ds-tabs-count">{it.count}</span>}
            </button>
          );
        })}
      </div>
      {hasPanel && (
        <div role="tabpanel" id={panelId} aria-labelledby={current >= 0 ? `${id}-tab-${current}` : undefined} tabIndex={0} className="ds-tabs-panel">
          {children}
        </div>
      )}
    </div>
  );
}

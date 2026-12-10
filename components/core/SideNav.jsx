import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cx } from "./cx.js";
import { Group } from "./Group.jsx";
import { Row } from "./Row.jsx";
import { GlyphTile } from "./GlyphTile.jsx";
import { Icon } from "./Icon.jsx";
import { PageHeader } from "./PageHeader.jsx";
import { BREAKPOINTS } from "../../breakpoints.js";

// useLayoutEffect warns during server rendering; the effect only matters in
// a browser.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// True below `narrow` px of viewport width, the tablet breakpoint, which Popover uses too.
function useNarrow(narrow) {
  const query = `(max-width: ${narrow - 0.02}px)`;
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useIsoLayoutEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

const parentOf = (items, value) => (value == null ? undefined : items.find((it) => it.children?.some((c) => c.value === value)));

const findItem = (items, value) => {
  if (value == null) return undefined;
  for (const it of items) {
    if (it.value === value) return it;
    const child = it.children?.find((c) => c.value === value);
    if (child) return child;
  }
  return undefined;
};

const glyphFor = (icon, size) => (typeof icon === "string" ? <Icon name={icon} size={size} /> : icon);

// `items` is one flat array: pages and sections, with `{ heading }` and
// `{ divider: true }` markers between them. A marker starts a new group; a
// group that ends up with no pages (two markers in a row, one at the end) is
// dropped, so a stray marker draws nothing.
function groupsOf(items) {
  const groups = [];
  let current = null;
  items.forEach((it, i) => {
    // A heading straight after a divider keeps the divider's rule above it.
    if (it.heading != null) groups.push((current = { key: i, heading: it.heading, divider: !!current?.divider && !current.items.length, items: [] }));
    else if (it.divider) groups.push((current = { key: i, divider: true, items: [] }));
    else {
      if (!current) groups.push((current = { key: i, items: [] }));
      current.items.push(it);
    }
  });
  return groups.filter((g) => g.items.length);
}

// A link followed in place. Anything else (a new tab, a new window, a
// handler that already said no) isn't the reader moving to that page here.
const plainClick = (e) =>
  !e.defaultPrevented && e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) &&
  (!e.currentTarget?.target || e.currentTarget.target === "_self");

const initialOf = (label) => (typeof label === "string" ? label.trim().charAt(0) : "");

// The places in a part of an app, a settings screen say, listed down its side,
// with one level of sections under a place. Below `narrow` it becomes the
// grouped list a phone expects: chevron rows, each section's pages under its
// name. Given the current page as `children`, it lays out the page too, and
// on a phone shows either the list or the page with a back button.
export function SideNav({
  items,
  value,
  onChange,
  label,
  layout = "auto",
  narrow = BREAKPOINTS.tablet,
  headingLevel = 2,
  linkAs,
  backHref,
  header,
  footer,
  collapsed = false,
  children,
  className,
  style,
  ...props
}) {
  const isNarrow = useNarrow(narrow);
  const mode = layout === "auto" ? (isNarrow ? "list" : "rail") : layout;
  const hasPage = children !== undefined && children !== null && children !== false;
  const showPage = mode === "list" && hasPage && value != null;

  // Which sections are open on the rail: the one holding the current page,
  // plus any the reader has opened.
  const [open, setOpen] = useState(() => new Set([parentOf(items, value)?.value].filter((v) => v != null)));
  const holder = parentOf(items, value)?.value;
  useEffect(() => {
    if (holder != null) setOpen((prev) => (prev.has(holder) ? prev : new Set(prev).add(holder)));
  }, [holder]);

  // Focus follows the reader on a phone: into the page's heading when a row
  // opens it, and back to that row when they return to the list.
  const pageRef = useRef(null);
  const navRef = useRef(null);
  const lastPage = useRef(value);
  const wasShowingPage = useRef(showPage);
  useEffect(() => {
    if (showPage && !wasShowingPage.current) {
      const heading = pageRef.current?.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    } else if (!showPage && wasShowingPage.current && mode === "list") {
      const row = [...(navRef.current?.querySelectorAll("[data-sidenav-value]") ?? [])].find(
        (el) => el.dataset.sidenavValue === String(lastPage.current),
      );
      row?.focus({ preventScroll: true });
    }
    wasShowingPage.current = showPage;
    if (value != null) lastPage.current = value;
  }, [showPage, mode, value]);

  const idBase = useId();
  const groups = groupsOf(items);
  const LinkTag = linkAs ?? "a";

  // --- A phone: the page, with a way back to the list --------------------
  if (showPage) {
    const current = findItem(items, value);
    // With `backHref` the way back is a link, for an app whose pages are
    // routes; without it, a button that calls onChange(null).
    const BackTag = backHref != null ? LinkTag : "button";
    return (
      <div
        {...props}
        ref={pageRef}
        className={cx("ds-sidenav-page", className)}
        style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", ...style }}
      >
        <PageHeader
          sticky={false}
          headingLevel={headingLevel}
          title={current?.label}
          leading={
            <BackTag
              {...(backHref != null
                ? { href: backHref, onClick: (e) => plainClick(e) && onChange?.(null) }
                : { type: "button", onClick: () => onChange?.(null) })}
              className="ds-button ds-sidenav-back"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                maxWidth: "100%",
                minWidth: 0,
                padding: "6px 8px 6px 2px",
                border: "none",
                borderRadius: "var(--radius-sm)",
                background: "transparent",
                color: "var(--accent-text)",
                font: "var(--type-button-sm)",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              <Icon name="chevron-left" size={18} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
            </BackTag>
          }
        />
        {children}
      </div>
    );
  }

  // --- A phone: chevron rows ---------------------------------------------
  if (mode === "list") {
    // Consecutive pages share one Group, under their heading if they have
    // one; a section is its own Group, headed by its name.
    const lists = [];
    for (const g of groups) {
      let run = null;
      let heading = g.heading;
      for (const it of g.items) {
        if (it.children?.length) {
          // A heading with a section straight under it heads that section's
          // Group, ahead of the section's own name.
          lists.push({ header: heading != null ? <>{heading} · {it.label}</> : it.label, key: `s${it.value}`, rows: it.children });
          heading = undefined;
          run = null;
        } else {
          if (!run) {
            lists.push((run = { header: heading, key: `p${it.value}`, rows: [] }));
            heading = undefined;
          }
          run.rows.push(it);
        }
      }
    }
    const nav = (
      <nav
        {...(hasPage ? {} : props)}
        ref={navRef}
        aria-label={label}
        className={cx("ds-sidenav", "ds-sidenav-list", !hasPage && className)}
        style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)", ...(hasPage ? null : style) }}
      >
        {lists.map((g) => (
          <Group key={g.key} header={g.header}>
            {g.rows.map((it) => (
              <Row
                key={it.value}
                {...(it.href != null ? { ...it.linkProps, href: it.href, as: linkAs } : null)}
                data-sidenav-value={it.value}
                aria-current={it.value === value ? "page" : undefined}
                selected={it.value === value}
                glyph={it.icon ? <GlyphTile>{glyphFor(it.icon, 13)}</GlyphTile> : undefined}
                label={it.label}
                value={it.badge}
                chevron
                onClick={(e) => (it.href == null || plainClick(e)) && onChange?.(it.value)}
              />
            ))}
          </Group>
        ))}
      </nav>
    );
    return hasPage ? (
      <div {...props} className={cx("ds-sidenav-layout", className)} style={style}>
        {nav}
      </div>
    ) : (
      nav
    );
  }

  // --- Wider: the rail ---------------------------------------------------
  // Its layout and every state live in core.css (the ds-sidenav-* classes),
  // so an app with no React writes the same markup and gets the same rail.
  const withIcons = items.some((it) => it.icon);

  // One item: a link when it has an `href`, a button otherwise.
  const item = (it, { current, depth = 0, attrs, onPick, trailing }) => {
    const isLink = it.href != null;
    const Tag = isLink ? LinkTag : "button";
    return (
      <Tag
        {...(isLink ? { ...it.linkProps, href: it.href } : { type: "button" })}
        className="ds-sidenav-item"
        aria-current={current ? "page" : undefined}
        title={typeof it.label === "string" ? it.label : undefined}
        onClick={(e) => (!isLink || plainClick(e)) && onPick()}
        {...attrs}
      >
        {depth === 0 && it.icon
          ? glyphFor(it.icon, 18)
          : depth === 0 && collapsed && <span className="ds-sidenav-initial" aria-hidden="true">{initialOf(it.label)}</span>}
        <span className="ds-sidenav-label">{it.label}</span>
        {it.badge != null && it.badge !== false && <span className="ds-sidenav-badge">{it.badge}</span>}
        {trailing}
      </Tag>
    );
  };

  const entry = (it, key) => {
    const sections = it.children?.length ? it.children : null;
    if (!sections) {
      return (
        <li key={it.value}>
          {item(it, {
            current: it.value === value,
            attrs: { "data-sidenav-value": it.value },
            onPick: () => onChange?.(it.value),
          })}
        </li>
      );
    }
    const first = sections[0];
    const holdsCurrent = it.value === holder;
    // Collapsed, there is no room for a section's pages: its icon goes to
    // the first one, and is marked when the current page is inside.
    if (collapsed) {
      return (
        <li key={it.value}>
          {item({ ...it, href: first.href, linkProps: first.linkProps }, {
            attrs: { "data-current": holdsCurrent ? "true" : undefined, "aria-current": holdsCurrent ? "true" : undefined },
            onPick: () => onChange?.(first.value),
          })}
        </li>
      );
    }
    const isOpen = open.has(it.value);
    const listId = `${idBase}-s${key}`;
    return (
      <li key={it.value}>
        {item({ ...it, href: undefined }, {
          attrs: {
            "aria-expanded": isOpen,
            "aria-controls": isOpen ? listId : undefined,
            // Closed over the current page, the section carries its mark.
            "data-current": holdsCurrent && !isOpen ? "true" : undefined,
            "aria-current": holdsCurrent && !isOpen ? "true" : undefined,
          },
          onPick: () => {
            const next = new Set(open);
            if (isOpen) next.delete(it.value);
            else next.add(it.value);
            setOpen(next);
            // Opening a section somewhere else also goes to its first page,
            // so a click always shows something new. Pages that are links
            // are followed by the reader, not from here.
            if (!isOpen && !holdsCurrent && first.href == null) onChange?.(first.value);
          },
          trailing: <Icon name="chevron-down" size={14} className="ds-sidenav-chevron" />,
        })}
        {isOpen && (
          <ul id={listId} role="list" className="ds-sidenav-items ds-sidenav-sub">
            {sections.map((c) => (
              <li key={c.value}>
                {item(c, {
                  current: c.value === value,
                  depth: 1,
                  attrs: { "data-sidenav-value": c.value },
                  onPick: () => onChange?.(c.value),
                })}
              </li>
            ))}
          </ul>
        )}
      </li>
    );
  };

  const rail = (
    <nav
      {...(hasPage ? {} : props)}
      ref={navRef}
      aria-label={label}
      className={cx("ds-sidenav", "ds-sidenav-rail", !hasPage && className)}
      data-icons={withIcons ? "true" : undefined}
      data-collapsed={collapsed ? "true" : undefined}
      style={hasPage ? undefined : style}
    >
      {header != null && header !== false && <div className="ds-sidenav-header">{header}</div>}
      <div className="ds-sidenav-scroll">
        {groups.map((g, gi) => {
          const headingId = `${idBase}-h${gi}`;
          return (
            // A heading names its group; it is not a list item, and not an
            // h2 either, so it stays out of the page's outline.
            <div
              key={g.key}
              className="ds-sidenav-group"
              role={g.heading != null ? "group" : undefined}
              aria-labelledby={g.heading != null ? headingId : undefined}
              data-divider={g.divider && gi > 0 ? "true" : undefined}
            >
              {g.heading != null && <div id={headingId} className="ds-sidenav-heading">{g.heading}</div>}
              <ul role="list" className="ds-sidenav-items">
                {g.items.map((it, i) => entry(it, `${gi}-${i}`))}
              </ul>
            </div>
          );
        })}
      </div>
      {footer != null && footer !== false && <div className="ds-sidenav-footer">{footer}</div>}
    </nav>
  );

  if (!hasPage) return rail;
  return (
    <div
      {...props}
      className={cx("ds-sidenav-layout", className)}
      data-layout="rail"
      data-collapsed={collapsed ? "true" : undefined}
      style={style}
    >
      {rail}
      <div className="ds-sidenav-content">{children}</div>
    </div>
  );
}

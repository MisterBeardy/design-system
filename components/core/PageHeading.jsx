import { createElement } from "react";
import { cx } from "./cx.js";

// The title of a desktop page: the name of the page at the left, one quiet
// line under it, and the page's actions at the right. It is content, not
// chrome: no surface, no rule under it, and it scrolls away with the page.
// (PageHeader is the other thing: a phone's pinned, centred bar.)
//
// A <div>, not a <header>: outside <main> or a <section>, a <header> is the
// page's banner landmark, and the app's own top bar is already that. The
// heading element inside is what a screen reader navigates by.
//
// Like PageShell, the layout is all in core.css (`.ds-page-heading`), so plain
// HTML writes the same markup.
export function PageHeading({ title, sub, actions, headingLevel = 1, className, ...props }) {
  return (
    <div {...props} className={cx("ds-page-heading", className)}>
      <div className="ds-page-heading-text">
        {createElement(`h${headingLevel}`, { className: "ds-page-heading-title" }, title)}
        {sub != null && sub !== false && <p className="ds-page-heading-sub">{sub}</p>}
      </div>
      {actions != null && actions !== false && <div className="ds-page-heading-actions">{actions}</div>}
    </div>
  );
}

import { createElement } from "react";
import { cx } from "./cx.js";

// The column a desktop page sits in: one of three widths, the gutter around
// it, and one gap between its blocks. Every page of an app that uses it starts
// at the same left edge and the same distance from the top, which is most of
// what "these pages belong to one app" means.
//
// It draws nothing and sets nothing inline: the whole layout is `.ds-page` in
// core.css, so a page with no React writes the class and gets the same column
// (PageShell.prompt.md has the markup).
export function PageShell({ width = "default", align = "start", as: Tag = "div", className, children, ...props }) {
  return createElement(
    Tag,
    {
      ...props,
      className: cx("ds-page", className),
      "data-width": width === "default" ? undefined : width,
      "data-align": align === "center" ? "center" : undefined,
    },
    children,
  );
}

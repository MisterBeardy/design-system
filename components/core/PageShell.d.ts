import type { ReactNode, HTMLAttributes, ElementType } from "react";

/**
 * The column a desktop page sits in: a width, the gutter around it, and one
 * gap between its blocks.
 *
 * @startingPoint section="Chrome" subtitle="A page's width, gutter and section gap" viewport="1100x620"
 */
export interface PageShellProps extends HTMLAttributes<HTMLElement> {
  /**
   * How wide the page may grow, gutters included. "narrow" (`--page-narrow`)
   * for a form or settings page, "default" (`--page`) for a list or a detail
   * page, "wide" (`--page-wide`) for a dashboard or a table, "full" for a
   * page that owns the whole window, such as a map or a console.
   */
  width?: "narrow" | "default" | "wide" | "full";
  /**
   * "start" (the default) keeps the page against the sidebar or the window's
   * leading edge. "center" is for an app with no sidebar.
   */
  align?: "start" | "center";
  /** The element to render: "main" when this is the page's main landmark. */
  as?: ElementType;
  children?: ReactNode;
}

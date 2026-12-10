import type { ElementType, HTMLAttributes, ReactNode } from "react";
import type { IconName } from "./iconNames";

export interface SideNavPage {
  value: string;
  label: string;
  /** An icon name, or your own element. Shown on top-level items only. */
  icon?: IconName | ReactNode;
  /** Given, the item is a link (`<a href>`, or `linkAs`) and not a button.
   *  `value` still decides which item is current: work it out from the route. */
  href?: string;
  /** Extra props for this item's link: `target`, `rel`, a router's `prefetch`.
   *  Not `onClick` or `className`, which SideNav sets itself. */
  linkProps?: Record<string, unknown>;
  /** A count or short status after the label ("3", "New"). Collapsed, it
   *  becomes a dot; its text is still read. On a phone it is the row's value. */
  badge?: ReactNode;
  heading?: never;
  divider?: never;
}

export interface SideNavSection extends SideNavPage {
  /** Sections under this item, one level deep. An item with `children` is a
   *  heading for them, not a page: on the rail it opens and closes, and
   *  opening one that doesn't hold the current page goes to its first
   *  (unless its pages are links, which the reader follows). A section's own
   *  `href` is not used: it is a heading, not a page. */
  children?: SideNavPage[];
}

/** A label over the items that follow it, up to the next heading or divider. */
export interface SideNavHeading {
  heading: string;
  value?: never;
  divider?: never;
}

/** A rule between the items before it and the items after it. */
export interface SideNavDivider {
  divider: true;
  value?: never;
  heading?: never;
}

export type SideNavItem = SideNavSection | SideNavHeading | SideNavDivider;

/**
 * The places in one part of an app (a settings screen, say), listed down its
 * side, with one level of sections under a place. Below `narrow` px it
 * becomes chevron rows in Groups, each section's pages under its name. Given
 * the current page as `children`, it lays the page out beside the rail, and
 * on a phone shows the list or the page with a back button.
 *
 * @startingPoint section="Chrome" subtitle="Side navigation" viewport="760x420"
 */
export interface SideNavProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  items: SideNavItem[];
  /** The `value` of the current page; `null` for none (on a phone, the list). */
  value: string | null;
  /** Called with a page's `value`, or with `null` from the back button.
   *  Optional when every item is a link. A link item calls it too, on a plain
   *  click (not a new-tab click), so an app can close a drawer. */
  onChange?: (value: string | null) => void;
  /** The app's router link (`linkAs={Link}`), used for every item with an
   *  `href` and for the back bar when `backHref` is set. Default `<a>`. */
  linkAs?: ElementType;
  /** Where the phone's back bar goes, for an app whose pages are routes.
   *  Without it the back bar is a button that calls `onChange(null)`. */
  backHref?: string;
  /** Above the items on the rail: the app's name, a workspace switcher. */
  header?: ReactNode;
  /** Below the items on the rail, at the bottom when the rail has a height:
   *  the account, a collapse button. */
  footer?: ReactNode;
  /** The rail as icons only. Controlled: put your own toggle in `header` or
   *  `footer`. A section then goes to its first page; its other pages are
   *  reached from the open rail. Ignored on a phone. */
  collapsed?: boolean;
  /** The navigation region's name, read by screen readers; also the back
   *  button's text on a phone ("Settings"). Required. */
  label: string;
  /** "auto" (the default) is the rail, and the list below `narrow`. */
  layout?: "auto" | "rail" | "list";
  /** Viewport width, in px, below which "auto" becomes the list. Default 720,
   *  the tablet breakpoint, where Popover becomes a sheet. */
  narrow?: number;
  /** The page's heading level in the phone's back bar. Default 2. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** The current page. Given, SideNav lays it out: beside the rail, or on a
   *  phone in place of the list, under a back bar. */
  children?: ReactNode;
}

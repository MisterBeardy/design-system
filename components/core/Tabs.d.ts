import type { ReactNode, HTMLAttributes, ReactElement } from "react";

export interface TabsItem<T extends string = string> {
  /** Unique among the items. */
  value: T;
  label: ReactNode;
  /** A count beside the name: "Overdue 3". */
  count?: number | string;
  disabled?: boolean;
}

/**
 * The sections of one page, each with its own panel, when there are more of
 * them (or longer names) than a Segmented holds.
 *
 * @startingPoint section="Components" subtitle="In-page tabs" viewport="700x260"
 */
export interface TabsProps<T extends string = string> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: ReadonlyArray<TabsItem<T>>;
  /** The current tab's `value`. One of them should always be; while it
   *  matches none (still loading), no tab is marked current and the first
   *  takes keyboard focus. */
  value: T;
  onChange?: (next: T) => void;
  /** Names the set for screen readers: "Customer sections". */
  label: string;
  /** "auto" (the default): the panel follows the arrow keys. "manual": the
   *  arrow keys only move focus and Enter or Space chooses, for panels that
   *  load something. */
  activation?: "auto" | "manual";
  /** The current tab's panel. Leave it out to render the panel yourself,
   *  elsewhere on the page. */
  children?: ReactNode;
}

export declare function Tabs<T extends string = string>(props: TabsProps<T>): ReactElement;

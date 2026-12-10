import type { ReactNode, HTMLAttributes } from "react";

/**
 * A small mark on something else: a count on a tab, a dot on an icon that has
 * news. A number or a dot, never a word (that is a Chip).
 *
 * @startingPoint section="Components" subtitle="Count or dot on a control" viewport="700x140"
 */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** The number. 0, null and undefined show nothing, unless `showZero`; a
   *  negative number or NaN shows nothing. A number in a string ("3") is
   *  treated as that number; other text is shown as given. */
  count?: number | string | null;
  /** Above this the badge shows "99+". Default 99. */
  max?: number;
  /** A dot with no number: something is new, how many doesn't matter. */
  dot?: boolean;
  /** Show the badge when `count` is 0. */
  showZero?: boolean;
  /** `accent` for what wants attention (unread, new), `neutral` for a plain
   *  tally, `danger` for a count of things that are wrong. */
  tone?: "accent" | "neutral" | "danger";
  /** What the mark means, for screen readers: "3 overdue". Read out in place
   *  of the bare number. For a badge used alone. A badge wrapped round a
   *  control isn't part of that control's name, so put the count in the
   *  control's own `aria-label` instead. */
  label?: string;
  /** The thing the badge sits on: it is wrapped, and the badge rides on its
   *  top corner. Without children the badge is inline. */
  children?: ReactNode;
}

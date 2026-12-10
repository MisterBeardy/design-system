import type { ReactNode, HTMLAttributes } from "react";

/**
 * How far along a job is: an upload, an import, a quota. Filled to `value`,
 * or travelling when the length isn't known.
 *
 * @startingPoint section="Components" subtitle="Determinate / indeterminate bar" viewport="700x200"
 */
export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** How much is done, from 0 to `max`. Leave it out (or pass null) while the
   *  length isn't known: the bar is then indeterminate. */
  value?: number | null;
  /** The value that means finished. Default 100. */
  max?: number;
  /** What is in progress, shown above the bar and used as its accessible
   *  name. Without one, pass `aria-label` or `aria-labelledby`; both, and
   *  `aria-describedby`, go on the bar itself. Other attributes, `id`
   *  included, go on the box around the label and the bar. */
  label?: ReactNode;
  /** Words for the value, shown opposite the label and read out in place of
   *  the percentage: "3 of 12 files", "1.2 GB of 5 GB". Also shown and read
   *  while indeterminate ("Preparing"). */
  valueText?: string;
  /** Show the percentage (or `valueText`) opposite the label. Default true. */
  showValue?: boolean;
  /** The fill. `accent` for work under way; a status tone only when the bar
   *  itself reports an outcome (a quota nearly full, an import that failed). */
  tone?: "accent" | "success" | "warning" | "danger";
  /** Bar height: "sm" 4px, "md" 6px. */
  size?: "sm" | "md";
}

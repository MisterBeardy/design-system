import type { ReactNode, ReactElement, HTMLAttributes } from "react";

/**
 * A short label beside a control, on hover and on keyboard focus: the name of
 * an icon button, a shortcut, the full text of something cut short. Never the
 * only place a fact lives: a touch screen can't reach it.
 *
 * @startingPoint section="Components" subtitle="A label on hover and focus" viewport="700x160"
 */
export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, "content"> {
  /** What it says: a few words, plain text. Nothing (null, false, "") and
   *  the control is left as it is, with no tooltip. */
  content: ReactNode;
  /** The one control it belongs to: a single element, not text or a
   *  fragment. It gets `aria-describedby`, unless the tooltip only repeats
   *  its `aria-label`. No wrapper box is added round it. */
  children: ReactElement;
  /** Preferred side. It flips when there isn't room. Default "top". */
  placement?: "top" | "bottom";
  /** Milliseconds of hover before it shows. Default 500. Keyboard focus
   *  shows it at once, and so does moving from one tooltip to the next. */
  delay?: number;
}

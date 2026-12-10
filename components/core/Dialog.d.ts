import type { ReactNode, HTMLAttributes } from "react";

/**
 * A question or a short task in the middle of the page that has to be
 * answered or dismissed first: confirm a delete, rename a thing, a four-field
 * form. Dims the page behind it; nothing else in the system does.
 *
 * @startingPoint section="Components" subtitle="Centred modal panel" viewport="700x420"
 */
export interface DialogProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  open: boolean;
  /** Called on Escape, on a press on the dimmed page, and from the close
   *  button. Not called for any of them when `dismissible` is false. */
  onClose?: () => void;
  /** The question or the name of the task. Rendered as the dialog's heading
   *  and used as its accessible name. */
  title?: ReactNode;
  /** Not shown; read by screen readers instead of `title`. Needed when there
   *  is no title. */
  label?: string;
  /** The buttons along the bottom, in reading order: the way out first, the
   *  action last. */
  actions?: ReactNode;
  /** "sm" (400px) for a confirmation, "md" (560px) for a form, or any CSS
   *  length. It never exceeds the viewport. */
  width?: "sm" | "md" | number | string;
  /** False for a question that must be answered: no close button, and Escape
   *  and a press outside do nothing. The actions are then the only way out,
   *  so there must be some. Default true. */
  dismissible?: boolean;
  children?: ReactNode;
}

import type { InputHTMLAttributes, ReactNode, Ref } from "react";

/**
 * A box for narrowing what's on screen: a magnifier, the text, an optional
 * count of what's left, and a clear button once there is something to clear.
 *
 * @startingPoint section="Components" subtitle="Search or filter box" viewport="700x120"
 */
/* `className` and `style` go on the box (the wrapper); every other attribute,
 * `id`, `name` and `ref` included, goes on the `<input>` inside it. */
export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "type"> {
  /** The text, when you hold it. Leave it out (and use `name`, or
   *  `defaultValue`) for a field in a plain form. */
  value?: string;
  defaultValue?: string;
  /** Called with the new text on every change, and with "" on clear. */
  onChange?: (next: string) => void;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** What is being searched, for screen readers, and the placeholder when
   *  there isn't one: "Search trips". */
  label: string;
  /** How many match, shown at the end and read out when it changes:
   *  "14 of 230", "No matches". Give it words or a pair of numbers; a bare
   *  14 is read out as just "14". */
  count?: ReactNode;
  /** "md" matches Input; "sm" fits a Toolbar. */
  size?: "sm" | "md";
  /** The `<input>` element. */
  ref?: Ref<HTMLInputElement>;
}

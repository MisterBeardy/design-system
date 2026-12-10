import type { ReactNode, InputHTMLAttributes, ChangeEvent } from "react";

/**
 * A number picked by dragging, where the rough amount matters more than the
 * exact figure: volume, opacity, a zoom level. A real range input underneath.
 *
 * @startingPoint section="Components" subtitle="A number, by dragging" viewport="700x180"
 */
export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "type" | "size"> {
  /** The number. Leave it out (and use `defaultValue`) to let the slider
   *  keep it. A number outside the range or between steps is shown where the
   *  thumb lands: inside the range, on the nearest step. */
  value?: number;
  /** Where it starts when it keeps its own value. Default: the middle. */
  defaultValue?: number;
  /** Called all the way along a drag, and on each key press. */
  onChange?: (value: number, event: ChangeEvent<HTMLInputElement>) => void;
  /** Called once when a drag ends, and on each key press. For work too heavy
   *  to do on every step: a save, a re-render of something big. */
  onChangeEnd?: (value: number, event: Event) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** The size of one arrow-key press. Default 1. */
  step?: number;
  /** Shown above the track, tied to it. Leave it out inside a `Field`, which
   *  brings its own label, or pass `aria-label`. */
  label?: ReactNode;
  /** The number beside the label, or after the track when there is no
   *  label. Default true. */
  showValue?: boolean;
  /** Turns the number into what is shown and read out: `(n) => `${n}%``. */
  format?: (value: number) => string;
  disabled?: boolean;
  /** `className` and `style` go on the wrapper that holds the label and the
   *  track; every other attribute goes on the range input. */
  className?: string;
}

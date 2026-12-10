import { useEffect, useId, useRef, useState } from "react";
import { cx } from "./cx.js";

const num = (v, fallback) => {
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
};

// A number picked by dragging, where the rough amount matters more than the
// exact figure: volume, opacity, a zoom level. An exact number someone will
// type (a price, an odometer) is an Input.
//
// A real <input type="range"> underneath: arrow keys, Home and End, touch,
// right-to-left and forms all come from the platform. The track, the fill
// and the thumb are drawn by core.css under .ds-slider.
export function Slider({
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  format,
  disabled = false,
  bare, // set by Field; a slider has no box to drop, so nothing to do
  id: idProp,
  className,
  style,
  ...props
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const input = useRef(null);
  const lo = num(min, 0);
  // A max under the min is treated as the min, as the browser does.
  const hi = Math.max(num(max, 100), lo);
  const by = num(step, 0);
  // Where the browser will put the thumb: inside the range and on a step.
  // The read-out and the fill follow that, not the number passed in.
  const places = Math.min(10, Math.max(...[by, lo].map((n) => (String(n).split(".")[1] ?? "").length)));
  const settle = (n) => {
    let v = Math.min(Math.max(n, lo), hi);
    if (by > 0) {
      v = lo + Math.round((v - lo) / by) * by;
      if (v > hi) v -= by;
      v = Number(v.toFixed(places));
    }
    return v;
  };
  // What the input starts at when it keeps its own value. Fixed for its
  // life, so a form reset goes back to it.
  const initial = useRef(null);
  if (initial.current === null) initial.current = settle(num(defaultValue, lo + (hi - lo) / 2));
  const [own, setOwn] = useState(initial.current);
  const controlled = value !== undefined;
  const now = settle(controlled ? num(value, lo) : own);
  const part = hi > lo ? (now - lo) / (hi - lo) : 0;
  const say = (n) => String(format ? format(n) : n);

  // The platform's `change`: once when a drag ends, and on each key press.
  // React's onChange is the `input` event, which fires all the way along.
  const end = useRef(onChangeEnd);
  end.current = onChangeEnd;
  useEffect(() => {
    const el = input.current;
    if (!el) return undefined;
    const done = (e) => end.current?.(num(e.target.value, lo), e);
    // A form reset changes the value without an event: read it back after.
    const form = el.form;
    const reset = () => setTimeout(() => input.current && setOwn(num(input.current.value, lo)), 0);
    el.addEventListener("change", done);
    form?.addEventListener("reset", reset);
    return () => {
      el.removeEventListener("change", done);
      form?.removeEventListener("reset", reset);
    };
  }, [lo]);

  // The read-out keeps the width of its longest value, so the track doesn't
  // change length as the number does.
  const widest = Math.max(say(lo).length, say(hi).length, say(settle(lo + by)).length);
  const readout = showValue && (
    <span className="ds-slider-value" aria-hidden="true" style={{ minWidth: `${widest}ch` }}>
      {say(now)}
    </span>
  );

  return (
    <div
      className={cx("ds-slider", className)}
      data-disabled={disabled ? "true" : undefined}
      data-labelled={label != null && label !== false ? "true" : undefined}
      style={{ "--ds-slider-part": part, ...style }}
    >
      {label != null && label !== false && (
        <div className="ds-slider-head">
          <label htmlFor={id} className="ds-slider-label">
            {label}
          </label>
          {readout}
        </div>
      )}
      <div className="ds-slider-row">
        <input
          id={id}
          ref={input}
          min={lo}
          max={hi}
          step={step}
          disabled={disabled}
          aria-valuetext={format ? say(now) : undefined}
          {...props}
          type="range"
          {...(controlled ? { value: now } : { defaultValue: initial.current })}
          className="ds-slider-input"
          onChange={(e) => {
            const n = num(e.target.value, lo);
            setOwn(n);
            onChange?.(n, e);
          }}
        />
        {(label == null || label === false) && readout}
      </div>
    </div>
  );
}

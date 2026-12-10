import { useRef } from "react";
import { cx } from "./cx.js";

const SIZES = {
  sm: { padding: "var(--segment-pad-sm, 4px 8px)",  font: "var(--type-segment-sm)" },
  md: { padding: "var(--segment-pad, 6px 12px)", font: "var(--type-segment)" },
};

const truncate = { display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

export function Segmented({ options, value, onChange, label, size = "md", className, style, onKeyDown: callerKeyDown, ...props }) {
  const refs = useRef([]);
  const current = options.findIndex((o) => o.value === value);
  // Roving tabindex, the same as Swatches: Tab lands on the chosen option (or
  // the first one when nothing is chosen), and the arrow keys move within the
  // group, choosing as they go, the way native radio buttons do.
  const tabStop = current >= 0 ? current : 0;

  const pick = (i) => {
    onChange(options[i].value);
    refs.current[i]?.focus();
  };

  const onKeyDown = (event) => {
    callerKeyDown?.(event);
    if (event.defaultPrevented) return;
    const at = Number(event.target.closest?.("[data-index]")?.dataset.index);
    const count = options.length;
    if (!Number.isInteger(at) || count === 0) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step) {
      // Right is forward in a left-to-right page and back in a right-to-left one.
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const dir = rtl && (event.key === "ArrowRight" || event.key === "ArrowLeft") ? -step : step;
      pick((at + dir + count) % count);
    } else if (event.key === "Home") {
      pick(0);
    } else if (event.key === "End") {
      pick(count - 1);
    } else {
      return;
    }
    event.preventDefault();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      {...props}
      onKeyDown={onKeyDown}
      className={cx("ds-segmented", className)}
      style={{
        display: "flex",
        gap: 2,
        padding: 2,
        boxSizing: "border-box",
        background: "var(--surface-alt)",
        borderRadius: "var(--radius-md)",
        ...style,
      }}
    >
      {options.map((opt, i) => {
        const active = i === current;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-index={i}
            tabIndex={i === tabStop ? 0 : -1}
            ref={(el) => (refs.current[i] = el)}
            onClick={() => onChange(opt.value)}
            className="ds-segment"
            style={{
              flex: 1,
              textAlign: "center",
              cursor: "pointer",
              // The thumb is inset inside the 2px-padded track, so its radius
              // has to come in from the track's by roughly that padding —
              // concentric, not the same number.
              borderRadius: 8,
              ...SIZES[size],
              ...(active
                ? { background: "var(--surface)", color: "var(--text-ink)", border: "1px solid var(--border)" }
                : { background: "transparent", color: "var(--text-muted)", border: "1px solid transparent" }),
            }}
          >
            <span style={truncate}>{opt.label}</span>
            {opt.sub && (
              <span style={{ ...truncate, font: "var(--type-segment-sub)", color: "var(--text-muted)" }}>{opt.sub}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

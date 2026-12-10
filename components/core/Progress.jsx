import { useId } from "react";
import { cx } from "./cx.js";

const TONES = {
  accent: "var(--accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
};

// How far along something is: an upload, an import, a quota. With a `value`
// the bar is filled that far; without one it's indeterminate, a band that
// travels the track, for work whose length isn't known. A Skeleton stands in
// for content that is loading; this is for a job the reader is waiting on.
export function Progress({
  value,
  max = 100,
  label,
  valueText,
  showValue = true,
  tone = "accent",
  size = "md",
  // Naming and describing belong to the bar, not to the box around it.
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  className,
  style,
  ...props
}) {
  const id = useId();
  const known = typeof value === "number" && Number.isFinite(value);
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const now = known ? Math.min(Math.max(value, 0), safeMax) : undefined;
  const pct = known ? (now / safeMax) * 100 : 0;
  // What's read out and shown: the caller's words ("3 of 12 files") or a
  // whole percentage.
  const text = valueText ?? (known ? `${Math.round(pct)}%` : undefined);
  const visible = label != null && label !== false && label !== "";
  const height = size === "sm" ? 4 : 6;

  return (
    <div {...props} className={cx("ds-progress", className)} style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, ...style }}>
      {(visible || (showValue && text)) && (
        <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)" }}>
          <span id={id} style={{ flex: 1, minWidth: 0, font: "var(--type-row-label)", color: "var(--text-ink)" }}>
            {visible ? label : null}
          </span>
          {showValue && text && (
            <span aria-hidden="true" style={{ flexShrink: 0, font: "var(--type-row-value)", color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>
              {text}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={ariaLabelledby ?? (visible ? id : undefined)}
        aria-label={visible || ariaLabelledby ? undefined : ariaLabel}
        aria-describedby={ariaDescribedby}
        aria-valuemin={known ? 0 : undefined}
        aria-valuemax={known ? safeMax : undefined}
        aria-valuenow={now}
        aria-valuetext={valueText}
        className="ds-progress-track"
        data-indeterminate={known ? undefined : "true"}
        style={{
          position: "relative",
          overflow: "hidden",
          height,
          borderRadius: "var(--radius-pill)",
        }}
      >
        <span
          // A new element when it changes kind, so the travelling band never
          // slides or shrinks into a value.
          key={known ? "value" : "busy"}
          className="ds-progress-fill"
          style={{
            display: "block",
            height: "100%",
            width: known ? `${pct}%` : undefined,
            borderRadius: "var(--radius-pill)",
            background: TONES[tone] ?? TONES.accent,
          }}
        />
      </div>
    </div>
  );
}

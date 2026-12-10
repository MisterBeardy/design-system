import { cx } from "./cx.js";

const TONES = {
  // The count that wants attention: unread, new, to do.
  accent: { background: "var(--accent)", color: "var(--on-accent)" },
  // A plain tally that isn't asking for anything.
  neutral: { background: "var(--text-ink)", color: "var(--bg)" },
  // Something is wrong and there are this many of it.
  danger: { background: "var(--danger)", color: "var(--on-danger)" },
};

// A small mark on something else: the number of unread on a tab, a dot on an
// icon that has news. A Chip is a word in the content ("PAID"); a Badge is a
// number or a dot riding on a control.
//
// With `children` it wraps them and sits on their top corner. Without, it is
// the mark alone, to place in a row yourself.
export function Badge({ count, max = 99, dot = false, showZero = false, tone = "accent", label, children, className, style, ...props }) {
  // "3" from an API counts as 3, so the zero and max rules still apply. Text
  // that isn't a number ("New") is shown as given.
  const n = typeof count === "number" ? count : typeof count === "string" && count.trim() !== "" ? Number(count) : null;
  const numeric = n != null && !Number.isNaN(n);
  const empty = count == null || (typeof count === "string" && count.trim() === "") || (typeof count === "number" && Number.isNaN(count));
  const hidden = !dot && (empty || (numeric && (n < 0 || (n === 0 && !showZero))));
  const text = dot ? null : numeric ? (n > max ? `${max}+` : String(n)) : count;
  const anchored = children != null && children !== false;

  const mark = hidden ? null : (
    <span
      {...(anchored ? null : props)}
      className={cx("ds-badge", !anchored && className)}
      data-dot={dot ? "true" : undefined}
      style={{
        boxSizing: "border-box",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        minWidth: dot ? 8 : 18,
        height: dot ? 8 : 18,
        padding: dot ? 0 : "0 5px",
        borderRadius: "var(--radius-pill)",
        font: "var(--type-chip)",
        fontVariantNumeric: "tabular-nums",
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...(TONES[tone] ?? TONES.accent),
        ...(anchored
          ? {
              position: "absolute",
              // Hung off the top corner by a fixed amount, not a transform,
              // so it lands on the left corner in a right-to-left layout.
              top: dot ? -3 : -8,
              insetInlineEnd: dot ? -3 : -8,
              // A ring of the page behind, so the mark reads as sitting on
              // the control rather than cut into it.
              boxShadow: "0 0 0 2px var(--badge-ring, var(--bg))",
              pointerEvents: "none",
            }
          : style),
      }}
    >
      {/* The number is for the eye; the label is what's read out. */}
      {/* dir: "99+" stays in that order inside a right-to-left page. It goes
          on the text, not the mark, or the mark would stop mirroring. */}
      {text != null && <span dir="ltr" aria-hidden={label ? "true" : undefined}>{text}</span>}
      {label && <span className="ds-visually-hidden">{label}</span>}
    </span>
  );

  if (!anchored) return mark;
  return (
    <span {...props} className={cx("ds-badge-anchor", className)} style={{ position: "relative", display: "inline-flex", ...style }}>
      {children}
      {mark}
    </span>
  );
}

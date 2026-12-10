import { cx } from "./cx.js";

const TONE_BG = {
  accent:  "var(--accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger:  "var(--danger)",
  info:    "var(--info)",
  neutral: "var(--text-muted)",
};

// The glyph on each tone's fill. White in the light theme, dark ink in the
// dark one, where every fill is too light for white.
const TONE_ON = {
  accent:  "var(--on-accent)",
  success: "var(--on-success)",
  warning: "var(--on-warning)",
  danger:  "var(--on-danger)",
  info:    "var(--on-info)",
  neutral: "var(--on-neutral)",
};

export function GlyphTile({ tone = "neutral", color, data, size, children, className, style, ...props }) {
  // Precedence: a raw `color`, then a palette slot (data={1…6}), then `tone`.
  // A palette slot brings a glyph colour for each theme (--on-data); a raw
  // colour is the consumer's own and isn't themed, so its glyph stays white.
  const background = color ?? (data ? `var(--data-${data})` : TONE_BG[tone]);
  const glyph = color ? "#fff" : data ? "var(--on-data)" : TONE_ON[tone];
  return (
    <span
      aria-hidden
      {...props}
      // ds-glyph-auto marks a tile at the token size: under
      // data-density="comfortable" the tile grows, and core.css grows the
      // glyph in it to match. A tile given its own `size` keeps its glyph.
      className={cx("ds-glyph", size == null && "ds-glyph-auto", className)}
      style={{
        display: "inline-flex",
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        width: size ?? "var(--glyph-size)",
        height: size ?? "var(--glyph-size)",
        borderRadius: "var(--radius-sm)",
        background,
        color: glyph,
        ...style,
      }}
    >
      {children}
    </span>
  );
}

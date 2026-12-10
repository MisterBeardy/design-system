export function Chip({ tone = "neutral", mono = true, children, style, ...props }) {
  const tones = {
    neutral: { background: "var(--surface-alt)", color: "var(--text-muted)" },
    accent:  { background: "var(--accent-soft)", color: "var(--accent-text)" },
    ink:     { background: "var(--text-ink)", color: "var(--bg)" },
    success: { background: "var(--success-soft)", color: "var(--success-text)" },
    warning: { background: "var(--warning-soft)", color: "var(--warning-text)" },
    danger:  { background: "var(--danger-soft)", color: "var(--danger-text)" },
    info:    { background: "var(--info-soft)", color: "var(--info-text)" },
  };
  return (
    <span
      {...props}
      style={{
        display: "inline-block",
        font: mono ? "var(--type-chip)" : "var(--type-chip-display)",
        letterSpacing: mono ? "var(--tracking-caps)" : "normal",
        borderRadius: "var(--radius-pill)",
        padding: "var(--chip-pad, 5px 12px)",
        ...tones[tone],
        ...style,
      }}
    >
      {children}
    </span>
  );
}

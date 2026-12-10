import { cx } from "./cx.js";

// The look is in core.css under .ds-chip, keyed on data-tone and data-mono.
export function Chip({ tone = "neutral", mono = true, children, className, ...props }) {
  return (
    <span {...props} className={cx("ds-chip", className)} data-tone={tone} data-mono={mono ? undefined : "false"}>
      {children}
    </span>
  );
}

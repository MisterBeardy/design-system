import { cx } from "./cx.js";

// The look is in core.css, keyed on data-variant and data-size, so a plain
// <button class="ds-button" data-variant="primary"> is the same button.
//
// Every variant carries a 1px border, transparent where it isn't drawn, so a
// primary and a secondary button side by side are the same height.
export function Button({ variant = "primary", size = "md", disabled = false, className, children, ...props }) {
  return (
    <button {...props} disabled={disabled} className={cx("ds-button", className)} data-variant={variant ?? ""} data-size={size ?? undefined}>
      {children}
    </button>
  );
}

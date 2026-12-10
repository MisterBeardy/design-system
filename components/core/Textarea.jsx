import { cx } from "./cx.js";

// A .ds-input with a looser line, left-aligned even in a row, that grows
// downward only. The look is in core.css.
export function Textarea({ disabled = false, bare = false, rows = 3, className, ...props }) {
  return <textarea rows={rows} {...props} disabled={disabled} className={cx("ds-input", "ds-textarea", className)} data-bare={bare ? "true" : undefined} />;
}

import { cx } from "./cx.js";

// The look is in core.css under .ds-input: boxed on its own, bare
// (data-bare) inside a Field, where the Group is the box.
export function Input({ disabled = false, bare = false, className, ...props }) {
  return <input {...props} disabled={disabled} className={cx("ds-input", className)} data-bare={bare ? "true" : undefined} />;
}

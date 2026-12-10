import { cx } from "./cx.js";

// The look is in core.css under .ds-card.
export function Card({ children, className, ...props }) {
  return (
    <div {...props} className={cx("ds-card", className)}>
      {children}
    </div>
  );
}

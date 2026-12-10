import { Children, isValidElement } from "react";
import { cx } from "./cx.js";
import { Icon } from "./Icon.jsx";

// The look is in core.css, keyed on data-variant and data-size, so a plain
// <button class="ds-button" data-variant="primary"> is the same button.
//
// Every variant carries a 1px border, transparent where it isn't drawn, so a
// primary and a secondary button side by side are the same height.
export function Button({ variant = "primary", size = "md", disabled = false, className, children, ...props }) {
  // An Icon beside a label joins the line of text (core.css). One on its own
  // has no line to join and stays a block, the size it has always been.
  const kids = Children.toArray(children);
  const iconOnly = kids.length === 1 && isValidElement(kids[0]) && kids[0].type === Icon;
  return (
    <button
      {...props}
      disabled={disabled}
      className={cx("ds-button", className)}
      data-variant={variant ?? ""}
      data-size={size ?? undefined}
      data-icon-only={iconOnly ? "" : props["data-icon-only"]}
    >
      {children}
    </button>
  );
}

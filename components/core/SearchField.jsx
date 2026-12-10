import { useEffect, useRef, useState } from "react";
import { cx } from "./cx.js";
import { Icon } from "./Icon.jsx";

// A box for narrowing what's on screen: the trips in a list, the rows of a
// table, the settings on a page. A magnifier at the start says what it is, a
// clear button appears once there is something to clear, and an optional
// count says how much is left.
//
// The box is the wrapper, not the input, so the icon, the count and the clear
// button sit beside the text instead of over it. core.css draws the focus
// ring on the wrapper while the input has keyboard focus.
export function SearchField({
  value,
  defaultValue,
  onChange,
  onClear,
  label,
  placeholder,
  count,
  size = "md",
  disabled = false,
  readOnly = false,
  // React 19 hands a function component its ref as a prop; pass it on to the
  // input along with our own.
  ref: outerRef,
  className,
  style,
  ...props
}) {
  const input = useRef(null);
  const setRef = (el) => {
    input.current = el;
    if (typeof outerRef === "function") outerRef(el);
    else if (outerRef) outerRef.current = el;
  };
  // When the caller doesn't hold the value, note whether there is any, so the
  // clear button knows when to show.
  const [typed, setTyped] = useState(defaultValue != null && defaultValue !== "");
  const controlled = value !== undefined;
  const filled = controlled ? value != null && value !== "" : typed;
  const sm = size === "sm";
  const counted = count != null && count !== "";

  // A form reset puts the starting text back without an input event.
  useEffect(() => {
    const form = input.current?.form;
    if (controlled || !form) return undefined;
    const onReset = () => setTimeout(() => setTyped(!!input.current?.value));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [controlled]);

  const clear = () => {
    const el = input.current;
    if (controlled) onChange?.("");
    else if (el) {
      // Emptied the way typing would empty it, so the form around it, and
      // any listener on the input, hears the change like any other.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    onClear?.();
    el?.focus();
  };

  return (
    <div
      className={cx("ds-search", className)}
      data-size={sm ? "sm" : undefined}
      data-disabled={disabled ? "true" : undefined}
      // A click anywhere in the box, the icon included, lands in the field.
      onMouseDown={(e) => {
        if (e.target === e.currentTarget || e.target.closest("svg, .ds-search-count")) {
          if (!e.target.closest("button")) {
            e.preventDefault();
            input.current?.focus();
          }
        }
      }}
      style={{
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        gap: sm ? 6 : 8,
        minWidth: 0,
        width: "100%",
        padding: sm ? "0 4px 0 10px" : "0 6px 0 13px",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        color: "var(--text-muted)",
        cursor: disabled ? "default" : "text",
        opacity: disabled ? 0.5 : undefined,
        ...style,
      }}
    >
      <Icon name="search" size={sm ? 14 : 16} />
      <input
        // "search" gets the search key on a phone keyboard and the right role.
        type="search"
        aria-label={label}
        placeholder={placeholder ?? label}
        {...props}
        ref={setRef}
        value={controlled ? value ?? "" : undefined}
        defaultValue={controlled ? undefined : defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(e) => {
          if (!controlled) setTyped(e.target.value !== "");
          onChange?.(e.target.value);
        }}
        className="ds-search-input"
        style={{
          flex: "1 1 0",
          minWidth: 0,
          width: "100%",
          margin: 0,
          padding: sm ? "7px 0" : "12px 0",
          // The type is in core.css, so it can be 16px on a touch screen.
          color: "var(--text-ink)",
          background: "transparent",
          border: "none",
          borderRadius: 0,
        }}
      />
      {/* A live region that is always in the page, so a new count is read out. */}
      <span
        role="status"
        className="ds-search-count"
        style={{ flexShrink: 0, font: "var(--type-row-value)", fontVariantNumeric: "tabular-nums", color: "var(--text-muted)", whiteSpace: "nowrap" }}
      >
        {counted ? count : null}
      </span>
      {filled && !disabled && !readOnly ? (
        <button
          type="button"
          aria-label="Clear"
          onClick={clear}
          className="ds-button ds-search-clear"
          style={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: sm ? 22 : 26,
            height: sm ? 22 : 26,
            padding: 0,
            border: "none",
            borderRadius: "var(--radius-sm)",
            background: "transparent",
            color: "var(--text-muted)",
            cursor: "pointer",
          }}
        >
          <Icon name="close" size={sm ? 12 : 14} />
        </button>
      ) : (
        // Holds the end padding when there is nothing to clear.
        <span aria-hidden="true" style={{ width: sm ? 2 : 4, flexShrink: 0 }} />
      )}
    </div>
  );
}

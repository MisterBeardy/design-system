import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx.js";
import { Icon } from "./Icon.jsx";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const WIDTHS = { sm: 400, md: 560 };

// What Tab can actually reach: not a hidden input, not something inside a
// collapsed or `hidden` part of the form.
const tabbable = (root) =>
  [...root.querySelectorAll(FOCUSABLE)].filter((el) => el.type !== "hidden" && el.getClientRects().length > 0);

// A Popover or a Toast sits above the dialog and keeps its own keys.
const above = (el) => !!el?.closest?.(".ds-popover, .ds-toast");

// Every open dialog, the top one last. Only the top one answers the keyboard,
// and the page is released only when the last one closes.
const stack = [];
let restoreBody = null;

function lockBody() {
  if (restoreBody) return;
  const { overflow, paddingRight } = document.body.style;
  // The scrollbar goes with the scrolling; pad by its width so the page
  // behind doesn't jump sideways.
  const bar = window.innerWidth - document.documentElement.clientWidth;
  document.body.style.overflow = "hidden";
  if (bar > 0) document.body.style.paddingRight = `calc(${getComputedStyle(document.body).paddingRight} + ${bar}px)`;
  restoreBody = () => {
    document.body.style.overflow = overflow;
    document.body.style.paddingRight = paddingRight;
    restoreBody = null;
  };
}

// A question or a short task that has to be finished or dismissed before
// anything else: confirm a delete, rename a thing, fill in four fields. It
// sits in the middle of the page and dims everything behind it, which is the
// difference from a Sheet: under a Sheet the page stays live and usable,
// under a Dialog it doesn't.
export function Dialog({
  open,
  onClose,
  title,
  label,
  actions,
  width = "sm",
  dismissible = true,
  children,
  className,
  style,
  ...props
}) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  const canDismiss = useRef(dismissible);
  canDismiss.current = dismissible;
  const titleId = useId();
  // Whether the press now in progress began on the dimmed page.
  const pressed = useRef(false);
  const overlaid = useRef(false);

  // Where focus was when it opened, read while rendering: by the time an
  // effect runs, an `autoFocus` inside the dialog has already taken it.
  const opener = useRef(null);
  const wasOpen = useRef(false);
  if (open && !wasOpen.current && typeof document !== "undefined") opener.current = document.activeElement;
  wasOpen.current = open;

  useEffect(() => {
    if (!open) return undefined;
    const me = {};
    stack.push(me);
    lockBody();

    // The first control of the content, or failing that the first action, so
    // a keyboard lands on what the dialog is for rather than on its close
    // button. `autoFocus` on a control inside wins: React has already put
    // focus there by the time this runs.
    const el = panel.current;
    if (el && !el.contains(document.activeElement)) {
      const items = tabbable(el);
      const first = items.find((item) => !item.hasAttribute("data-ds-close")) ?? items[0];
      (first ?? el).focus({ preventScroll: true });
    }

    // On the capture phase, and stopped here, so the key never reaches a
    // Sheet or another dialog underneath. A Popover or Toast above keeps its
    // own keys: this steps aside while focus is in one.
    const onKey = (e) => {
      if (stack[stack.length - 1] !== me || e.isComposing) return;
      if (above(document.activeElement)) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        if (canDismiss.current) close.current?.();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = tabbable(panel.current);
      const inside = panel.current.contains(document.activeElement);
      if (!items.length) {
        e.preventDefault();
        if (!inside) panel.current.focus({ preventScroll: true });
        return;
      }
      const [head, tail] = [items[0], items[items.length - 1]];
      // Focus that has fallen out (its control was removed or disabled) comes
      // back in rather than walking off into the page behind.
      if (!inside) {
        e.preventDefault();
        (e.shiftKey ? tail : head).focus();
      } else if (e.shiftKey && (document.activeElement === head || document.activeElement === panel.current)) {
        e.preventDefault();
        tail.focus();
      } else if (!e.shiftKey && document.activeElement === tail) {
        e.preventDefault();
        head.focus();
      }
    };
    // Whether a popover above had focus as the press began. Read here, ahead
    // of the popover's own listener (added later, so run later), because by
    // the time the backdrop hears the press the popover has closed.
    const onDown = () => {
      overlaid.current = above(document.activeElement);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);

    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
      stack.splice(stack.indexOf(me), 1);
      if (!stack.length) restoreBody?.();
      const back = opener.current;
      if (back && document.contains(back)) back.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ds-dialog-backdrop"
      // Closes on the click, and only one that began on the dimmed page: a
      // drag out of a field doesn't close it, nothing is left for the click
      // to land on underneath, and a press that is closing a popover above
      // closes only the popover.
      onPointerDown={(e) => {
        pressed.current = e.target === e.currentTarget && e.button === 0 && !overlaid.current;
      }}
      onClick={(e) => {
        const began = pressed.current;
        pressed.current = false;
        if (began && e.target === e.currentTarget && canDismiss.current) close.current?.();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--layer-dialog)",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "var(--space-4)",
        paddingBottom: "calc(var(--space-4) + env(safe-area-inset-bottom, 0px))",
        background: "var(--scrim)",
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={label == null && title != null ? titleId : undefined}
        aria-label={label}
        tabIndex={-1}
        ref={panel}
        {...props}
        className={cx("ds-dialog", className)}
        style={{
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          width: typeof width === "string" && WIDTHS[width] ? WIDTHS[width] : width,
          maxWidth: "100%",
          maxHeight: "100%",
          background: "var(--surface)",
          color: "var(--text-ink)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-popover)",
          ...style,
        }}
      >
        {(title != null || dismissible) && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "var(--space-2)",
              padding: "var(--space-4) var(--space-4) 0",
            }}
          >
            {title != null ? (
              <h2 id={titleId} style={{ flex: 1, minWidth: 0, margin: 0, font: "var(--type-subhead)", color: "var(--text-ink)" }}>
                {title}
              </h2>
            ) : (
              <span style={{ flex: 1 }} />
            )}
            {dismissible && (
              <button
                type="button"
                aria-label="Close"
                data-ds-close=""
                onClick={() => close.current?.()}
                className="ds-button"
                style={{
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 28,
                  height: 28,
                  margin: "-4px -6px 0 0",
                  padding: 0,
                  border: "none",
                  borderRadius: "var(--radius-sm)",
                  background: "transparent",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                }}
              >
                <Icon name="close" size={16} />
              </button>
            )}
          </div>
        )}
        <div
          className="ds-dialog-body"
          style={{
            flex: "1 1 auto",
            minHeight: 0,
            overflowY: "auto",
            padding: "var(--space-3) var(--space-4) var(--space-4)",
            font: "var(--type-body)",
            color: "var(--text-ink)",
          }}
        >
          {children}
        </div>
        {actions && (
          <div
            className="ds-dialog-actions"
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "flex-end",
              gap: "var(--space-2)",
              padding: "var(--space-3) var(--space-4)",
              borderTop: "var(--hairline) solid var(--border)",
            }}
          >
            {actions}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

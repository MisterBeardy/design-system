import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx.js";
import { Icon } from "./Icon.jsx";

const GAP = 6;
const EDGE = 8;
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// What type-ahead matches against: the label when it is plain text, or the
// item's `text` when the label is something drawn.
const textOf = (item) => (item.text ?? (typeof item.label === "string" ? item.label : "")).trim().toLowerCase();

// A list of actions that opens from a button: Edit, Duplicate, Delete. It is
// for doing things. Picking a value is a Select; a panel with controls in it
// is a Popover.
//
// The list is drawn on the body, fixed to the viewport, so a scrolling table
// or a card with clipped corners can't cut it off. All its styling is in
// core.css under .ds-menu.
export function Menu({
  trigger,
  items = [],
  onSelect,
  label,
  open: openProp,
  onOpenChange,
  placement = "bottom",
  align = "start",
  width,
  id: idProp,
  className,
  style,
  ...props
}) {
  const controlled = openProp !== undefined;
  const [own, setOwn] = useState(false);
  const open = controlled ? !!openProp : own;
  const autoId = useId();
  const id = idProp ?? autoId;
  const wrap = useRef(null);
  const list = useRef(null);
  const [pos, setPos] = useState(null);
  // Which end takes focus on opening: the last item after Arrow Up.
  const startAt = useRef("first");
  const typed = useRef({ text: "", at: 0 });
  const change = useRef(onOpenChange);
  change.current = onOpenChange;

  const setOpen = (next) => {
    if (!controlled) setOwn(next);
    if (next !== open) change.current?.(next);
  };
  const setOpenNow = useRef(setOpen);
  setOpenNow.current = setOpen;

  const opener = () => wrap.current?.querySelector(FOCUSABLE) ?? null;
  const entries = () => [...(list.current?.querySelectorAll('[role="menuitem"]') ?? [])];
  const closeTo = (focusOpener) => {
    // Focus goes back first, so whatever the action opens next (a Dialog)
    // sees the trigger as the place to return to.
    if (focusOpener) opener()?.focus({ preventScroll: true });
    setOpenNow.current(false);
  };

  // Under the trigger, or above it when there is no room; lined up with its
  // start edge, or its end edge; never off the viewport.
  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      startAt.current = "first";
      return undefined;
    }
    let frame = 0;
    const place = () => {
      const el = list.current;
      const t = wrap.current?.getBoundingClientRect();
      if (!el || !t) return;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const below = t.bottom + GAP;
      const above = t.top - GAP - h;
      const fitsBelow = below + h <= vh - EDGE;
      const fitsAbove = above >= EDGE;
      const up = placement === "top" ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove;
      const rtl = getComputedStyle(wrap.current).direction === "rtl";
      // "start" is the left edge, or the right one in a right-to-left page.
      const fromLeft = (align === "end") === rtl;
      const top = Math.max(EDGE, Math.min(up ? above : below, vh - h - EDGE));
      const left = Math.max(EDGE, Math.min(fromLeft ? t.left : t.right - w, vw - w - EDGE));
      setPos((p) => (p && p.top === top && p.left === left ? p : { top, left }));
    };
    const follow = (e) => {
      // The list scrolling inside itself doesn't move it.
      if (e?.type === "scroll" && list.current?.contains(e.target)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow, true);
    };
  }, [open, placement, align, width, items.length]);

  useEffect(() => {
    if (!open) return undefined;
    const all = entries();
    (startAt.current === "last" ? all[all.length - 1] : all[0])?.focus({ preventScroll: true });
    typed.current = { text: "", at: 0 };

    const onKey = (e) => {
      const el = list.current;
      if (!el) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeTo(true);
        return;
      }
      // Focus on the body means the item that had it was removed while the
      // menu was open: the keys still work, starting from the top.
      if (!el.contains(document.activeElement) && document.activeElement !== document.body) return;
      const all = entries();
      if (!all.length) return;
      // Letters typed in the last half second: Space is then part of a name
      // being typed ("Move to"), not the key that chooses.
      const typing = typed.current.text && Date.now() - typed.current.at <= 500;
      const at = all.indexOf(document.activeElement);
      const go = (i) => {
        e.preventDefault();
        all[(i + all.length) % all.length]?.focus();
      };
      if (e.key === "ArrowDown") go(at + 1);
      else if (e.key === "ArrowUp") go(at < 0 ? all.length - 1 : at - 1);
      else if (e.key === "Home" || e.key === "PageUp") go(0);
      else if (e.key === "End" || e.key === "PageDown") go(all.length - 1);
      else if (e.key === "Tab") {
        // Tab leaves the menu: focus goes to the trigger and the browser
        // then moves on from there, as if the menu had never been open.
        closeTo(true);
      } else if (e.key === " " && !typing && document.activeElement?.tagName === "A") {
        // A link takes Enter but not Space; a menu item takes both.
        e.preventDefault();
        document.activeElement.click();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && (e.key !== " " || typing)) {
        // Type-ahead: the letters typed within half a second, matched from
        // the item after the current one. One letter typed again steps
        // through the items that start with it.
        e.preventDefault();
        e.stopPropagation();
        const now = Date.now();
        const text = (typing ? typed.current.text : "") + e.key.toLowerCase();
        typed.current = { text, at: now };
        const same = [...text].every((c) => c === text[0]);
        const query = same ? text[0] : text;
        const from = same || text.length === 1 ? at + 1 : Math.max(at, 0);
        for (let n = 0; n < all.length; n += 1) {
          const i = (from + n) % all.length;
          if ((all[i].dataset.text ?? "").startsWith(query)) {
            all[i].focus();
            break;
          }
        }
      }
    };
    const onDown = (e) => {
      if (!wrap.current?.contains(e.target) && !list.current?.contains(e.target)) closeTo(false);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [open]);

  const choose = (item) => (e) => {
    if (item.disabled) {
      e.preventDefault();
      return;
    }
    closeTo(true);
    item.onSelect?.(e);
    onSelect?.(item.id, e);
  };

  const menu = (
    <div
      role="menu"
      id={id}
      aria-label={label}
      aria-orientation="vertical"
      ref={list}
      {...props}
      // ds-popover: a dialog underneath leaves the keys to whatever has this class.
      className={cx("ds-menu", "ds-popover", className)}
      style={{
        top: pos?.top ?? 0,
        left: pos?.left ?? 0,
        width,
        // Measured before it is placed, so it never flashes in the corner.
        // Not visibility:hidden, which would stop it taking focus on open.
        opacity: pos ? undefined : 0,
        pointerEvents: pos ? undefined : "none",
        ...style,
      }}
    >
      {items.map((item, i) => {
        if (!item) return null;
        if (item.separator) return <div key={item.id ?? `separator-${i}`} role="separator" className="ds-menu-separator" />;
        const Tag = item.href && !item.disabled ? "a" : "button";
        return (
          <Tag
            key={item.id ?? i}
            {...(Tag === "a" ? { href: item.href, target: item.target, rel: item.target === "_blank" ? "noreferrer" : undefined } : { type: "button" })}
            role="menuitem"
            tabIndex={-1}
            aria-disabled={item.disabled ? "true" : undefined}
            data-danger={item.danger ? "true" : undefined}
            data-text={textOf(item)}
            className="ds-menu-item"
            onClick={choose(item)}
            // One highlight, not two: the item under the mouse takes focus.
            onPointerMove={(e) => {
              if (e.pointerType === "mouse" && document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true });
            }}
          >
            {item.icon != null && (
              <span className="ds-menu-icon" aria-hidden="true">
                {typeof item.icon === "string" ? <Icon name={item.icon} size={16} /> : item.icon}
              </span>
            )}
            <span className="ds-menu-label">{item.label}</span>
            {item.hint != null && <span className="ds-menu-hint">{item.hint}</span>}
          </Tag>
        );
      })}
    </div>
  );

  const t = trigger?.props ?? {};
  return (
    <span ref={wrap} className="ds-menu-anchor" style={{ display: "inline-flex" }}>
      {trigger &&
        cloneElement(trigger, {
          "aria-haspopup": "menu",
          "aria-expanded": open ? true : undefined,
          "aria-controls": open ? id : undefined,
          onClick: (e) => {
            t.onClick?.(e);
            if (e.defaultPrevented) return;
            startAt.current = "first";
            setOpen(!open);
          },
          onKeyDown: (e) => {
            t.onKeyDown?.(e);
            if (e.defaultPrevented || open) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              startAt.current = e.key === "ArrowUp" ? "last" : "first";
              setOpen(true);
            }
          },
        })}
      {open && typeof document !== "undefined" && createPortal(menu, document.body)}
    </span>
  );
}

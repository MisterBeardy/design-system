import { Fragment, cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx.js";

const GAP = 6;
const EDGE = 8;
// A pause before the first tooltip, so they don't flicker up as the mouse
// crosses a toolbar. Once one has shown, the next comes straight away.
const WARM = 400;
// Long enough to carry the mouse across the gap onto the tooltip itself.
const LINGER = 120;

// One tooltip at a time, whichever opened last.
let current = null;
let lastHidden = 0;

// A short label that appears beside a control on hover and on keyboard focus:
// the name of an icon button, a shortcut, the full text of something cut
// short. It can't be reached on a touch screen, so it is never the only place
// a fact lives.
//
// The words are drawn on the body, fixed to the viewport, so nothing clips
// them. Their styling is in core.css under .ds-tooltip.
export function Tooltip({ content, children, placement = "top", delay = 500, id: idProp, className, style, onPointerEnter, onPointerLeave, ...props }) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const wrap = useRef(null);
  const tip = useRef(null);
  const timer = useRef(0);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const has = content != null && content !== false && content !== "";

  // This tooltip, as the module knows it: one object for its whole life,
  // holding the latest `hide`.
  const self = useRef(null);
  if (!self.current) self.current = { hide: null };

  const hide = () => {
    clearTimeout(timer.current);
    setOpen((was) => {
      if (was) lastHidden = Date.now();
      return false;
    });
    if (current === self.current) current = null;
  };
  self.current.hide = hide;

  const show = (wait) => {
    clearTimeout(timer.current);
    if (!has) return;
    const go = () => {
      if (current && current !== self.current) current.hide();
      current = self.current;
      setOpen(true);
    };
    // No wait when another tooltip is showing or has only just gone.
    const warm = (current && current !== self.current) || Date.now() - lastHidden <= WARM;
    if (wait > 0 && !warm) timer.current = setTimeout(go, wait);
    else go();
  };
  const hideSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => self.current.hide(), LINGER);
  };

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      if (current === self.current) current = null;
    },
    [],
  );

  // Nothing to say any more: close.
  useEffect(() => {
    if (!has && open) self.current.hide();
  }, [has, open]);

  // Centred over the control, or under it when there is no room above; never
  // off the viewport. It follows the control while the page scrolls, and goes
  // once the control has left the window.
  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return undefined;
    }
    let frame = 0;
    const place = () => {
      const el = tip.current;
      // The wrapper has no box of its own (display: contents).
      const t = (wrap.current?.firstElementChild ?? wrap.current)?.getBoundingClientRect();
      if (!el || !t) return;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      if (t.bottom < 0 || t.top > vh || t.right < 0 || t.left > vw) {
        self.current.hide();
        return;
      }
      // Measured from the corner, so being near an edge can't squeeze it.
      el.style.left = "0px";
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const above = t.top - GAP - h;
      const below = t.bottom + GAP;
      const fitsAbove = above >= EDGE;
      const fitsBelow = below + h <= vh - EDGE;
      const up = placement === "bottom" ? !fitsBelow && fitsAbove : fitsAbove || !fitsBelow;
      const left = Math.max(EDGE, Math.min(t.left + t.width / 2 - w / 2, vw - w - EDGE));
      const top = up ? above : below;
      el.style.left = `${left}px`;
      setPos((p) => (p && p.left === left && p.top === top ? p : { left, top }));
    };
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [open, placement, content]);

  useEffect(() => {
    if (!open) return undefined;
    // On the window, ahead of everything else, and it stops there: the first
    // Escape closes the tooltip and not the Popover or Sheet it is in.
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      self.current.hide();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  // When the tooltip says the same as the control's own name, reading it out
  // again adds nothing: it is then for the eye only.
  const child = isValidElement(children) && children.type !== Fragment ? children : null;
  const repeats = typeof content === "string" && child?.props?.["aria-label"] === content;
  const described = has && !!child && !repeats;
  const describedBy = [child?.props?.["aria-describedby"], described ? id : null].filter(Boolean).join(" ") || undefined;

  return (
    <span
      ref={wrap}
      className="ds-tooltip-anchor"
      // No box of its own: the control stays the flex or grid item it was.
      style={{ display: "contents" }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") show(delay);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") hideSoon();
      }}
      // Pressing the control is the end of wondering what it does.
      onPointerDown={hide}
      onFocus={(e) => {
        // The keyboard only: a click also focuses, and has just been handled.
        let keyboard = true;
        try {
          keyboard = e.target.matches(":focus-visible");
        } catch {
          // An old browser without :focus-visible shows it on every focus.
        }
        if (keyboard) show(0);
      }}
      onBlur={hide}
    >
      {child ? cloneElement(child, { "aria-describedby": describedBy }) : children}
      {/* What a screen reader reads as the description. Always there, so it
          is found without hovering; the drawn copy below is for the eye. */}
      {described && (
        <span id={id} role="tooltip" hidden>
          {content}
        </span>
      )}
      {open &&
        has &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-hidden="true"
            ref={tip}
            {...props}
            className={cx("ds-tooltip", className)}
            style={{
              top: pos?.top ?? 0,
              left: pos?.left ?? 0,
              // Measured before it is placed, so it never flashes in the corner.
              visibility: pos ? undefined : "hidden",
              ...style,
            }}
            // The mouse can move onto it without it going away.
            onPointerEnter={(e) => {
              clearTimeout(timer.current);
              onPointerEnter?.(e);
            }}
            onPointerLeave={(e) => {
              hideSoon();
              onPointerLeave?.(e);
            }}
          >
            {content}
          </div>,
          document.body,
        )}
    </span>
  );
}

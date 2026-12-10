import type { ElementType, HTMLAttributes, MouseEvent, ReactNode } from "react";

/**
 * One row inside a `Group`. One idea per row.
 *
 * @startingPoint section="Components" subtitle="Grouped list row" viewport="700x200"
 */
export interface RowProps extends Omit<HTMLAttributes<HTMLElement>, "onClick"> {
  /** A `GlyphTile`. Shifts the separator inset to the label's leading edge,
   *  following the tile's `size` if it has one. */
  glyph?: ReactNode;
  label: ReactNode;
  sub?: ReactNode;
  /** Right-aligned muted value, e.g. "250 mi". Mono, tabular. */
  value?: ReactNode;
  /** Right-aligned control — a `Switch`, a `Chip`, a button. Sits after `value`. */
  trailing?: ReactNode;
  chevron?: boolean;
  /** Let the label and sub-label wrap onto more lines. Default: one line each,
   *  ending in an ellipsis, with the full text in the element's `title`. Use it
   *  where the text can be long and there is no hover (a phone). */
  wrap?: boolean;
  /** The full description for a setting, kept out of the row until asked for.
   *  Puts an ⓘ button after the row's control; it opens this text under the row
   *  (`aria-expanded` / `aria-controls`). Keep a one-line `sub` for anything a
   *  person must not skim past ("One way, can't be undone"). Not for a row with
   *  `onClick` or `href`, which is already a button or a link: `help` is
   *  ignored there. */
  help?: ReactNode;
  /** Start with the help open. Default closed. */
  defaultHelpOpen?: boolean;
  /** Given, the row renders as a <button>; otherwise a <div>. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Given, the row is a link: an `<a href>`. Use it instead of wrapping the
   *  row in a link. With `disabled` the link loses its `href`: it is
   *  announced as a dimmed link and leaves the tab order. */
  href?: string;
  /** For a row with `href`. */
  target?: string;
  /** For a row with `href`. */
  rel?: string;
  /** The app's router link (`as={Link}` from next/link), used in place of
   *  `<a>` on a row with `href`; ignored without one. It is given `href`, `className`, `style`, the row's
   *  content and any other prop passed to the Row. A link that takes `to`
   *  rather than `href` needs a small wrapper that maps one to the other. */
  as?: ElementType;
  /** This row is the current one of a list of choices or places: tinted, and
   *  `aria-current` set ("page" on a link, "true" otherwise). Pass your own
   *  `aria-current` where "page" is wrong, as on a link that picks an option. */
  selected?: boolean;
  disabled?: boolean;
}

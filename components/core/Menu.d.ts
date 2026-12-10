import type { ReactNode, ReactElement, HTMLAttributes, SyntheticEvent } from "react";
import type { IconName } from "./iconNames";

export interface MenuAction {
  /** Passed to the menu's `onSelect`. Unique in the menu. */
  id: string;
  label: ReactNode;
  /** What typing a letter matches, when `label` isn't plain text. */
  text?: string;
  /** A name from the house set, or your own node, before the label. */
  icon?: IconName | ReactNode;
  /** Quiet text at the end of the item: a keyboard shortcut, a count. */
  hint?: ReactNode;
  /** An action that destroys something. Drawn in the danger colour; put it
   *  last, under a separator. */
  danger?: boolean;
  /** Still listed and still read out, but does nothing. */
  disabled?: boolean;
  /** Makes the item a link. */
  href?: string;
  target?: string;
  /** Called when this item is chosen, before the menu's `onSelect`. */
  onSelect?: (event: SyntheticEvent) => void;
}

export interface MenuSeparator {
  /** A line between groups of items. */
  separator: true;
  id?: string;
}

export type MenuItem = MenuAction | MenuSeparator | null | false | undefined;

/**
 * A list of actions that opens from a button: Edit, Duplicate, Delete. Arrow
 * keys move, letters jump, Enter chooses, Escape closes.
 *
 * @startingPoint section="Components" subtitle="Actions behind a button" viewport="700x320"
 */
export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** The list's id. The trigger's `aria-controls` follows it. */
  id?: string;
  /** The button that opens it. The menu adds its click and arrow-key
   *  handling, `aria-haspopup` and `aria-expanded`. */
  trigger: ReactElement;
  /** The actions, top to bottom. Empty entries (`cond && {...}`) are skipped. */
  items: MenuItem[];
  /** Called with the chosen item's `id`. The menu has already closed. */
  onSelect?: (id: string, event: SyntheticEvent) => void;
  /** Not shown; read by screen readers: "Invoice actions". Needed when the
   *  trigger is only an icon or doesn't say what the actions are for. */
  label?: string;
  /** Leave out and the menu opens and closes itself. Pass it to control it. */
  open?: boolean;
  /** Called when it opens or closes, controlled or not. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side. It flips when there isn't room. Default "bottom". */
  placement?: "bottom" | "top";
  /** Which edge of the trigger it lines up with. "end" for a trigger at the
   *  end of a row or a toolbar. It is kept on screen either way. */
  align?: "start" | "end";
  /** Width in px (or any CSS length). Default: as wide as its longest item,
   *  180px at least. */
  width?: number | string;
}

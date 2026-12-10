import type { ReactNode, ButtonHTMLAttributes } from "react";

/**
 * The primary clickable control. Five variants share one shape/radius/type
 * scale; only fill + accent usage changes.
 *
 * @startingPoint section="Components" subtitle="Primary / secondary / soft / ghost / danger" viewport="700x160"
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight. primary = solid accent fill. secondary = bordered surface.
   *  soft = accent-tinted fill (lower emphasis than primary). ghost = text-only.
   *  danger = solid danger fill, for the final step of a destructive action. */
  variant?: "primary" | "secondary" | "soft" | "ghost" | "danger";
  size?: "sm" | "md";
  children?: ReactNode;
}

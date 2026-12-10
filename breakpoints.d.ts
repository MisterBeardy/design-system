/** The widths at which a layout changes, in px. See guidelines/breakpoints.md. */
export declare const BREAKPOINTS: { readonly tablet: 720; readonly desktop: 1100 };
export type Breakpoint = keyof typeof BREAKPOINTS;
/** A media query for this width and wider, e.g. "(min-width: 720px)". */
export declare function up(name: Breakpoint): string;
/** A media query for narrower than this width, e.g. "(max-width: 719.98px)". */
export declare function below(name: Breakpoint): string;

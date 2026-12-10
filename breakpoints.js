// The widths at which a layout changes, shared by every app.
//
// CSS custom properties can't be used inside @media or @container, so a
// stylesheet writes the number (see guidelines/breakpoints.md for the two
// queries to copy). This file is for everything that isn't a stylesheet:
// matchMedia in a component, a Tailwind `screens` setting, a test that
// resizes the window. The same two numbers are in tokens/spacing.css as
// --bp-tablet and --bp-desktop, and `npm run check` fails if they differ.
//
//   phone     below 720px     one column, SideNav as a list
//   tablet    720px and up    the rail appears, popovers sit beside things
//   desktop   1100px and up   room for a second column beside the content
export const BREAKPOINTS = { tablet: 720, desktop: 1100 };

// "(min-width: 720px)": this width and wider.
export const up = (name) => `(min-width: ${BREAKPOINTS[name]}px)`;

// "(max-width: 719.98px)": narrower than this width. The .02 keeps the two
// queries from both matching at a fractional width (a zoomed browser reports
// widths like 719.5px).
export const below = (name) => `(max-width: ${BREAKPOINTS[name] - 0.02}px)`;

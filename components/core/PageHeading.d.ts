import type { ReactNode, HTMLAttributes } from "react";

/**
 * The title of a desktop page: its name at the left, one quiet line under
 * it, and the page's actions at the right.
 *
 * @startingPoint section="Chrome" subtitle="A desktop page's title and actions" viewport="900x160"
 */
export interface PageHeadingProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  /** One quieter line under the title: a count, a state, what the page is for. */
  sub?: ReactNode;
  /** The page's own actions, at the far end: the primary one last. */
  actions?: ReactNode;
  /** Which heading element the title renders as. 1 for the page's own title. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

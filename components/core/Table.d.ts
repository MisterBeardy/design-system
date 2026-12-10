import type { ReactNode, HTMLAttributes, ReactElement } from "react";

export interface TableColumn<Row = Record<string, unknown>> {
  /** The field of the row this column shows, and the column's React key. */
  key: string;
  /** The column heading. */
  label: ReactNode;
  /** A number, an amount, a date or a duration: right-aligned, in the mono
   *  face with tabular figures, and never wrapped. */
  numeric?: boolean;
  /** A short fixed thing that should stay on one line and take only the
   *  width it needs: a Chip, a code, initials. Text columns otherwise wrap,
   *  and keep room for a few words a line. */
  nowrap?: boolean;
  /** Override the alignment. Numeric columns are "end" already. */
  align?: "start" | "center" | "end";
  /** A CSS width for the column ("40%", 120). The rest share what is left.
   *  A text column never goes below 9em unless it is `nowrap`. */
  width?: number | string;
  /** What to show in the cell when it isn't just `row[key]`: a Chip, a
   *  formatted amount, a link. */
  render?: (row: Row, index: number) => ReactNode;
  /** This column names the row for screen readers. By default the first
   *  column does. */
  rowHeader?: boolean;
}

/**
 * Records compared across the same few fields. Reads down a column; scrolls
 * sideways in its own card when the columns don't fit.
 *
 * @startingPoint section="Components" subtitle="Data table" viewport="700x320"
 */
export interface TableProps<Row = Record<string, unknown>> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  columns: ReadonlyArray<TableColumn<Row>>;
  rows: ReadonlyArray<Row>;
  /** A field that is unique per row, or a function returning one. Without
   *  it the row's position is the key, which is only safe for a list that
   *  never reorders. */
  rowKey?: string | ((row: Row, index: number) => string | number);
  /** A heading above the card, as on a Group. Also the table's accessible
   *  name. */
  header?: ReactNode;
  /** Not shown; the accessible name, when there is no `header` or it isn't
   *  enough. Use this rather than `aria-label`, which lands on the box around
   *  the table. With neither, the table is named "Table". */
  label?: string;
  /** A note under the card: a total, the date range, where the data is from. */
  footer?: ReactNode;
  /** Tighter rows, for a table that is mostly numbers. */
  dense?: boolean;
  /** Shown in place of the rows when there are none. Default "Nothing to show". */
  empty?: ReactNode;
}

export declare function Table<Row = Record<string, unknown>>(props: TableProps<Row>): ReactElement;

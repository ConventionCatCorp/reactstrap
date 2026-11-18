import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  responsiveClass,
  themeClass,
  type CSSModule,
  type Breakpoint,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface TableOwnProps {
  /** Adds border to all sides of table */
  bordered?: boolean;
  /** Removes all borders */
  borderless?: boolean;
  /** Wraps the table (and its responsive wrapper) in a bordered, rounded `.table-card` */
  card?: boolean;
  /** Adds custom class name to component */
  className?: string;
  /** Theme color (`.theme-*`) */
  color?: ThemeColor | null;
  cssModule?: CSSModule;
  /** Render the table in the dark color mode (`data-bs-theme="dark"`) */
  dark?: boolean;
  /** Enables a hover state on the rows within `<tbody>` */
  hover?: boolean;
  innerRef?: Ref<any>;
  /** Responsive tables allow tables to be scrolled horizontally with ease; pass a breakpoint (e.g. `md`) to limit it (`md:table-responsive`) */
  responsive?: boolean | Breakpoint;
  /** Element wrapping the table when `responsive` is set */
  responsiveTag?: ElementType;
  /** Make tables more compact by cutting cell padding in half when setting size as sm. */
  size?: 'sm';
  /**
   * Stack rows as blocks (`.table-stacked`); a breakpoint (e.g. `md`) stacks only below it
   * (`md:table-stacked`). Breakpoint variants use container queries: the table needs an ancestor
   * with `.contains-inline`. Label cells with `data-cell`.
   */
  stacked?: boolean | Breakpoint;
  /** Adds zebra-striping to any table row within the `<tbody>` */
  striped?: boolean;
  /** Adds zebra-striping to table columns (`.table-striped-columns`) */
  stripedColumns?: boolean;
}

export type TableProps<T extends ElementType = 'table'> = TableOwnProps &
  PolymorphicExtras<TableOwnProps, T>;

function Table<T extends ElementType = 'table'>({
  className,
  cssModule,
  size,
  bordered,
  borderless,
  card,
  color,
  striped,
  stripedColumns,
  stacked,
  dark,
  hover,
  responsive,
  tag,
  responsiveTag: ResponsiveTag = 'div',
  innerRef,
  ref,
  ...attributes
}: TableProps<T>) {
  const classes = mapToCssModules(
    classNames(
      className,
      'table',
      themeClass(color),
      size && `table-${size}`,
      bordered && 'table-bordered',
      borderless && 'table-borderless',
      striped && 'table-striped',
      stripedColumns && 'table-striped-columns',
      hover && 'table-hover',
      stacked && responsiveClass(stacked, 'table-stacked'),
    ),
    cssModule,
  );

  const Tag: ElementType = tag ?? 'table';
  let table = (
    <Tag
      {...(dark ? { 'data-bs-theme': 'dark' } : {})}
      {...attributes}
      ref={innerRef ?? ref}
      className={classes}
    />
  );

  if (responsive) {
    table = (
      <ResponsiveTag
        className={mapToCssModules(
          responsiveClass(responsive, 'table-responsive'),
          cssModule,
        )}
      >
        {table}
      </ResponsiveTag>
    );
  }

  if (card) {
    table = (
      <div className={mapToCssModules('table-card', cssModule)}>{table}</div>
    );
  }

  return table;
}

export default Table;

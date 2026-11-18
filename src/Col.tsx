import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  breakpointName,
  isObject,
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

const colWidths = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];

/** Column span: a number of columns, `auto`, or a custom value. */
export type ColumnSize = number | 'auto' | (string & {});

export type ColumnProps =
  | ColumnSize
  | boolean
  | {
      size?: boolean | ColumnSize;
      offset?: string | number;
      order?: number | 'first' | 'last' | (string & {});
    };

/** Breakpoint column props shared by `Col`, `Placeholder` and `PlaceholderButton`. */
export interface ColumnSizeProps {
  xs?: ColumnProps;
  sm?: ColumnProps;
  md?: ColumnProps;
  lg?: ColumnProps;
  xl?: ColumnProps;
  /** Emits `2xl:` classes (JSX props can't start with a digit). */
  xxl?: ColumnProps;
  /** Custom breakpoint names; the first one is treated as the base breakpoint */
  widths?: string[];
}

export interface ColOwnProps extends ColumnSizeProps {
  className?: string;
  cssModule?: CSSModule;
}

export type ColProps<T extends ElementType = 'div'> = ColOwnProps &
  PolymorphicExtras<ColOwnProps, T>;

const getColumnSizeClass = (colSize: unknown) => {
  if (colSize === true || colSize === '') return 'col';
  return `col-${colSize}`;
};

/**
 * Strips breakpoint props from `attributes` (mutates it) and returns their classes in Bootstrap 6
 * prefix syntax: unprefixed for the first (base) width, `${bp}:col-6` / `${bp}:order-1` /
 * `${bp}:offset-2` for the others (`xxl` → `2xl:`).
 */
export const getColumnClasses = <T extends object>(
  modifiedAttributes: T,
  cssModule?: CSSModule,
  widths: string[] = colWidths,
) => {
  const attributes = modifiedAttributes as Record<string, any>;
  const colClasses: string[] = [];

  widths.forEach((colWidth, i) => {
    const columnProp = attributes[colWidth];
    delete attributes[colWidth];

    if (!columnProp && columnProp !== '') return;

    const prefix = i ? `${breakpointName(colWidth)}:` : '';

    if (isObject(columnProp)) {
      const { size, order, offset } = columnProp as Exclude<
        ColumnProps,
        string | boolean | number
      >;

      colClasses.push(
        mapToCssModules(
          classNames({
            [prefix + getColumnSizeClass(size)]: size || size === '',
            [`${prefix}order-${order}`]: order || order === 0,
            [`${prefix}offset-${offset}`]: offset || offset === 0,
          }),
          cssModule,
        ),
      );
    } else {
      colClasses.push(prefix + getColumnSizeClass(columnProp));
    }
  });

  return { colClasses, modifiedAttributes };
};

function Col<T extends ElementType = 'div'>({
  className,
  cssModule,
  widths = colWidths,
  tag,
  ...attributes
}: ColProps<T>) {
  const { modifiedAttributes, colClasses } = getColumnClasses(
    attributes,
    cssModule,
    widths,
  );

  if (!colClasses.length) {
    colClasses.push('col');
  }

  const classes = mapToCssModules(classNames(className, colClasses), cssModule);
  const Tag: ElementType = tag ?? 'div';

  return <Tag {...modifiedAttributes} className={classes} />;
}

export default Col;

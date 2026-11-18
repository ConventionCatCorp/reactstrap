import type { ElementType, ReactNode } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface BreadcrumbDividerOwnProps {
  /** Custom divider (text, icon); empty renders the default CSS chevron */
  children?: ReactNode;
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
}

export type BreadcrumbDividerProps<T extends ElementType = 'li'> =
  BreadcrumbDividerOwnProps & PolymorphicExtras<BreadcrumbDividerOwnProps, T>;

/** Separator between breadcrumb items (`li.breadcrumb-divider`, hidden from assistive tech). */
function BreadcrumbDivider<T extends ElementType = 'li'>({
  className,
  cssModule,
  tag,
  ...attributes
}: BreadcrumbDividerProps<T>) {
  const Tag: ElementType = tag ?? 'li';
  const classes = mapToCssModules(
    classNames(className, 'breadcrumb-divider'),
    cssModule,
  );

  return <Tag aria-hidden="true" {...attributes} className={classes} />;
}

export default BreadcrumbDivider;

import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface DrawerFooterOwnProps {
  /** Add custom class */
  className?: string;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
}

export type DrawerFooterProps<T extends ElementType = 'div'> =
  DrawerFooterOwnProps & PolymorphicExtras<DrawerFooterOwnProps, T>;

function DrawerFooter<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  ...attributes
}: DrawerFooterProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(className, 'drawer-footer'),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default DrawerFooter;

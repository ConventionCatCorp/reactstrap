import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface DrawerBodyOwnProps {
  /** Add custom class */
  className?: string;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
}

export type DrawerBodyProps<T extends ElementType = 'div'> =
  DrawerBodyOwnProps & PolymorphicExtras<DrawerBodyOwnProps, T>;

function DrawerBody<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  ...attributes
}: DrawerBodyProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(className, 'drawer-body'),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default DrawerBody;

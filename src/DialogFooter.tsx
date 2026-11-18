import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface DialogFooterOwnProps {
  /** Add custom class */
  className?: string;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
}

export type DialogFooterProps<T extends ElementType = 'div'> =
  DialogFooterOwnProps & PolymorphicExtras<DialogFooterOwnProps, T>;

function DialogFooter<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  ...attributes
}: DialogFooterProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(className, 'dialog-footer'),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default DialogFooter;

import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface DialogBodyOwnProps {
  /** Add custom class */
  className?: string;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
}

export type DialogBodyProps<T extends ElementType = 'div'> =
  DialogBodyOwnProps & PolymorphicExtras<DialogBodyOwnProps, T>;

function DialogBody<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  ...attributes
}: DialogBodyProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(className, 'dialog-body'),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default DialogBody;

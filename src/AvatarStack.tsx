import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';
import type { AvatarSize } from './Avatar';

export interface AvatarStackOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /** Size of the stacked avatars (`.avatar-stack-xs|sm|lg|xl`) */
  size?: AvatarSize;
}

export type AvatarStackProps<T extends ElementType = 'div'> =
  AvatarStackOwnProps & PolymorphicExtras<AvatarStackOwnProps, T>;

/** Overlapping row of `Avatar`s (`.avatar-stack`). */
function AvatarStack<T extends ElementType = 'div'>({
  className,
  cssModule,
  innerRef,
  ref,
  size,
  tag,
  ...attributes
}: AvatarStackProps<T>) {
  const classes = mapToCssModules(
    classNames(className, 'avatar-stack', size && `avatar-stack-${size}`),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'div';

  return <Tag {...attributes} className={classes} ref={innerRef ?? ref} />;
}

export default AvatarStack;

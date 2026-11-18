import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type BadgeVariant,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface BadgeOwnProps {
  /** Add custom class */
  className?: string;
  /** Theme color (`.theme-*`); `null` for the neutral look */
  color?: ThemeColor | null;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  /** Renders an `<a>` when `tag` is left as `span` */
  href?: string;
  innerRef?: Ref<any>;
  /** Add rounded corners to the Badge */
  pill?: boolean;
  /** Larger badge (`.badge-lg`) */
  size?: 'lg';
  /** Badge style: `solid` (default), `subtle` (`.badge-subtle`) or `outline` (`.badge-outline`) */
  variant?: BadgeVariant;
}

export type BadgeProps<T extends ElementType = 'span'> = BadgeOwnProps &
  PolymorphicExtras<BadgeOwnProps, T>;

function Badge<T extends ElementType = 'span'>({
  className,
  cssModule,
  color = 'secondary',
  innerRef,
  ref,
  pill = false,
  size,
  variant = 'solid',
  tag,
  href,
  ...attributes
}: BadgeProps<T>) {
  const classes = mapToCssModules(
    classNames(
      className,
      'badge',
      themeClass(color),
      variant !== 'solid' && `badge-${variant}`,
      size && `badge-${size}`,
      pill && 'rounded-pill',
    ),
    cssModule,
  );
  const Tag: ElementType = tag ?? (href ? 'a' : 'span');

  return (
    <Tag
      {...attributes}
      href={href}
      className={classes}
      ref={innerRef ?? ref}
    />
  );
}

export default Badge;

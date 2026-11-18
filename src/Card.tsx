import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface CardOwnProps {
  /** Toggles card padding using `.card-body` */
  body?: boolean;
  /** Add custom class */
  className?: string;
  /** Theme color (`.theme-*`) */
  color?: ThemeColor | null;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /** Render the card in the dark color mode (`data-bs-theme="dark"`) */
  inverse?: boolean;
  /** Horizontal card (`.card-row`); pair with `CardImg start`/`end` */
  row?: boolean;
  /** Card style: `subtle` (`.card-subtle`, themed subtle background) or `translucent` (`.card-translucent`) */
  variant?: 'subtle' | 'translucent';
}

export type CardProps<T extends ElementType = 'div'> = CardOwnProps &
  PolymorphicExtras<CardOwnProps, T>;

function Card<T extends ElementType = 'div'>({
  className,
  cssModule,
  color,
  body,
  inverse,
  row,
  variant,
  tag,
  innerRef,
  ref,
  ...attributes
}: CardProps<T>) {
  const classes = mapToCssModules(
    classNames(
      className,
      'card',
      themeClass(color),
      variant && `card-${variant}`,
      row && 'card-row',
      body && 'card-body',
    ),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'div';

  return (
    <Tag
      {...(inverse ? { 'data-bs-theme': 'dark' } : {})}
      {...attributes}
      className={classes}
      ref={innerRef ?? ref}
    />
  );
}

export default Card;

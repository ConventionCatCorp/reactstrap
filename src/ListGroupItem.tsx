import type { ElementType, MouseEvent } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface ListGroupItemOwnProps {
  /** Add action prop to give effects while hovering over element */
  readonly action?: boolean;
  /** Add active prop to make the current selection active */
  readonly active?: boolean;
  /** Add custom class */
  readonly className?: string;
  /** Change underlying component's CSS base class name */
  readonly cssModule?: CSSModule;
  /** Add background colour to the list item */
  readonly color?: ThemeColor;
  /** Make the list item appear disabled (also swallows clicks) */
  readonly disabled?: boolean;
  readonly href?: string;
  readonly onClick?: (e: MouseEvent<any>) => void;
}

export type ListGroupItemProps<T extends ElementType = 'li'> =
  ListGroupItemOwnProps & PolymorphicExtras<ListGroupItemOwnProps, T>;

const handleDisabledOnClick = (e: MouseEvent) => {
  e.preventDefault();
};

function ListGroupItem<T extends ElementType = 'li'>({
  className,
  cssModule,
  tag,
  active,
  disabled,
  action,
  color,
  onClick,
  ...attributes
}: ListGroupItemProps<T>) {
  const classes = mapToCssModules(
    classNames(
      className,
      active && 'active',
      disabled && 'disabled',
      action && 'list-group-item-action',
      color && `list-group-item-${color}`,
      'list-group-item',
    ),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'li';

  return (
    <Tag
      {...attributes}
      onClick={disabled ? handleDisabledOnClick : onClick}
      className={classes}
    />
  );
}

export default ListGroupItem;

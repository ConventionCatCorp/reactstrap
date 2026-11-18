import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface MenuHeaderOwnProps {
  className?: string;
  cssModule?: CSSModule;
}

/** Extra props are typed by `tag` (default `h6`). */
export type MenuHeaderProps<T extends ElementType = 'h6'> = MenuHeaderOwnProps &
  PolymorphicExtras<MenuHeaderOwnProps, T>;

/** Section heading inside a `MenuList` (`h6.menu-header`). */
function MenuHeader<T extends ElementType = 'h6'>({
  className,
  cssModule,
  tag,
  ...attributes
}: MenuHeaderProps<T>) {
  const Tag: ElementType = tag ?? 'h6';
  return (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(className, 'menu-header'),
        cssModule,
      )}
    />
  );
}

export default MenuHeader;

import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface MenuDividerOwnProps {
  className?: string;
  cssModule?: CSSModule;
}

/** Extra props are typed by `tag` (default `hr`). */
export type MenuDividerProps<T extends ElementType = 'hr'> =
  MenuDividerOwnProps & PolymorphicExtras<MenuDividerOwnProps, T>;

/** Separator inside a `MenuList` (`hr.menu-divider`). */
function MenuDivider<T extends ElementType = 'hr'>({
  className,
  cssModule,
  tag,
  ...attributes
}: MenuDividerProps<T>) {
  const Tag: ElementType = tag ?? 'hr';
  return (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(className, 'menu-divider'),
        cssModule,
      )}
    />
  );
}

export default MenuDivider;

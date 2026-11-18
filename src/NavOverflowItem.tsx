import type { ElementType, MouseEvent, ReactNode } from 'react';
import type { CSSModule, PolymorphicExtras } from './utils';

export interface NavOverflowItemOwnProps {
  /** Label of the link (in the nav and in the "More" menu). */
  children?: ReactNode;
  /** Never move this item into the "More" menu (`.nav-overflow-keep`). */
  keep?: boolean;
  /** Current page (`.active` on the link and the menu item). */
  active?: boolean;
  /** Not interactive (`.disabled` on the link and the menu item). */
  disabled?: boolean;
  href?: string;
  onClick?: (e: MouseEvent<any>) => void;
  /**
   * Menu content (`MenuItem`s…): the item becomes a menu toggle in the nav and a `Submenu` in the
   * "More" menu.
   */
  menu?: ReactNode;
  /** Class of the `.nav-link` in the nav (the menu item is a plain `.menu-item`). */
  className?: string;
  /** Class of the `li.nav-item`. */
  itemClassName?: string;
  cssModule?: CSSModule;
}

/** Extra props go to the link in both renders and are typed by `tag` (default `a`). */
export type NavOverflowItemProps<T extends ElementType = 'a'> =
  NavOverflowItemOwnProps & PolymorphicExtras<NavOverflowItemOwnProps, T>;

/**
 * One item of a `NavOverflow`. Renders nothing by itself: `NavOverflow` reads its props and renders
 * it twice, as a `NavItem`/`NavLink` in the nav and as a `MenuItem` (or `Submenu`) in the "More" menu.
 */
function NavOverflowItem<T extends ElementType = 'a'>(
  _props: NavOverflowItemProps<T>,
): null {
  return null;
}

export default NavOverflowItem;

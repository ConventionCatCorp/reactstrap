import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  responsiveClass,
  themeClass,
  type CSSModule,
  type Breakpoint,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface NavOwnProps {
  /** Tabs inside a card header (`.card-header-tabs`); only applies with `tabs` */
  card?: boolean;
  /** Add custom class */
  className?: string;
  /** Theme color for active links (`.theme-*`) */
  color?: ThemeColor | null;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /** fills the nav to extend to full available width */
  fill?: boolean;
  /** Change the horizontal alignment of your nav (`justify-content-${horizontal}`), e.g. `center`, `end` */
  horizontal?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  /** All horizontal space will be occupied by nav links, but unlike the `fill` above, every nav item will be the same width. */
  justified?: boolean;
  /** Add navbar for a full-height and lightweight navigation */
  navbar?: boolean;
  /** Make NavItems look like pills */
  pills?: boolean;
  /** Make NavItems look like tabs */
  tabs?: boolean;
  /** Underline the active link (`.nav-underline`) */
  underline?: boolean;
  /**
   * Stack your navigation by changing the flex item direction (`flex-column`); a breakpoint makes it
   * responsive (`md:flex-column`). With `pills`, `true` also adds `.nav-pills-vertical`.
   */
  vertical?: boolean | Breakpoint;
}

export type NavProps<T extends ElementType = 'ul'> = NavOwnProps &
  PolymorphicExtras<NavOwnProps, T>;

function Nav<T extends ElementType = 'ul'>({
  className,
  cssModule,
  tabs,
  pills,
  underline,
  vertical = false,
  horizontal,
  justified,
  fill,
  navbar,
  card,
  color,
  tag,
  ...attributes
}: NavProps<T>) {
  const Tag: ElementType = tag ?? 'ul';
  const classes = mapToCssModules(
    classNames(
      className,
      navbar ? 'navbar-nav' : 'nav',
      themeClass(color),
      horizontal && `justify-content-${horizontal}`,
      vertical && responsiveClass(vertical, 'flex-column'),
      {
        'nav-tabs': tabs,
        'card-header-tabs': card && tabs,
        'nav-pills': pills,
        'nav-pills-vertical': pills && vertical === true,
        'nav-underline': underline,
        'nav-justified': justified,
        'nav-fill': fill,
      },
    ),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default Nav;

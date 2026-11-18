import type { ElementType, ReactNode } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  responsiveClass,
  type CSSModule,
  type Breakpoint,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';
import { NavbarContext } from './NavbarContext';

const navbarContext = { inNavbar: true };

export interface NavbarOwnProps {
  children?: ReactNode;
  /** Add custom class */
  className?: string;
  /** Background color (`bg-${color}`) */
  color?: ThemeColor;
  /** Inner container: `true` (`.container`), `'fluid'` (default), or a breakpoint (`md:container`). */
  container?: boolean | 'fluid' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'xxl';
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /**
   * Breakpoint from which the navbar expands (`md:navbar-expand`; `true` = always). Breakpoint variants
   * use container queries.
   */
  expand?: boolean | Breakpoint;
  /** Make the navbar fixed (`fixed-${fixed}`), e.g. `top`, `bottom` */
  fixed?: 'top' | 'bottom';
  /** Use `position: sticky` (`sticky-${sticky}`), e.g. `top` */
  sticky?: 'top' | 'bottom';
}

export type NavbarProps<T extends ElementType = 'nav'> = NavbarOwnProps &
  PolymorphicExtras<NavbarOwnProps, T>;

function Navbar<T extends ElementType = 'nav'>({
  expand = false,
  className,
  cssModule,
  fixed,
  sticky,
  color,
  container = 'fluid',
  tag,
  children,
  ...attributes
}: NavbarProps<T>) {
  const Tag: ElementType = tag ?? 'nav';
  const classes = mapToCssModules(
    classNames(
      className,
      'navbar',
      expand && responsiveClass(expand, 'navbar-expand'),
      {
        [`bg-${color}`]: color,
        [`fixed-${fixed}`]: fixed,
        [`sticky-${sticky}`]: sticky,
      },
    ),
    cssModule,
  );

  return (
    <NavbarContext.Provider value={navbarContext}>
      <Tag {...attributes} className={classes}>
        {container ? (
          <div
            className={
              container === true
                ? 'container'
                : container === 'fluid'
                  ? 'container-fluid'
                  : responsiveClass(container, 'container')
            }
          >
            {children}
          </div>
        ) : (
          children
        )}
      </Tag>
    </NavbarContext.Provider>
  );
}

export default Navbar;

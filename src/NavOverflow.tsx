import {
  Children,
  Fragment,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import type { Strategy } from '@floating-ui/react-dom';
import Menu from './Menu';
import type { MenuPlacement } from './MenuContext';
import MenuItem from './MenuItem';
import MenuList, { type MenuListOwnProps } from './MenuList';
import MenuToggle from './MenuToggle';
import Nav, { type NavOwnProps } from './Nav';
import NavItem from './NavItem';
import NavLink from './NavLink';
import type { NavOverflowItemProps } from './NavOverflowItem';
import Submenu from './Submenu';
import UncontrolledMenu from './UncontrolledMenu';
import { assignRef } from './menuUtils';
import {
  breakpointName,
  mapToCssModules,
  type Breakpoint,
  type CSSModule,
} from './utils';

/** What `onOverflow` reports. */
export interface NavOverflowInfo {
  /** Items in the "More" menu. */
  overflowCount: number;
  /** Items left in the nav. */
  visibleCount: number;
}

export interface NavOverflowProps extends HTMLAttributes<HTMLDivElement> {
  /** `NavOverflowItem`s. */
  children?: ReactNode;
  /** Class of the `.nav-overflow` wrapper. */
  className?: string;
  cssModule?: CSSModule;
  /** Props for the `Nav` (`pills`, `tabs`, `underline`, `className`…). */
  navProps?: NavOwnProps & HTMLAttributes<HTMLUListElement>;
  /** Text of the "More" toggle; `false` renders the icon only. @default 'More' */
  moreText?: ReactNode | false;
  /** Accessible name of an icon-only toggle (`moreText={false}`). @default 'More' */
  moreLabel?: string;
  /** Icon of the "More" toggle (`.nav-overflow-icon`); `null` for none. @default three dots */
  moreIcon?: ReactNode;
  /** Icon before or after the text. @default 'start' */
  iconPlacement?: 'start' | 'end';
  /** Where the "More" menu floats. @default 'bottom-end' */
  menuPlacement?: MenuPlacement;
  /** Floating UI strategy of the "More" menu. */
  menuStrategy?: Strategy;
  /** Extra props for the "More" `MenuList`. */
  menuProps?: Omit<MenuListOwnProps, 'children' | 'strategy'> &
    HTMLAttributes<HTMLElement>;
  /** Keep at least this many items in the nav (the rest overflow when space runs out). @default 0 */
  threshold?: number;
  /**
   * Move every item (except `keep` ones) into the menu while the wrapper is narrower than this:
   * px, or a breakpoint name read from `--bs-breakpoint-{name}`. @default 0
   */
  collapseBelow?: number | Breakpoint;
  /** Called when the set of overflowed items changes. */
  onOverflow?: (info: NavOverflowInfo) => void;
  innerRef?: Ref<HTMLDivElement>;
  ref?: Ref<HTMLDivElement>;
}

const dotsIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="currentColor"
    viewBox="0 0 16 16"
  >
    <path d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3" />
  </svg>
);

function resolveCollapseBelow(value: number | string): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const css = getComputedStyle(document.documentElement).getPropertyValue(
    `--bs-breakpoint-${breakpointName(value)}`,
  );
  return Number.parseFloat(css) || 0;
}

/** Indices whose `keep` flag equals `value`. */
function candidatesOf(keep: boolean[], value: boolean) {
  return keep.flatMap((k, i) => (k === value ? [i] : []));
}

function sameList(a: number[], b: number[]) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

interface Item {
  key: string;
  props: NavOverflowItemProps<ElementType>;
}

/** Item elements, with fragments flattened (keys prefixed so they stay unique). */
function collectItems(children: ReactNode, prefix = ''): Item[] {
  const items: Item[] = [];
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue;
    const key = `${prefix}${child.key ?? ''}`;
    if (child.type === Fragment) {
      const nested = (child.props as { children?: ReactNode }).children;
      items.push(...collectItems(nested, `${key}/`));
    } else {
      const el = child as ReactElement<NavOverflowItemProps<ElementType>>;
      items.push({ key, props: el.props });
    }
  }
  return items;
}

/**
 * Nav that moves the items that don't fit into a "More" menu (Bootstrap 6 `nav-overflow.js`).
 * Each `NavOverflowItem` renders in the nav (`[data-bs-nav-overflow]` hides it once overflowed) and,
 * when overflowed, as a menu item; the wrapper's size is watched with a `ResizeObserver`.
 */
function NavOverflow({
  children,
  className,
  cssModule,
  navProps,
  moreText = 'More',
  moreLabel = 'More',
  moreIcon = dotsIcon,
  iconPlacement = 'start',
  menuPlacement = 'bottom-end',
  menuStrategy,
  menuProps,
  threshold = 0,
  collapseBelow = 0,
  onOverflow,
  innerRef,
  ref,
  ...attributes
}: NavOverflowProps) {
  const items = collectItems(children);
  const [overflow, setOverflow] = useState<number[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLUListElement | null>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const toggleItemRef = useRef<HTMLLIElement | null>(null);
  const lastReported = useRef<number[]>([]);
  const current = useRef(overflow);

  const measure = () => {
    const wrapper = wrapperRef.current;
    const nav = navRef.current;
    if (!wrapper || !nav) return;
    const lis = itemRefs.current.slice(0, items.length);
    const keep = items.map((el) => !!el.props.keep);

    // Measure with everything shown, then put the rendered state back before the browser paints.
    const saved = lis.map((li) => li?.getAttribute('data-bs-nav-overflow'));
    for (const li of lis) li?.removeAttribute('data-bs-nav-overflow');
    const toggleLi = toggleItemRef.current;
    const toggleHidden = !!toggleLi?.classList.contains('d-none');
    toggleLi?.classList.remove('d-none');

    const style = getComputedStyle(wrapper);
    const available =
      wrapper.clientWidth -
      (Number.parseFloat(style.paddingInlineStart) || 0) -
      (Number.parseFloat(style.paddingInlineEnd) || 0);
    const candidates = candidatesOf(keep, false);
    const collapse = resolveCollapseBelow(collapseBelow);

    let next: number[];
    if (collapse > 0 && available < collapse) {
      next = candidates;
    } else {
      const gap = Number.parseFloat(getComputedStyle(nav).columnGap) || 0;
      // Each width counts the gap after its item; the last visible item has none, so the space
      // gets that one gap back.
      const width = (i: number) => (lis[i]?.offsetWidth ?? 0) + gap;
      const widthOf = (indices: number[]) =>
        indices.reduce((sum, i) => sum + width(i), 0);
      const keepWidth = widthOf(candidatesOf(keep, true));
      const space = available - keepWidth + gap;
      next = [];
      // A pixel of slack for sub-pixel rounding. When every item fits, the toggle stays hidden
      // and takes no room.
      if (widthOf(candidates) > space + 1) {
        const toggleWidth = toggleLi ? toggleLi.offsetWidth + gap : 0;
        const limit = space - toggleWidth;
        let used = 0;
        for (const i of candidates) {
          used += width(i);
          if (used > limit + 1) next.push(i);
        }
        if (
          items.length - next.length < threshold &&
          items.length > threshold
        ) {
          next = candidates.filter((i) => i >= threshold);
        }
      }
    }

    lis.forEach((li, i) => {
      if (saved[i] != null) li?.setAttribute('data-bs-nav-overflow', saved[i]);
    });
    if (toggleHidden) toggleLi?.classList.add('d-none');

    if (!sameList(current.current, next)) {
      current.current = next;
      setOverflow(next);
      setMenuOpen(false);
    }
    setInitialized(true);
  };
  const measureRef = useRef(measure);
  useLayoutEffect(() => {
    measureRef.current = measure;
    current.current = overflow;
    measure();
  });

  // Observe the wrapper, never the nav: collapsing items changes the nav's width.
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;
    const run = () => measureRef.current();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', run);
      return () => window.removeEventListener('resize', run);
    }
    const observer = new ResizeObserver(run);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (sameList(lastReported.current, overflow)) return;
    lastReported.current = overflow;
    onOverflow?.({
      overflowCount: overflow.length,
      visibleCount: items.length - overflow.length,
    });
  });

  const setWrapper = (el: HTMLDivElement | null) => {
    wrapperRef.current = el;
    assignRef(innerRef ?? ref, el);
  };

  const icon = moreIcon != null && (
    <span
      className={mapToCssModules('nav-overflow-icon', cssModule)}
      aria-hidden="true"
    >
      {moreIcon}
    </span>
  );
  const text = moreText !== false && (
    <span className={mapToCssModules('nav-overflow-text', cssModule)}>
      {moreText}
    </span>
  );

  return (
    <div
      {...attributes}
      ref={setWrapper}
      className={mapToCssModules(
        classNames(className, 'nav-overflow', {
          'nav-overflow-initialized': initialized,
        }),
        cssModule,
      )}
    >
      <Nav cssModule={cssModule} {...navProps} ref={navRef}>
        {items.map((el, i) => {
          const {
            children: label,
            keep,
            active,
            disabled,
            menu,
            className: linkClassName,
            itemClassName,
            ...link
          } = el.props;
          const overflowed = overflow.includes(i);
          return (
            <NavItem
              key={el.key}
              ref={(li: HTMLElement | null) => {
                itemRefs.current[i] = li;
              }}
              cssModule={cssModule}
              className={classNames(itemClassName, {
                'nav-overflow-keep': keep,
              })}
              data-bs-nav-overflow={overflowed ? 'true' : undefined}
            >
              {menu ? (
                // Remounted when it moves, so a menu left open closes.
                <UncontrolledMenu key={overflowed ? 'menu' : 'nav'}>
                  <MenuToggle
                    nav
                    {...link}
                    cssModule={cssModule}
                    disabled={disabled}
                    className={classNames(linkClassName, { active })}
                  >
                    {label}
                  </MenuToggle>
                  <MenuList>{menu}</MenuList>
                </UncontrolledMenu>
              ) : (
                <NavLink
                  {...link}
                  cssModule={cssModule}
                  active={active}
                  disabled={disabled}
                  className={linkClassName}
                >
                  {label}
                </NavLink>
              )}
            </NavItem>
          );
        })}
        <NavItem
          ref={toggleItemRef}
          cssModule={cssModule}
          className={classNames('nav-overflow-item', {
            'd-none': overflow.length === 0,
          })}
        >
          <Menu
            isOpen={menuOpen}
            toggle={() => setMenuOpen((open) => !open)}
            placement={menuPlacement}
          >
            <MenuToggle
              tag="button"
              type="button"
              cssModule={cssModule}
              className="nav-link nav-overflow-toggle"
              aria-label={moreText === false ? moreLabel : undefined}
            >
              {iconPlacement === 'end' ? text : icon}
              {iconPlacement === 'end' ? icon : text}
            </MenuToggle>
            <MenuList
              {...menuProps}
              strategy={menuStrategy}
              className={classNames(menuProps?.className, 'nav-overflow-menu')}
            >
              {overflow.map((i) => {
                const el = items[i];
                if (!el) return null;
                const {
                  children: label,
                  keep: _keep,
                  active,
                  disabled,
                  menu,
                  className: _className,
                  itemClassName: _itemClassName,
                  ...link
                } = el.props;
                return menu ? (
                  <Submenu
                    key={el.key}
                    label={label}
                    disabled={disabled}
                    itemProps={{ active }}
                  >
                    {menu}
                  </Submenu>
                ) : (
                  <MenuItem
                    key={el.key}
                    {...link}
                    active={active}
                    disabled={disabled}
                  >
                    {label}
                  </MenuItem>
                );
              })}
            </MenuList>
          </Menu>
        </NavItem>
      </Nav>
    </div>
  );
}

export default NavOverflow;

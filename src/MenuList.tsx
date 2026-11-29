import {
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import {
  autoUpdate,
  flip as flipMiddleware,
  limitShift,
  offset,
  shift,
  size,
  useFloating,
  type Middleware,
  type SizeOptions,
  type Strategy,
} from '@floating-ui/react-dom';
import { mergeMiddleware, type FloatingMiddleware } from './FloatingContent';
import {
  MenuContext,
  SubmenuListContext,
  type SubmenuListContextValue,
} from './MenuContext';
import { InputGroupContext } from './InputGroupContext';
import { usePresence } from './hooks';
import {
  assignRef,
  fallbackPlacements,
  isRTL,
  resolvePlacement,
  STACKED_SUBMENU_QUERY,
  useMediaQuery,
} from './menuUtils';
import {
  getTarget,
  mapToCssModules,
  resolveContainer,
  type CSSModule,
  type PolymorphicExtras,
  type Target,
} from './utils';

export interface MenuListOwnProps {
  children?: ReactNode;
  className?: string;
  cssModule?: CSSModule;
  /** Translucent, blurred background (`.menu-translucent`). */
  translucent?: boolean;
  /** Cap the height at 80dvh and scroll (`.menu-scrollable`). */
  scrollable?: boolean;
  /** Flip to the opposite side when there isn't enough space. @default true */
  flip?: boolean;
  /**
   * Extra Floating UI middleware, run after the defaults (`offset`, `flip`, `shift`, and `size` on
   * the root list); a same-named one replaces that default in place.
   */
  middleware?: FloatingMiddleware[];
  /**
   * Keep the list (and its children) mounted while closed; it's hidden by the missing `.show`.
   * Otherwise it unmounts once its exit transition ends.
   */
  persist?: boolean;
  strategy?: Strategy;
  /** Portal the list into this element (`body` inside an open `<dialog>` uses the dialog). */
  container?: Target;
  /** Reposition on clicks inside the list (e.g. when an item changes its size). */
  updateOnSelect?: boolean;
  /** Called once the list is open and its enter transition ended. */
  onOpened?: () => void;
  /** Called once the list is closed and its exit transition ended. */
  onClosed?: () => void;
  innerRef?: Ref<HTMLElement>;
}

/** Extra props are typed by `tag` (default `div`). */
export type MenuListProps<T extends ElementType = 'div'> = MenuListOwnProps &
  PolymorphicExtras<MenuListOwnProps, T>;

const noInputGroup = {};

type SizeState = Parameters<NonNullable<SizeOptions['apply']>>[0];

/** The `div.menu` of a `Menu`, floating against the `MenuToggle` (`data-bs-placement`). */
function MenuList<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  translucent,
  scrollable,
  flip = true,
  middleware = [],
  persist,
  strategy,
  container,
  updateOnSelect,
  onOpened,
  onClosed,
  innerRef,
  ref,
  style,
  onClick,
  onFocus,
  onKeyDown,
  children,
  ...attrs
}: MenuListProps<T>) {
  const context = useContext(MenuContext);
  const {
    isOpen = false,
    inNavbar,
    reference = null,
    submenu,
    registerMenu,
  } = context;
  const nodeRef = useRef<HTMLElement | null>(null);
  const { mounted, closing } = usePresence(isOpen, nodeRef, {
    unmountOnExit: !persist,
    onEntered: onOpened,
    onExited: onClosed,
  });

  // One open submenu per list; closing the list closes them all.
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  if (!isOpen && openSubmenu !== null) setOpenSubmenu(null);
  const submenus = useRef(new Map<string, HTMLElement>());
  const registerSubmenu = useCallback((id: string, el: HTMLElement) => {
    submenus.current.set(id, el);
    return () => {
      submenus.current.delete(id);
    };
  }, []);
  const submenuValue = useMemo<SubmenuListContextValue>(
    () => ({ openSubmenu, setOpenSubmenu, registerSubmenu }),
    [openSubmenu, registerSubmenu],
  );

  // Stacked submenus (Bootstrap 6 `_usesStackedSubmenus`): below `sm`, or when the root list
  // scrolls (`data-bs-menu-stacked`). Nested lists inherit the root's value through the context.
  const narrow = useMediaQuery(STACKED_SUBMENU_QUERY);
  const [scrolls, setScrolls] = useState(false);
  const stacked = submenu ? !!context.stacked : narrow || scrolls;
  const layout = useRef({ isOpen, openSubmenu, stacked, scrolls });
  useLayoutEffect(() => {
    layout.current = { isOpen, openSubmenu, stacked, scrolls };
  });

  // Root list only: flag a list that overflows its available height (`data-bs-menu-constrained`,
  // CSS lets it scroll) and a list that scrolls (`data-bs-menu-stacked`, CSS stacks submenus).
  const syncLayout = useCallback(
    (open: string | null) => {
      const el = nodeRef.current;
      if (!el || submenu) return;
      const overflows = el.scrollHeight > el.clientHeight;
      if (open === null) {
        el.toggleAttribute('data-bs-menu-constrained', overflows);
      } else if (layout.current.stacked && overflows) {
        // An open stacked panel can need more room than its parent.
        el.setAttribute('data-bs-menu-constrained', '');
      }
      const { overflowX, overflowY } = getComputedStyle(el);
      const scrolling = [overflowX, overflowY].some(
        (v) => !!v && v !== 'visible',
      );
      el.toggleAttribute('data-bs-menu-stacked', scrolling);
      // Also runs from Floating UI's `size`: only re-render on a change.
      if (scrolling !== layout.current.scrolls) {
        layout.current.scrolls = scrolling;
        setScrolls(scrolling);
      }
    },
    [submenu],
  );

  // Measure on open and when a submenu opens or closes; clean up once closed (`persist`). A stale
  // `scrolls` while closed is harmless (no submenu is open) and re-measured on the next open.
  useLayoutEffect(() => {
    const el = nodeRef.current;
    if (submenu || !el) return;
    if (isOpen) {
      syncLayout(openSubmenu);
    } else if (!closing) {
      el.style.removeProperty('--bs-menu-available-width');
      el.style.removeProperty('--bs-menu-available-height');
      el.removeAttribute('data-bs-menu-constrained');
      el.removeAttribute('data-bs-menu-stacked');
    }
  }, [submenu, isOpen, closing, openSubmenu, syncLayout]);

  // Floating UI `size`: long menus wrap and scroll within the available space (CSS reads the
  // custom properties).
  const applySize = useCallback(
    ({ availableWidth, availableHeight, elements }: SizeState) => {
      const el = nodeRef.current;
      if (
        !el ||
        el !== elements.floating ||
        !layout.current.isOpen ||
        getComputedStyle(el).position === 'static'
      ) {
        return;
      }
      el.style.setProperty(
        '--bs-menu-available-width',
        `${Math.max(0, Math.floor(availableWidth))}px`,
      );
      el.style.setProperty(
        '--bs-menu-available-height',
        `${Math.max(0, Math.floor(availableHeight))}px`,
      );
      syncLayout(layout.current.openSubmenu);
    },
    [syncLayout],
  );
  // `apply` only runs while positioning, never during render.
  const sizeMiddleware = useMemo<Middleware>(
    () => ({
      name: 'size',
      // Same shape as `@floating-ui/react-dom` middleware (`[options, deps]`).
      options: [{ apply: applySize }],
      fn: (state) => size({ apply: applySize }).fn(state),
    }),
    [applySize],
  );

  const floats = !inNavbar && (isOpen || closing);
  const placement = resolvePlacement(
    submenu ? 'end-start' : context.placement,
    isRTL(reference),
  );
  const slots: [string, FloatingMiddleware][] = submenu
    ? [
        ['offset', offset({ mainAxis: 0, crossAxis: -4 })],
        [
          'flip',
          flip &&
            flipMiddleware({
              fallbackPlacements: (
                ['start-start', 'end-end', 'start-end'] as const
              ).map((p) => resolvePlacement(p, isRTL(reference))),
            }),
        ],
        ['shift', shift({ padding: 8 })],
      ]
    : [
        ['offset', offset(2)],
        [
          'flip',
          flip &&
            flipMiddleware({
              fallbackPlacements: fallbackPlacements(placement),
            }),
        ],
        ['shift', shift({ limiter: limitShift() })],
        ['size', sizeMiddleware],
      ];
  const floating = useFloating({
    // No reference while closed: nothing to position, and autoUpdate stops.
    elements: { reference: floats ? reference : null },
    placement,
    strategy,
    // `left`/`top` only: the CSS enter/exit animation owns `transform`.
    transform: false,
    // oxlint-disable-next-line react/refs -- `size` reads refs while positioning, not in render
    middleware: mergeMiddleware(slots, middleware),
    whileElementsMounted: autoUpdate,
  });
  const { setFloating } = floating.refs;

  const portaled = !!container && !submenu;
  const userRef = (innerRef ?? ref) as Ref<HTMLElement> | undefined;
  const setRef = useCallback(
    (el: HTMLElement | null) => {
      nodeRef.current = el;
      setFloating(el);
      assignRef(userRef, el);
      const unregister = el
        ? registerMenu?.(el, !submenu, portaled)
        : undefined;
      return () => {
        nodeRef.current = null;
        setFloating(null);
        assignRef(userRef, null);
        unregister?.();
      };
    },
    [setFloating, userRef, registerMenu, submenu, portaled],
  );

  const listContext = useMemo(
    () => (!!context.stacked === stacked ? context : { ...context, stacked }),
    [context, stacked],
  );

  if (!mounted && !persist) return null;

  const handleClick = (e: MouseEvent<HTMLElement>) => {
    onClick?.(e);
    if (updateOnSelect) floating.update();
  };

  // Focus moving along this level closes the submenu it left.
  const handleFocus = (e: FocusEvent<HTMLElement>) => {
    onFocus?.(e);
    if (openSubmenu === null) return;
    const target = e.target as Element;
    if (target.closest('.menu') !== nodeRef.current) return;
    if (!submenus.current.get(openSubmenu)?.contains(target)) {
      setOpenSubmenu(null);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(e);
    if (!submenu) context.onKeyDown?.(e);
  };

  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(className, 'menu', {
      'menu-translucent': translucent,
      'menu-scrollable': scrollable,
      show: isOpen,
    }),
    cssModule,
  );

  const menu = (
    <InputGroupContext.Provider value={noInputGroup}>
      <SubmenuListContext.Provider value={submenuValue}>
        <Tag
          tabIndex={-1}
          role={context.menuRole === 'listbox' ? 'listbox' : 'menu'}
          {...attrs}
          ref={setRef}
          className={classes}
          style={
            inNavbar
              ? style
              : { ...floating.floatingStyles, margin: 0, ...style }
          }
          // Bootstrap 6 CSS keys the transform origin off this attribute.
          data-bs-placement={inNavbar ? undefined : floating.placement}
          data-bs-display={inNavbar ? 'static' : undefined}
          aria-hidden={isOpen ? undefined : true}
          onClick={handleClick}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
        >
          <MenuContext.Provider value={listContext}>
            {children}
          </MenuContext.Provider>
        </Tag>
      </SubmenuListContext.Provider>
    </InputGroupContext.Provider>
  );

  const portalTarget = portaled && container ? getTarget(container) : null;
  return portalTarget
    ? createPortal(menu, resolveContainer(portalTarget, reference))
    : menu;
}

export default MenuList;

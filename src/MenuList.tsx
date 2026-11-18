import {
  useCallback,
  useContext,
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
  useFloating,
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
   * Extra Floating UI middleware, run after the defaults (`offset`, `flip`, `shift`); a same-named
   * one replaces that default in place.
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
              fallbackStrategy: 'initialPlacement',
            }),
        ],
        ['shift', shift({ limiter: limitShift() })],
      ];
  const floating = useFloating({
    // No reference while closed: nothing to position, and autoUpdate stops.
    elements: { reference: floats ? reference : null },
    placement,
    strategy,
    // `left`/`top` only: the CSS enter/exit animation owns `transform`.
    transform: false,
    middleware: mergeMiddleware(slots, middleware),
    whileElementsMounted: autoUpdate,
  });
  const { setFloating } = floating.refs;

  const userRef = (innerRef ?? ref) as Ref<HTMLElement> | undefined;
  const setRef = useCallback(
    (el: HTMLElement | null) => {
      nodeRef.current = el;
      setFloating(el);
      assignRef(userRef, el);
      const unregister = el ? registerMenu?.(el, !submenu) : undefined;
      return () => {
        nodeRef.current = null;
        setFloating(null);
        assignRef(userRef, null);
        unregister?.();
      };
    },
    [setFloating, userRef, registerMenu, submenu],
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
          {children}
        </Tag>
      </SubmenuListContext.Provider>
    </InputGroupContext.Provider>
  );

  if (container && !submenu) {
    const target = getTarget(container);
    if (target) return createPortal(menu, resolveContainer(target, reference));
  }
  return menu;
}

export default MenuList;

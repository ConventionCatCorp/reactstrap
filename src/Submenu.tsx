import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import {
  MenuContext,
  SubmenuListContext,
  type MenuContextValue,
} from './MenuContext';
import MenuItem, { type MenuItemOwnProps } from './MenuItem';
import MenuList, { type MenuListOwnProps } from './MenuList';
import {
  assignRef,
  childMenu,
  isRTL,
  keepMenuOpen,
  menuItems,
} from './menuUtils';
import { mapToCssModules, type CSSModule } from './utils';

export interface SubmenuProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** Content of the trigger item. */
  label: ReactNode;
  /** Items of the nested list. */
  children?: ReactNode;
  className?: string;
  cssModule?: CSSModule;
  /**
   * Open on hover, click, or both (Enter/Space/→ always open it). With `click` a second click
   * closes it; with `both` mouse clicks only open (touch taps toggle). Stacked submenus (below
   * `576px`, or in a scrolling list) open on click with every option. @default 'both'
   */
  trigger?: 'hover' | 'click' | 'both';
  /**
   * Label of the Back item a stacked submenu shows to return to its parent. Defaults to the
   * `Menu`'s `backLabel` ('Back').
   */
  backLabel?: ReactNode;
  /** Delay before closing after the pointer left, in ms. @default 100 */
  delay?: number;
  /** Disable the trigger item. */
  disabled?: boolean;
  /** Extra props for the trigger `MenuItem`. */
  itemProps?: Omit<MenuItemOwnProps, 'toggle'> &
    Omit<HTMLAttributes<HTMLElement>, 'onClick'>;
  /** Extra props for the nested `MenuList` (`translucent`, `scrollable`, `middleware`…). */
  menuProps?: Omit<MenuListOwnProps, 'children' | 'container'> &
    HTMLAttributes<HTMLElement>;
  innerRef?: Ref<HTMLDivElement>;
}

/**
 * Nested menu inside a `MenuList` (`div.submenu`): a trigger `.menu-item` and a nested `.menu`
 * floating at its logical `end-start`. Opening one closes its siblings; closing the parent closes it.
 */
function Submenu({
  label,
  children,
  className,
  cssModule,
  trigger = 'both',
  backLabel,
  delay = 100,
  disabled,
  itemProps,
  menuProps,
  innerRef,
  onMouseEnter,
  onMouseLeave,
  onKeyDown,
  ...attributes
}: SubmenuProps) {
  const id = useId();
  const parent = useContext(MenuContext);
  const list = useContext(SubmenuListContext);
  const { setOpenSubmenu, registerSubmenu } = list;
  const open = list.openSubmenu === id;
  const stacked = !!parent.stacked;
  const [wrapper, setWrapper] = useState<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focusFirst = useRef(false);
  const focusTrigger = useRef(false);
  // A touch tap sends mouseenter before click: with `both`, only a mouse opens on hover.
  const pointerType = useRef('mouse');
  const byHover = () =>
    trigger === 'hover' ||
    (trigger === 'both' && pointerType.current === 'mouse');

  const setTrigger = useCallback((el: HTMLElement | null) => {
    triggerRef.current = el;
  }, []);
  const cancelClose = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);

  const setOpen = useCallback(
    (next: boolean) => {
      clearTimeout(timer.current);
      setOpenSubmenu((current) =>
        next ? id : current === id ? null : current,
      );
    },
    [id, setOpenSubmenu],
  );

  /** Closes and refocuses the trigger once it's shown again (stacked panels hide it). */
  const closeToTrigger = () => {
    focusTrigger.current = true;
    setOpen(false);
  };

  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      setWrapper(el);
      assignRef(innerRef, el);
      const unregister = el ? registerSubmenu(id, el) : undefined;
      return () => {
        setWrapper(null);
        assignRef(innerRef, null);
        unregister?.();
      };
    },
    [innerRef, registerSubmenu, id],
  );

  // Opened from the keyboard (or a stacked panel opened): focus the first item (a stacked panel's
  // Back item) once the nested list mounted.
  useLayoutEffect(() => {
    if (open) {
      if (!focusFirst.current) return;
      focusFirst.current = false;
      menuItems(childMenu(wrapper))[0]?.focus();
    } else if (focusTrigger.current) {
      focusTrigger.current = false;
      triggerRef.current?.focus();
    }
  }, [open, wrapper]);

  const context = useMemo<MenuContextValue>(
    () => ({
      ...parent,
      isOpen: parent.isOpen !== false && open,
      reference: wrapper,
      submenu: true,
      // The root list handles keys bubbling up from nested lists.
      onKeyDown: undefined,
    }),
    [parent, open, wrapper],
  );

  const handleTriggerClick = (e: MouseEvent<HTMLElement>) => {
    keepMenuOpen(e);
    // A hovering mouse already opened it: its click must not close it again.
    const next = trigger === 'click' || !byHover() ? !open : true;
    if (trigger === 'hover' && !stacked) return;
    // Stacked: the panel replaces the trigger, so move focus into it.
    if (next && !open && stacked) focusFirst.current = true;
    setOpen(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const target = e.target as HTMLElement;
    const rtl = isRTL(wrapper);
    const enterKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const exitKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    const { key } = e;

    if (
      target === triggerRef.current &&
      (key === enterKey || key === 'Enter' || key === ' ')
    ) {
      e.preventDefault();
      e.stopPropagation();
      focusFirst.current = true;
      if (open) menuItems(childMenu(wrapper))[0]?.focus();
      else setOpen(true);
      return;
    }

    const nested = childMenu(wrapper);
    if (!open || !nested?.contains(target)) return;
    // Native form controls keep their arrow keys.
    const item =
      target.classList.contains('menu-item') &&
      !/^(input|textarea|select)$/i.test(target.tagName) &&
      !target.isContentEditable;
    if (key === 'Escape' || (key === exitKey && item)) {
      e.preventDefault();
      e.stopPropagation();
      closeToTrigger();
    }
  };

  const classes = mapToCssModules(
    classNames(className, 'submenu', { show: open }),
    cssModule,
  );

  return (
    <div
      // Inside role=menu, only menuitems are meaningful; the wrapper is presentational.
      role="none"
      {...attributes}
      ref={setRef}
      className={classes}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (byHover()) cancelClose();
      }}
      onMouseLeave={(e) => {
        onMouseLeave?.(e);
        if (!byHover() || stacked || !open) return;
        cancelClose();
        timer.current = setTimeout(() => setOpen(false), delay);
      }}
      onKeyDown={handleKeyDown}
    >
      <MenuItem
        {...itemProps}
        innerRef={setTrigger}
        disabled={disabled}
        toggle={false}
        aria-haspopup="true"
        aria-expanded={open}
        onPointerOver={(e: PointerEvent<HTMLElement>) => {
          itemProps?.onPointerOver?.(e);
          pointerType.current = e.pointerType || 'mouse';
        }}
        onMouseEnter={(e: MouseEvent<HTMLElement>) => {
          itemProps?.onMouseEnter?.(e);
          if (byHover() && !stacked && !disabled) setOpen(true);
        }}
        onClick={handleTriggerClick}
      >
        {label}
      </MenuItem>
      <MenuContext.Provider value={context}>
        <MenuList {...menuProps}>
          {stacked && (
            <div
              className={mapToCssModules('menu-back', cssModule)}
              role="none"
            >
              <MenuItem
                cssModule={cssModule}
                toggle={false}
                onClick={closeToTrigger}
              >
                {backLabel ?? parent.backLabel ?? 'Back'}
              </MenuItem>
            </div>
          )}
          {children}
        </MenuList>
      </MenuContext.Provider>
    </div>
  );
}

export default Submenu;

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import {
  MenuContext,
  type MenuAutoClose,
  type MenuContextValue,
  type MenuPlacement,
} from './MenuContext';
import { isKeptOpen, menuItems } from './menuUtils';

export interface MenuProps {
  /** `MenuToggle` and `MenuList` (and anything else); `Menu` renders no element of its own. */
  children?: ReactNode;
  /** Whether the menu is open. @default false */
  isOpen?: boolean;
  /** Called to open or close the menu (toggle click, outside click, Escape, item click…). */
  toggle?: (event?: SyntheticEvent | Event) => void;
  /** Ignore toggling; also disables the `MenuToggle`. */
  disabled?: boolean;
  /** Keyboard navigation (arrows, Home/End, typeahead). Escape always closes. @default true */
  a11y?: boolean;
  /**
   * Where the list floats relative to the toggle. Logical `start`/`end` sides follow the toggle's
   * `direction`. @default 'bottom-start'
   */
  placement?: MenuPlacement;
  /**
   * Close on clicks anywhere except the toggle (`true`), only inside the list (`'inside'`), only
   * outside it (`'outside'`), or never (`false`). Clicks on form controls inside the list never
   * close it; `MenuItem toggle={false}` opts an item out. @default true
   */
  autoClose?: MenuAutoClose;
  /** Render the list statically (no floating positioning, `data-bs-display="static"`). */
  inNavbar?: boolean;
  /** ARIA role of the list (`menu` or `listbox`; items become `menuitem` or `option`). */
  menuRole?: MenuContextValue['menuRole'];
}

/**
 * Menu state and behaviour (Bootstrap 6 `menu.js`) for a `MenuToggle` and its sibling `MenuList`.
 * Renders no element: Bootstrap 6 menus have no wrapper.
 */
function Menu({
  children,
  isOpen = false,
  toggle,
  disabled,
  a11y = true,
  placement = 'bottom-start',
  autoClose = true,
  inNavbar,
  menuRole,
}: MenuProps) {
  const [reference, setReference] = useState<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLElement | null>(null);
  const rootMenu = useRef<HTMLElement | null>(null);
  const menus = useRef(new Set<HTMLElement>());
  const lastEvent = useRef<Event | null>(null);
  const pendingFocus = useRef<'first' | 'last' | null>(null);

  const latest = useRef({ isOpen, toggle, disabled, autoClose, a11y });
  useLayoutEffect(() => {
    latest.current = { isOpen, toggle, disabled, autoClose, a11y };
  });

  const requestToggle = useCallback((e?: SyntheticEvent | Event) => {
    if (latest.current.disabled) {
      e?.preventDefault();
      return;
    }
    // Several handlers can react to one event (item click + document click): toggle once.
    const native = e && 'nativeEvent' in e ? e.nativeEvent : e;
    if (native) {
      if (native === lastEvent.current) return;
      lastEvent.current = native;
    }
    latest.current.toggle?.(e);
  }, []);

  const close = useCallback(
    (e?: SyntheticEvent | Event) => {
      if (!latest.current.isOpen) return;
      // Focus would fall back to <body> once the list unmounts.
      const active = document.activeElement;
      const focusInMenu =
        !!active &&
        [...menus.current].some((m) => m !== active && m.contains(active));
      if (focusInMenu) toggleRef.current?.focus();
      requestToggle(e);
    },
    [requestToggle],
  );

  const onToggleRef = useCallback((el: HTMLElement | null) => {
    toggleRef.current = el;
    setReference(el);
  }, []);

  const registerMenu = useCallback((el: HTMLElement, root: boolean) => {
    menus.current.add(el);
    if (root) rootMenu.current = el;
    return () => {
      menus.current.delete(el);
      if (rootMenu.current === el) rootMenu.current = null;
    };
  }, []);

  // Outside/inside clicks and Tab focus leaving the menu (Bootstrap 6 `clearMenus`).
  useEffect(() => {
    if (!isOpen) return undefined;
    // The event that opened the menu may still be bubbling: ignore it.
    const opening = window.event;
    const onEvent = (e: Event) => {
      const { autoClose: mode } = latest.current;
      if (e === opening || mode === false || isKeptOpen(e)) return;
      if (e.type === 'keyup' && (e as KeyboardEvent).key !== 'Tab') return;
      if (e.type === 'click' && (e as MouseEvent).button === 2) return;
      const toggleEl = toggleRef.current;
      if (!toggleEl) return;
      const path = e.composedPath();
      if (path.includes(toggleEl)) return;
      const inMenu = [...menus.current].some((m) => path.includes(m));
      if (mode === 'inside' && !inMenu) return;
      if (mode === 'outside' && inMenu) return;
      const target = e.target as Element;
      if (
        inMenu &&
        (e.type === 'keyup' ||
          /^(input|select|option|textarea|form)$/i.test(target.tagName) ||
          !!target.closest?.('form'))
      ) {
        return;
      }
      close(e);
    };
    document.addEventListener('click', onEvent);
    document.addEventListener('keyup', onEvent);
    return () => {
      document.removeEventListener('click', onEvent);
      document.removeEventListener('keyup', onEvent);
    };
  }, [isOpen, close]);

  // Arrow key opened the menu: focus the first/last item once the list mounted.
  useLayoutEffect(() => {
    const which = pendingFocus.current;
    if (!isOpen || !which) return;
    pendingFocus.current = null;
    const items = menuItems(rootMenu.current);
    (which === 'first' ? items[0] : items.at(-1))?.focus();
  }, [isOpen]);

  const onKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLElement>) => {
      const { isOpen: open, disabled: off, a11y: nav } = latest.current;
      if (off || e.defaultPrevented) return;
      const target = e.target as HTMLElement;
      const { key } = e;

      if (key === 'Escape') {
        if (!open) return;
        e.preventDefault();
        e.stopPropagation();
        toggleRef.current?.focus();
        requestToggle(e);
        return;
      }

      // Don't hijack typing or caret movement in form controls inside the menu.
      if (
        !nav ||
        /^(input|textarea|select)$/i.test(target.tagName) ||
        target.isContentEditable
      ) {
        return;
      }

      const menu = target.closest('.menu') as HTMLElement | null;
      const inMenu = !!menu && menus.current.has(menu);

      if (key === 'ArrowDown' || key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        const down = key === 'ArrowDown';
        if (!inMenu) {
          if (!open) {
            pendingFocus.current = down ? 'first' : 'last';
            requestToggle(e);
            return;
          }
          const items = menuItems(rootMenu.current);
          (down ? items[0] : items.at(-1))?.focus();
          return;
        }
        const items = menuItems(menu);
        const index = items.indexOf(target);
        const next =
          index === -1
            ? down
              ? items[0]
              : items.at(-1)
            : items[
                Math.max(0, Math.min(items.length - 1, index + (down ? 1 : -1)))
              ];
        next?.focus();
        return;
      }

      if (!inMenu) return;

      if (key === 'Home' || key === 'End') {
        e.preventDefault();
        e.stopPropagation();
        const items = menuItems(menu);
        (key === 'Home' ? items[0] : items.at(-1))?.focus();
        return;
      }

      // Typeahead: next item (cyclic) whose text starts with the typed character.
      if (
        key.length === 1 &&
        key !== ' ' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        const items = menuItems(menu);
        const start = items.indexOf(target) + 1;
        const char = key.toLowerCase();
        const match = [...items.slice(start), ...items.slice(0, start)].find(
          (item) => item.textContent?.trim().toLowerCase().startsWith(char),
        );
        if (match) {
          e.preventDefault();
          match.focus();
        }
      }
    },
    [requestToggle],
  );

  const value = useMemo<MenuContextValue>(
    () => ({
      toggle: requestToggle,
      close,
      isOpen,
      disabled,
      placement,
      inNavbar,
      menuRole,
      registerMenu,
      onToggleRef,
      reference,
      onKeyDown,
    }),
    [
      requestToggle,
      close,
      isOpen,
      disabled,
      placement,
      inNavbar,
      menuRole,
      registerMenu,
      onToggleRef,
      reference,
      onKeyDown,
    ],
  );

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export default Menu;

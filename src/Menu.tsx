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
import { isKeptOpen, menuItems, tabStops } from './menuUtils';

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
  /**
   * Label of the Back item that stacked submenus (below `576px`, or in a scrolling list) show to
   * return to their parent. A `Submenu`'s own `backLabel` wins. @default 'Back'
   */
  backLabel?: ReactNode;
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
  backLabel = 'Back',
}: MenuProps) {
  const [reference, setReference] = useState<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLElement | null>(null);
  const rootMenu = useRef<HTMLElement | null>(null);
  const rootPortaled = useRef(false);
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

  const registerMenu = useCallback(
    (el: HTMLElement, root: boolean, portaled = false) => {
      menus.current.add(el);
      if (root) {
        rootMenu.current = el;
        rootPortaled.current = portaled;
      }
      return () => {
        menus.current.delete(el);
        if (rootMenu.current === el) {
          rootMenu.current = null;
          rootPortaled.current = false;
        }
      };
    },
    [],
  );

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
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      const target = e.target as HTMLElement;
      const { key } = e;
      const toggleEl = toggleRef.current;

      if (key === 'Escape') {
        if (!open) return;
        e.preventDefault();
        e.stopPropagation();
        toggleEl?.focus();
        requestToggle(e);
        return;
      }

      // A list portaled into a `container` sits elsewhere in the tab order: bridge Tab from the
      // toggle into it and from its ends back to the toggle (the browser then continues from there).
      if (key === 'Tab') {
        const root = rootMenu.current;
        if (!open || !root || !toggleEl || !rootPortaled.current) return;
        const stops = tabStops(root);
        const first = stops[0];
        if (target === toggleEl) {
          if (!e.shiftKey && first) {
            e.preventDefault();
            first.focus();
          }
        } else if (e.shiftKey && target === first) {
          e.preventDefault();
          toggleEl.focus();
        } else if (!e.shiftKey && target === stops.at(-1)) {
          toggleEl.focus();
        }
        return;
      }

      const menu = target.closest('.menu') as HTMLElement | null;
      const inMenu = !!menu && menus.current.has(menu);

      // Only items, the list itself and the toggle navigate: native form controls (and anything
      // else inside the list) keep their own arrow, Home/End and typing behaviour.
      if (
        !nav ||
        /^(input|textarea|select)$/i.test(target.tagName) ||
        target.isContentEditable ||
        !(
          target.classList.contains('menu-item') ||
          menus.current.has(target) ||
          (!inMenu && !!toggleEl?.contains(target))
        )
      ) {
        return;
      }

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
      backLabel,
    }),
    [
      requestToggle,
      close,
      isOpen,
      disabled,
      placement,
      inNavbar,
      menuRole,
      backLabel,
      registerMenu,
      onToggleRef,
      reference,
      onKeyDown,
    ],
  );

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export default Menu;

import {
  useCallback,
  useSyncExternalStore,
  type Ref,
  type SyntheticEvent,
} from 'react';
import type { Placement } from '@floating-ui/react-dom';
import type { MenuPlacement } from './MenuContext';

const keepOpenEvents = new WeakSet<Event>();

function nativeOf(e: SyntheticEvent | Event): Event {
  return 'nativeEvent' in e ? e.nativeEvent : e;
}

/** Marks a click so the menu's outside/inside-click handling ignores it. */
export function keepMenuOpen(e: SyntheticEvent | Event): void {
  keepOpenEvents.add(nativeOf(e));
}

export function isKeptOpen(e: Event): boolean {
  return keepOpenEvents.has(e);
}

export function isRTL(el: Element | null | undefined): boolean {
  return !!el && getComputedStyle(el).direction === 'rtl';
}

/** Logical `start`/`end` sides → physical (mirrors Bootstrap 6 `resolveLogicalPlacement`). */
export function resolvePlacement(
  placement: MenuPlacement,
  rtl: boolean,
): Placement {
  const [start, end] = rtl ? ['right', 'left'] : ['left', 'right'];
  return placement
    .replace(/^start(?=-|$)/, start)
    .replace(/^end(?=-|$)/, end) as Placement;
}

const fallbackMap: Partial<Record<Placement, Placement[]>> = {
  bottom: ['top', 'bottom-start', 'bottom-end', 'top-start', 'top-end'],
  'bottom-start': ['top-start', 'bottom-end', 'top-end'],
  'bottom-end': ['top-end', 'bottom-start', 'top-start'],
  top: ['bottom', 'top-start', 'top-end', 'bottom-start', 'bottom-end'],
  'top-start': ['bottom-start', 'top-end', 'bottom-end'],
  'top-end': ['bottom-end', 'top-start', 'bottom-start'],
  right: ['left', 'right-start', 'right-end', 'left-start', 'left-end'],
  'right-start': [
    'left-start',
    'right-end',
    'left-end',
    'top-start',
    'bottom-start',
  ],
  'right-end': [
    'left-end',
    'right-start',
    'left-start',
    'top-end',
    'bottom-end',
  ],
  left: ['right', 'left-start', 'left-end', 'right-start', 'right-end'],
  'left-start': [
    'right-start',
    'left-end',
    'right-end',
    'top-start',
    'bottom-start',
  ],
  'left-end': [
    'right-end',
    'left-start',
    'right-start',
    'top-end',
    'bottom-end',
  ],
};

/** Bootstrap 6's `flip` fallbacks for a menu placement. */
export function fallbackPlacements(placement: Placement): Placement[] {
  return fallbackMap[placement] ?? ['top', 'bottom', 'right', 'left'];
}

function isDisabled(el: HTMLElement): boolean {
  return (
    el.classList.contains('disabled') ||
    (el as HTMLButtonElement).disabled === true ||
    el.getAttribute('aria-disabled') === 'true'
  );
}

function isVisible(el: Element, menu: Element): boolean {
  for (let n: Element | null = el; n && n !== menu; n = n.parentElement) {
    if ((n as HTMLElement).hidden) return false;
    const style = getComputedStyle(n);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
  }
  return true;
}

/**
 * Navigable items of one menu level: `.menu > .menu-item`, `.menu > .submenu > .menu-item` and a
 * stacked submenu's `.menu > .menu-back > .menu-item`, enabled and visible.
 */
export function menuItems(menu: Element | null | undefined): HTMLElement[] {
  if (!menu) return [];
  const items: HTMLElement[] = [];
  for (const child of Array.from(menu.children)) {
    const { classList } = child;
    const item =
      classList.contains('submenu') || classList.contains('menu-back')
        ? Array.from(child.children).find((c) =>
            c.classList.contains('menu-item'),
          )
        : classList.contains('menu-item')
          ? child
          : undefined;
    if (
      item instanceof HTMLElement &&
      !isDisabled(item) &&
      isVisible(item, menu)
    ) {
      items.push(item);
    }
  }
  return items;
}

const tabStopSelector =
  ':is(a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]):not(:disabled, .disabled)';

/** Elements of `menu` (nested lists included) that Tab stops on, in document order. */
export function tabStops(menu: Element): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(tabStopSelector)).filter(
    (el) =>
      (el.tabIndex >= 0 ||
        (el.isContentEditable && !el.hasAttribute('tabindex'))) &&
      !el.closest('[inert]') &&
      isVisible(el, menu),
  );
}

/** Viewports below Bootstrap's `sm` breakpoint stack submenus in place of their parent. */
export const STACKED_SUBMENU_QUERY = '(max-width: 575.98px)';

function getMedia(query: string): MediaQueryList | undefined {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
    ? window.matchMedia(query)
    : undefined;
}

/** Whether `query` matches, kept in sync; `false` on the server and without `matchMedia`. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = getMedia(query);
      media?.addEventListener?.('change', onChange);
      return () => media?.removeEventListener?.('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => !!getMedia(query)?.matches,
    () => false,
  );
}

/** The nested `.menu` of a `.submenu` wrapper. */
export function childMenu(wrapper: Element | null): HTMLElement | undefined {
  return Array.from(wrapper?.children ?? []).find(
    (c): c is HTMLElement =>
      c instanceof HTMLElement && c.classList.contains('menu'),
  );
}

export function assignRef<V>(ref: Ref<V> | undefined, value: V | null): void {
  if (typeof ref === 'function') ref(value);
  else if (ref) ref.current = value;
}

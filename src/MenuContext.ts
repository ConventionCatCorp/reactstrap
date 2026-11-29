import {
  createContext,
  type Dispatch,
  type KeyboardEventHandler,
  type ReactNode,
  type SetStateAction,
  type SyntheticEvent,
} from 'react';
import type { Placement } from '@floating-ui/react-dom';

/**
 * Floating UI placement plus logical `start`/`end` sides, resolved against the toggle's
 * `direction` (`start` is `left` in LTR, `right` in RTL).
 */
export type MenuPlacement =
  | Placement
  | 'start'
  | 'end'
  | 'start-start'
  | 'start-end'
  | 'end-start'
  | 'end-end';

/** When the menu closes itself: on any click (`true`), clicks inside or outside it only, or never. */
export type MenuAutoClose = boolean | 'inside' | 'outside';

export interface MenuContextValue {
  /** Asks the owner to flip the open state (the `Menu`'s `toggle`). */
  toggle: (e?: SyntheticEvent | Event) => void;
  /** Closes the whole menu (no-op when closed); refocuses the toggle when focus was inside it. */
  close?: (e?: SyntheticEvent | Event) => void;
  /** Whether the list at this level is open. */
  isOpen?: boolean;
  disabled?: boolean;
  placement: MenuPlacement;
  inNavbar?: boolean;
  menuRole?: 'listbox' | 'menu' | boolean;
  /**
   * `MenuList` registers its node (outside clicks, keyboard navigation); returns the cleanup.
   * `portaled`: rendered into a `container`, so Tab order is bridged from and back to the toggle.
   */
  registerMenu?: (
    el: HTMLElement,
    root: boolean,
    portaled?: boolean,
  ) => () => void;
  /** `MenuToggle` reports its node; the list floats against it. */
  onToggleRef?: (el: HTMLElement | null) => void;
  /** Element the list floats against: the toggle, or the `.submenu` wrapper. */
  reference?: HTMLElement | null;
  /** Keyboard handler for the toggle and the root list. */
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  /** Set inside a `Submenu`: the list floats at logical `end-start` of its wrapper. */
  submenu?: boolean;
  /**
   * Set by the root `MenuList`: submenus open in place of their parent with a Back item (viewport
   * below `576px`, or the root list scrolls: `data-bs-menu-stacked`).
   */
  stacked?: boolean;
  /** Label of a stacked submenu's Back item (the `Menu`'s `backLabel`). */
  backLabel?: ReactNode;
}

export const MenuContext = createContext<MenuContextValue>({
  toggle: () => {},
  placement: 'bottom-start',
});

/** Per-list state: which child `Submenu` is open (one at a time). Internal. */
export interface SubmenuListContextValue {
  openSubmenu: string | null;
  setOpenSubmenu: Dispatch<SetStateAction<string | null>>;
  registerSubmenu: (id: string, el: HTMLElement) => () => void;
}

export const SubmenuListContext = createContext<SubmenuListContextValue>({
  openSubmenu: null,
  setOpenSubmenu: () => {},
  registerSubmenu: () => () => {},
});

import { createContext } from 'react';

export interface NavbarContextValue {
  /** Rendered inside a `Navbar`. */
  inNavbar: boolean;
}

/** Lets a `Drawer` inside a `Navbar` stay mounted and close itself when the navbar expands. */
export const NavbarContext = createContext<NavbarContextValue>({
  inNavbar: false,
});

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from 'react';

export interface UncontrolledMenuStateProps {
  /** Initial open state. @default false */
  defaultOpen?: boolean;
  /** Called with the new open state whenever the menu opens or closes. */
  onToggle?: (
    event: SyntheticEvent | Event | undefined,
    isOpen: boolean,
  ) => void;
}

/** Internal: open state for the uncontrolled menus. */
export function useUncontrolledMenu({
  defaultOpen = false,
  onToggle,
}: UncontrolledMenuStateProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const latest = useRef({ isOpen, onToggle });
  useLayoutEffect(() => {
    latest.current = { isOpen, onToggle };
  });
  const toggle = useCallback((e?: SyntheticEvent | Event) => {
    const next = !latest.current.isOpen;
    // Two toggles before a re-render must not cancel out.
    latest.current.isOpen = next;
    setIsOpen(next);
    latest.current.onToggle?.(e, next);
  }, []);
  return { isOpen, toggle };
}

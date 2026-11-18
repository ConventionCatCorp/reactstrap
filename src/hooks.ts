import {
  useCallback,
  type Ref,
  type RefCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { afterTransition } from './utils';

export interface PresenceOptions {
  /** Unmount once the exit transition ends (default `true`). */
  unmountOnExit?: boolean;
  /** Called once the enter transition ends. */
  onEntered?: () => void;
  /** Called once the exit transition ends. */
  onExited?: () => void;
}

export interface Presence {
  /** Render the element. */
  mounted: boolean;
  /** `isOpen` went false and the exit transition is running. */
  closing: boolean;
}

/**
 * Mount state for components whose transitions live in Bootstrap 6 CSS (`@starting-style`,
 * `.show`/`.hiding`): mounts immediately on open, and on close keeps the element until its CSS
 * transition ends. Replaces `Transition` for everything but `Fade`.
 */
export function usePresence(
  isOpen: boolean,
  nodeRef: RefObject<Element | null>,
  { unmountOnExit = true, onEntered, onExited }: PresenceOptions = {},
): Presence {
  const [mounted, setMounted] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const [prevOpen, setPrevOpen] = useState(isOpen);

  // Adjust state while rendering (not in an effect) so the open/closing class lands in the same
  // commit as the prop change.
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setMounted(true);
      setClosing(false);
    } else if (mounted) {
      setClosing(true);
    }
  }

  // Latest callbacks for the transition effects below, which shouldn't re-run when they change.
  // Declared first so it updates before those effects run in the same commit.
  const callbacks = useRef({ onEntered, onExited, unmountOnExit });
  useLayoutEffect(() => {
    callbacks.current = { onEntered, onExited, unmountOnExit };
  });

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    return afterTransition(nodeRef.current, () =>
      callbacks.current.onEntered?.(),
    );
  }, [isOpen, nodeRef]);

  useLayoutEffect(() => {
    if (!closing) return undefined;
    return afterTransition(nodeRef.current, () => {
      setClosing(false);
      if (callbacks.current.unmountOnExit) setMounted(false);
      callbacks.current.onExited?.();
    });
  }, [closing, nodeRef]);

  return { mounted: mounted || isOpen, closing };
}

/**
 * State that is controlled when `value` is defined, uncontrolled (seeded by `defaultValue`)
 * otherwise. `onChange` fires on every change in both modes.
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set];
}

function attachRef<T>(ref: Ref<T> | undefined, node: T): () => void {
  if (typeof ref === 'function') {
    const cleanup = ref(node);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (!ref) return () => {};
  ref.current = node;
  return () => {
    ref.current = null;
  };
}

/** One callback ref that sets every given ref. */
export function useMergedRef<T>(
  ...refs: (Ref<T> | undefined)[]
): RefCallback<T> {
  const latestRefs = useRef(refs);
  useLayoutEffect(() => {
    latestRefs.current = refs;
  });
  return useCallback((node: T | null) => {
    if (node === null) return undefined;
    const cleanups = latestRefs.current.map((r) => attachRef(r, node));
    return () => {
      for (const c of cleanups) c();
    };
  }, []);
}

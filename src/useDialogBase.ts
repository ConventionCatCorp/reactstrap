import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type MouseEvent,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
  type RefObject,
  type SyntheticEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { afterTransition, canUseDOM, getTarget, type Target } from './utils';

/** Toggle callback of `Dialog`/`Drawer`: called with the click, keydown, `cancel` or `close` event. */
export type DialogToggle = KeyboardEventHandler<any> | MouseEventHandler<any>;

// Open modal dialogs per `<html>` class (`dialog-open`, or its CSS-module name). The class stays while
// any of them is open, like Bootstrap's `dialog[open]:modal` check.
const scrollLocks = new Map<string, number>();

function lockScroll(cls: string) {
  const count = scrollLocks.get(cls) ?? 0;
  scrollLocks.set(cls, count + 1);
  if (count === 0) document.documentElement.classList.add(cls);
}

function unlockScroll(cls: string) {
  const count = (scrollLocks.get(cls) ?? 1) - 1;
  if (count > 0) {
    scrollLocks.set(cls, count);
    return;
  }
  scrollLocks.delete(cls);
  document.documentElement.classList.remove(cls);
}

export interface DialogBaseOptions {
  isOpen: boolean;
  toggle: DialogToggle | undefined;
  /** `showModal()` (top layer, backdrop, inert page) rather than `show()`. */
  modal: boolean;
  /** Put `scrollLockClass` on `<html>` while open. */
  preventScroll: boolean;
  /** Class that locks page scroll (`dialog-open`, mapped through the CSS module). */
  scrollLockClass: string;
  /** Escape closes; otherwise it bounces. */
  keyboard: boolean;
  /** `true`: backdrop click closes; `'static'`: it bounces; `false`: it does nothing. */
  backdrop: boolean | 'static';
  /**
   * Keep the dialog open (top layer, `::backdrop`) until the `.hiding` transition ends. Dialog does
   * when animated; Drawer never does (its CSS keeps it displayed while closing).
   */
  deferClose: boolean;
  unmountOnClose: boolean;
  returnFocusAfterClose: boolean;
  onOpened: (() => void) | undefined;
  onClosed: (() => void) | undefined;
}

export interface DialogBase {
  /** Ref for the `<dialog>`. */
  ref: RefObject<HTMLDialogElement | null>;
  /** Render the `<dialog>`. */
  mounted: boolean;
  /** Closing: render `.hiding`. */
  hiding: boolean;
  /** Static bounce running: render the `-static` class. */
  bouncing: boolean;
  /** Start the static bounce. */
  bounce: () => void;
  /** Handlers for the `<dialog>`. */
  handlers: {
    onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void;
    onClose: (event: SyntheticEvent<HTMLDialogElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => void;
    onMouseDown: (event: MouseEvent<HTMLDialogElement>) => void;
    onClick: (event: MouseEvent<HTMLDialogElement>) => void;
  };
}

/**
 * Native `<dialog>` lifecycle shared by `Dialog` and `Drawer`, after Bootstrap 6's `dialog-base`:
 * `showModal()`/`show()` on open; on close render `.hiding`, `close()` (now, or once the transition
 * ends with `deferClose`), then `onClosed`. Escape (`cancel`) and backdrop clicks call `toggle` or
 * bounce; a native close the component didn't ask for (browser close watcher) calls `toggle` too.
 */
export function useDialogBase(options: DialogBaseOptions): DialogBase {
  const { isOpen, unmountOnClose } = options;
  const ref = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(isOpen);
  const [hiding, setHiding] = useState(false);
  const [bouncing, setBouncing] = useState(false);
  const [prevOpen, setPrevOpen] = useState(isOpen);

  // Adjust during render so `.hiding` lands in the same commit as `isOpen={false}`.
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setMounted(true);
      setHiding(false);
    } else if (mounted || !unmountOnClose) {
      setHiding(true);
    }
  }

  // Latest options for handlers and effects that shouldn't re-run when callbacks change.
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });

  const triggerRef = useRef<Element | null>(null);
  const lockRef = useRef<string | null>(null);
  const openedAsModal = useRef(false);
  const mouseDownTarget = useRef<EventTarget | null>(null);

  const release = useCallback(() => {
    if (lockRef.current) unlockScroll(lockRef.current);
    lockRef.current = null;
  }, []);

  const closeElement = useCallback(
    (el: HTMLDialogElement | null) => {
      if (el?.open) el.close();
      openedAsModal.current = false;
      release();
    },
    [release],
  );

  const toggle = (event: SyntheticEvent) =>
    (latest.current.toggle as ((e: SyntheticEvent) => void) | undefined)?.(
      event,
    );

  // Open.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!isOpen || !el) return undefined;
    const { modal, preventScroll, scrollLockClass } = latest.current;
    if (!el.open) {
      triggerRef.current = document.activeElement;
      openedAsModal.current = modal;
      if (modal) el.showModal();
      else el.show();
    }
    if (preventScroll && !lockRef.current) {
      lockRef.current = scrollLockClass;
      lockScroll(scrollLockClass);
    }
    return afterTransition(el, () => latest.current.onOpened?.());
  }, [isOpen]);

  // Close: `.hiding` is rendered by now.
  useLayoutEffect(() => {
    if (!hiding) return undefined;
    const el = ref.current;
    if (!latest.current.deferClose) closeElement(el);
    return afterTransition(el, () => {
      closeElement(el);
      setHiding(false);
      if (latest.current.unmountOnClose) setMounted(false);
      const trigger = triggerRef.current as HTMLElement | null;
      triggerRef.current = null;
      if (latest.current.returnFocusAfterClose && trigger?.isConnected) {
        trigger.focus?.();
      }
      latest.current.onClosed?.();
    });
  }, [hiding, closeElement]);

  // Static bounce: `-static` until its transition ends.
  useLayoutEffect(() => {
    if (!bouncing) return undefined;
    return afterTransition(ref.current, () => setBouncing(false));
  }, [bouncing]);

  // Unmounted while open.
  useLayoutEffect(
    () => () => {
      closeElement(ref.current);
    },
    [closeElement],
  );

  const bounce = useCallback(() => setBouncing(true), []);

  const handlers: DialogBase['handlers'] = {
    onCancel(event) {
      // Escape on a modal dialog: never let the browser close it, the `isOpen` prop decides.
      event.preventDefault();
      if (latest.current.keyboard) toggle(event);
      else bounce();
    },
    onClose(event) {
      // Closed by something other than us (Chrome's close watcher force-closes after repeated Escape).
      if (!latest.current.isOpen) return;
      openedAsModal.current = false;
      release();
      toggle(event);
    },
    onKeyDown(event) {
      // Non-modal dialogs get no `cancel` event.
      if (event.key !== 'Escape' || openedAsModal.current) return;
      event.preventDefault();
      if (latest.current.keyboard) toggle(event);
    },
    onMouseDown(event) {
      mouseDownTarget.current = event.target;
    },
    onClick(event) {
      // A click on the `<dialog>` itself is a click on its `::backdrop`. Ignore drags that started
      // inside (text selection, scrollbars).
      const el = event.currentTarget;
      if (
        event.target !== el ||
        mouseDownTarget.current !== el ||
        !openedAsModal.current
      ) {
        return;
      }
      const { backdrop } = latest.current;
      if (backdrop === 'static') bounce();
      else if (backdrop) toggle(event);
    },
  };

  return {
    ref,
    mounted: mounted || isOpen || !unmountOnClose,
    hiding,
    bouncing,
    bounce,
    handlers,
  };
}

/** Set `ref` to `node`; returns how to unset it. */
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

/** Close an open drawer that stops being `position: fixed` (an expanding navbar shows it inline). */
export function useCloseWhenStatic(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  close: () => void,
) {
  const closeRef = useRef(close);
  useLayoutEffect(() => {
    closeRef.current = close;
  });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) return undefined;
    let frame: number | null = null;
    const check = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = null;
        if (window.getComputedStyle(el).position !== 'fixed') {
          closeRef.current();
        }
      });
    };
    const navbar = el.closest('.navbar');
    const observer =
      navbar && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(check)
        : null;
    if (navbar) observer?.observe(navbar);
    window.addEventListener('resize', check);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', check);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [ref, active]);
}

/**
 * Render the `<dialog>` in place, or portal it into an opt-in `container` (resolved while rendering
 * an open dialog, like the old Modal resolved it on open).
 */
export function renderDialog(
  dialog: ReactElement,
  container: Target | undefined,
): ReactNode {
  if (container === undefined || !canUseDOM) return dialog;
  const target = getTarget(container);
  return target ? createPortal(dialog, target) : null;
}

type DialogHandlers = DialogBase['handlers'];

/** `own` handlers, each calling the user's handler of the same name first. */
export function composeDialogHandlers(
  user: { [K in keyof DialogHandlers]?: DialogHandlers[K] },
  own: DialogHandlers,
): DialogHandlers {
  return {
    onCancel(e) {
      user.onCancel?.(e);
      own.onCancel(e);
    },
    onClose(e) {
      user.onClose?.(e);
      own.onClose(e);
    },
    onKeyDown(e) {
      user.onKeyDown?.(e);
      own.onKeyDown(e);
    },
    onMouseDown(e) {
      user.onMouseDown?.(e);
      own.onMouseDown(e);
    },
    onClick(e) {
      user.onClick?.(e);
      own.onClick(e);
    },
  };
}

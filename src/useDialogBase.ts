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
  type RefObject,
  type SyntheticEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { afterTransition, canUseDOM, getTarget, type Target } from './utils';

/** Toggle callback of `Dialog`/`Drawer`: called with the click, keydown, `cancel` or `close` event. */
export type DialogToggle = KeyboardEventHandler<any> | MouseEventHandler<any>;

// Page scroll lock, after Bootstrap 6's `util/scroll-lock`: shared by every open dialog that locks
// scroll, released when the last one closes, is removed from the DOM or loses `open` natively.
// Bootstrap 6 has no global `scrollbar-gutter: stable`, so the scrollbar space the root releases is
// given back as root padding, and as margin on full-width fixed content (which uses the viewport).
const FIXED_CONTENT = '.fixed-top, .fixed-bottom, .is-fixed';

interface StyleChange {
  element: HTMLElement;
  property: string;
  value: string;
  priority: string;
}

const scrollLockOwners = new Set<HTMLDialogElement>();
let scrollLock: {
  /** Lock classes added to `<html>` (not there before), removed on release. */
  classes: string[];
  changes: StyleChange[];
  observer: MutationObserver | null;
} | null = null;

function releaseUnusedScrollLock() {
  for (const owner of scrollLockOwners) {
    if (!owner.isConnected || !owner.open) scrollLockOwners.delete(owner);
  }
  if (scrollLockOwners.size > 0 || !scrollLock) return;
  const { classes, changes, observer } = scrollLock;
  scrollLock = null;
  observer?.disconnect();
  for (const { element, property, value, priority } of changes) {
    if (value) element.style.setProperty(property, value, priority);
    else element.style.removeProperty(property);
  }
  document.documentElement.classList.remove(...classes);
}

function lockScroll(owner: HTMLDialogElement, cls: string) {
  releaseUnusedScrollLock();
  if (scrollLockOwners.has(owner)) return;
  scrollLockOwners.add(owner);
  const root = document.documentElement;
  if (scrollLock) {
    // Another dialog holds the lock; only a different (CSS-module) class is new.
    if (!root.classList.contains(cls)) {
      root.classList.add(cls);
      scrollLock.classes.push(cls);
    }
    return;
  }

  const alreadyLocked = root.classList.contains(cls);
  const initialWidth = root.offsetWidth;
  const viewportWidth = root.clientWidth;
  const initialLeft =
    root.getBoundingClientRect().left + root.clientLeft + window.scrollX;
  const fixed = Array.from(
    document.querySelectorAll<HTMLElement>(FIXED_CONTENT),
    (element) => ({ element, width: element.offsetWidth }),
  ).filter(
    ({ element }) =>
      !element.closest('dialog') &&
      window.getComputedStyle(element).position === 'fixed' &&
      element.clientWidth >= viewportWidth,
  );

  root.classList.add(cls);

  // Layout boxes, not clientWidth: an app's own stable gutter keeps the root box the same size.
  const width = Math.max(0, root.offsetWidth - initialWidth);
  const lockedLeft =
    root.getBoundingClientRect().left + root.clientLeft + window.scrollX;
  // RTL scrollbars sit on either side, depending on browser and OS.
  const side = initialLeft > lockedLeft ? 'left' : 'right';
  const adjustments: [HTMLElement, string, number][] = [];
  if (width > 0) adjustments.push([root, `padding-${side}`, width]);
  for (const { element, width: before } of fixed) {
    const grown = element.offsetWidth - before;
    if (grown > 0) adjustments.push([element, `margin-${side}`, grown]);
  }

  // All geometry is read; now write.
  const changes = adjustments.map(([element, property, offset]) => {
    const current =
      Number.parseFloat(
        window.getComputedStyle(element).getPropertyValue(property),
      ) || 0;
    return {
      element,
      property,
      value: element.style.getPropertyValue(property),
      priority: element.style.getPropertyPriority(property),
      adjusted: `${current + offset}px`,
    };
  });
  for (const { element, property, adjusted } of changes) {
    element.style.setProperty(property, adjusted, 'important');
  }

  // A dialog removed from the DOM, or closed natively, ends the modal without a `close` we see.
  const observer =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(releaseUnusedScrollLock);
  observer?.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  });
  scrollLock = { classes: alreadyLocked ? [] : [cls], changes, observer };
}

function unlockScroll(owner: HTMLDialogElement) {
  scrollLockOwners.delete(owner);
  releaseUnusedScrollLock();
}

export interface DialogBaseOptions {
  isOpen: boolean;
  toggle: DialogToggle | undefined;
  /** `showModal()` (top layer, backdrop, inert page) rather than `show()`. */
  modal: boolean;
  /** Put `scrollLockClass` on `<html>` while open and compensate the released scrollbar space. */
  preventScroll: boolean;
  /** Class that locks page scroll (`dialog-open`, mapped through the CSS module). */
  scrollLockClass: string;
  /** Escape closes; otherwise a modal dialog bounces. */
  keyboard: boolean;
  /** `true`: backdrop click closes; `'static'`: it bounces; `false`: it does nothing. */
  backdrop: boolean | 'static';
  /**
   * Keep the dialog open (top layer, `::backdrop`) until the `.hiding` transition ends. Bootstrap's
   * CSS renders a closed dialog or drawer `display: none`, so animated ones need this to animate out.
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
  /**
   * `closedby` for the `<dialog>`: `closerequest` for a modal one with `keyboard`, else `none`, so
   * the browser sends no close request (Escape, back gesture) the component would have to refuse.
   */
  closedBy: 'closerequest' | 'none';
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
  const lockRef = useRef<HTMLDialogElement | null>(null);
  const openedAsModal = useRef(false);
  const backdropPress = useRef(false);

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
    if (preventScroll && !lockRef.current && el.open) {
      lockRef.current = el;
      lockScroll(el, scrollLockClass);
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
      // Don't take focus back from wherever the user moved it meanwhile.
      const { activeElement, body } = document;
      if (
        latest.current.returnFocusAfterClose &&
        trigger?.isConnected &&
        (!activeElement ||
          activeElement === body ||
          el?.contains(activeElement))
      ) {
        trigger.focus?.({ preventScroll: true });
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
      // React dispatches a nested dialog's `cancel` to its ancestors too.
      if (event.target !== event.currentTarget) return;
      // Escape on a modal dialog: never let the browser close it, the `isOpen` prop decides.
      event.preventDefault();
      if (latest.current.keyboard) toggle(event);
      else bounce();
    },
    onClose(event) {
      // Closed by something other than us (Chrome's close watcher force-closes after repeated Escape).
      if (event.target !== event.currentTarget || !latest.current.isOpen) {
        return;
      }
      openedAsModal.current = false;
      release();
      toggle(event);
    },
    onKeyDown(event) {
      const el = event.currentTarget;
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        !el.open ||
        (event.target as Element).closest('dialog') !== el
      ) {
        return;
      }
      const { keyboard } = latest.current;
      // A modal dialog gets `cancel` for it.
      if (openedAsModal.current && keyboard) return;
      // Non-modal dialogs get no `cancel`. With `keyboard={false}` (`closedby="none"`, or a browser
      // without it) the prevented keydown also stops the browser's close request.
      event.preventDefault();
      if (keyboard) toggle(event);
      else if (openedAsModal.current) bounce();
    },
    onMouseDown(event) {
      const el = event.currentTarget;
      backdropPress.current =
        event.button === 0 &&
        event.target === el &&
        isOutside(el, event.clientX, event.clientY);
    },
    onClick(event) {
      // The browser targets a `::backdrop` click at the `<dialog>`; one within its box hit the
      // dialog's own padding. Ignore drags that started inside (text selection, scrollbars) and
      // keyboard-generated clicks (`detail` 0).
      const el = event.currentTarget;
      const pressed = backdropPress.current;
      backdropPress.current = false;
      if (
        !pressed ||
        !event.detail ||
        event.target !== el ||
        !openedAsModal.current ||
        !isOutside(el, event.clientX, event.clientY)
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
    closedBy: options.modal && options.keyboard ? 'closerequest' : 'none',
    handlers,
  };
}

function isOutside(el: Element, x: number, y: number) {
  const { left, right, top, bottom } = el.getBoundingClientRect();
  return x < left || x >= right || y < top || y >= bottom;
}

/** A responsive drawer from its breakpoint up: Bootstrap's CSS shows it inline. */
function isDrawerInline(el: Element) {
  return (
    window
      .getComputedStyle(el)
      .getPropertyValue('--bs-drawer-inline')
      .trim() === '1'
  );
}

export interface DrawerLayoutOptions {
  /** `responsive` drawer: track whether it shows inline. */
  responsive: boolean;
  /** The `<dialog>` is rendered. */
  mounted: boolean;
  /** Open and not closing: close it when it shows inline. */
  active: boolean;
  close: () => void;
}

/**
 * Whether a responsive drawer shows inline right now, re-checked on window resize. Closes an open
 * drawer that shows inline or stops being `position: fixed` (an expanding navbar shows it inline).
 */
export function useDrawerLayout(
  ref: RefObject<HTMLElement | null>,
  { responsive, mounted, active, close }: DrawerLayoutOptions,
): boolean {
  const [inline, setInline] = useState(false);
  const closeRef = useRef(close);
  useLayoutEffect(() => {
    closeRef.current = close;
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!responsive || !mounted || !el) {
      setInline(false);
      return undefined;
    }
    let frame: number | null = null;
    const update = () => setInline(isDrawerInline(el));
    const onResize = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = null;
        update();
      });
    };
    update();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [ref, responsive, mounted]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) return undefined;
    // Bootstrap won't open an inline drawer; opened anyway, it closes again.
    if (isDrawerInline(el)) closeRef.current();
    let frame: number | null = null;
    const check = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = null;
        if (
          isDrawerInline(el) ||
          window.getComputedStyle(el).position !== 'fixed'
        ) {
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

  return inline;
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

import {
  useContext,
  useRef,
  type ComponentPropsWithRef,
  type PointerEvent,
  type PointerEventHandler,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  responsiveClass,
  type Breakpoint,
  type CSSModule,
  type Target,
} from './utils';
import {
  composeDialogHandlers,
  renderDialog,
  useDialogBase,
  useDrawerLayout,
  type DialogToggle,
} from './useDialogBase';
import { useMergedRef } from './hooks';
import { NavbarContext } from './NavbarContext';

/** Edge a drawer slides in from, or `'fullscreen'`. */
export type DrawerDirection = 'start' | 'end' | 'top' | 'bottom' | 'fullscreen';

type SwipeDirection = 'left' | 'right' | 'up' | 'down';

/** Minimum travel (px) for a swipe, as in Bootstrap's `util/swipe`. */
const SWIPE_THRESHOLD = 40;

/** The swipe that pushes the drawer back out of its edge. */
function dismissSwipe(el: Element, direction: DrawerDirection): SwipeDirection {
  if (direction === 'bottom' || direction === 'fullscreen') return 'down';
  if (direction === 'top') return 'up';
  return (direction === 'end') !== el.matches(':dir(rtl)') ? 'right' : 'left';
}

interface SwipeHandlers {
  onPointerDown: PointerEventHandler<HTMLDialogElement>;
  onPointerUp: PointerEventHandler<HTMLDialogElement>;
  onPointerCancel: PointerEventHandler<HTMLDialogElement>;
}

/**
 * Swipe to dismiss (touch and pen), after Bootstrap 6's drawer: from the `.drawer-header` when there
 * is one (its CSS hands the cross-axis pan to script there), else anywhere on the drawer.
 */
function useSwipeDismiss(
  direction: DrawerDirection,
  headerClass: string,
  active: boolean,
  user: Partial<SwipeHandlers>,
  onSwipe: (event: PointerEvent<HTMLDialogElement>) => void,
): SwipeHandlers {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  return {
    onPointerDown(event) {
      user.onPointerDown?.(event);
      start.current = null;
      const el = event.currentTarget;
      const target = event.target as Element;
      if (
        (event.pointerType !== 'touch' && event.pointerType !== 'pen') ||
        target.closest('dialog') !== el
      ) {
        return;
      }
      const header = Array.from(el.getElementsByClassName(headerClass)).find(
        (node) => node.closest('dialog') === el,
      );
      if (header && !header.contains(target)) return;
      start.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      };
    },
    onPointerUp(event) {
      user.onPointerUp?.(event);
      const from = start.current;
      if (!from || from.id !== event.pointerId) return;
      start.current = null;
      if (!active) return;
      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;
      let swipe: SwipeDirection | null = null;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > SWIPE_THRESHOLD) {
        swipe = dy > 0 ? 'down' : 'up';
      } else if (Math.abs(dx) > SWIPE_THRESHOLD) {
        swipe = dx > 0 ? 'right' : 'left';
      }
      if (swipe === dismissSwipe(event.currentTarget, direction)) {
        onSwipe(event);
      }
    },
    onPointerCancel(event) {
      user.onPointerCancel?.(event);
      if (start.current?.id === event.pointerId) start.current = null;
    },
  };
}

export interface DrawerProps extends Omit<
  ComponentPropsWithRef<'dialog'>,
  'open'
> {
  /**
   * Animate opening and closing; `false` adds `.drawer-instant`.
   * @default true
   */
  animation?: boolean;
  /**
   * Backdrop click: `true` calls `toggle`, `'static'` plays the bounce animation, `false` ignores it
   * and makes the `::backdrop` transparent (`.dialog-no-backdrop`). With `scrollable`, `false` opens
   * the drawer non-modally instead (page stays interactive).
   * @default true
   */
  backdrop?: boolean | 'static';
  children?: ReactNode;
  /** Add custom class to the `<dialog>` */
  className?: string;
  /**
   * Portal the `<dialog>` into this element (selector, element, ref or getter). By default it renders
   * in place.
   */
  container?: Target;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /**
   * Edge the drawer slides in from (`.drawer-${direction}`).
   * @default 'start'
   */
  direction?: DrawerDirection;
  /** Ref to the `<dialog>` element */
  innerRef?: Ref<HTMLDialogElement>;
  /** Whether the drawer is open */
  isOpen?: boolean;
  /**
   * Escape calls `toggle`; otherwise it plays the bounce animation and the browser sends no close
   * request (`closedby="none"`).
   * @default true
   */
  keyboard?: boolean;
  /** Id of the element labelling the drawer (`aria-labelledby`) */
  labelledBy?: string;
  /** Called after the close transition */
  onClosed?: () => void;
  /** Called after the open transition */
  onOpened?: () => void;
  /**
   * Only a drawer below this breakpoint (`md:drawer`); from it up the content shows inline, and the
   * closed `<dialog>` drops its dialog semantics (`role="presentation"`, no `aria-label*`). Closes
   * itself when the viewport grows past it. Pair with `unmountOnClose={false}` to keep the inline
   * content rendered.
   */
  responsive?: Breakpoint;
  /**
   * Focus the element that was focused before opening once the drawer closes. Browsers restore focus
   * on `close()` themselves, so `false` is best effort.
   * @default true
   */
  returnFocusAfterClose?: boolean;
  /** Keep the page scrollable while open */
  scrollable?: boolean;
  /** Inset, rounded "sheet" style (`.drawer-sheet`) */
  sheet?: boolean;
  /**
   * Called to request open/close (Escape, backdrop click, swipe, browser close, navbar expanding,
   * responsive drawer going inline)
   */
  toggle?: DialogToggle;
  /** Translucent background (`.drawer-translucent`) */
  translucent?: boolean;
  /**
   * Remove the `<dialog>` from the DOM while closed.
   * @default true, `false` inside a `Navbar` (an expanded navbar shows its content inline)
   */
  unmountOnClose?: boolean;
}

/**
 * Bootstrap 6 drawer (was offcanvas) on a native `<dialog>`. Inside a `Navbar` it stays mounted, so an
 * expanded navbar can show it inline, and closes itself when it stops being `position: fixed`.
 */
function Drawer({
  animation = true,
  backdrop = true,
  children,
  className,
  container,
  cssModule,
  direction = 'start',
  innerRef,
  isOpen = false,
  keyboard = true,
  labelledBy,
  onClosed,
  onOpened,
  responsive,
  returnFocusAfterClose = true,
  scrollable = false,
  sheet,
  toggle,
  translucent,
  unmountOnClose,
  ref,
  onCancel,
  onClose,
  onClick,
  onKeyDown,
  onMouseDown,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...attributes
}: DrawerProps) {
  const { inNavbar } = useContext(NavbarContext);
  const base = useDialogBase({
    isOpen,
    toggle,
    modal: !!backdrop || !scrollable,
    preventScroll: !scrollable,
    scrollLockClass: mapToCssModules('dialog-open', cssModule),
    keyboard,
    backdrop,
    deferClose: animation,
    unmountOnClose: unmountOnClose ?? !inNavbar,
    returnFocusAfterClose,
    onOpened,
    onClosed,
  });
  const mergedRef = useMergedRef(base.ref, innerRef, ref);
  const active = isOpen && !base.hiding;
  const inline = useDrawerLayout(base.ref, {
    responsive: !!responsive,
    mounted: base.mounted,
    active,
    close: () => (toggle as (() => void) | undefined)?.(),
  });
  const swipeHandlers = useSwipeDismiss(
    direction,
    mapToCssModules('drawer-header', cssModule),
    active,
    { onPointerDown, onPointerUp, onPointerCancel },
    (event) => (toggle as ((e: typeof event) => void) | undefined)?.(event),
  );

  if (!base.mounted) return null;

  // Shown inline while closed, it is page content, not a dialog (Bootstrap's `syncInlineSemantics`).
  const inlineSemantics =
    inline && !isOpen && !base.hiding
      ? {
          role: 'presentation',
          'aria-label': undefined,
          'aria-labelledby': undefined,
          'aria-describedby': undefined,
          'aria-modal': undefined,
        }
      : undefined;

  const classes = mapToCssModules(
    classNames(
      className,
      responsive ? responsiveClass(responsive, 'drawer') : 'drawer',
      `drawer-${direction}`,
      {
        'drawer-sheet': sheet,
        'drawer-translucent': translucent,
        'drawer-instant': !animation,
        'drawer-static': base.bouncing,
        'dialog-no-backdrop': backdrop === false && !scrollable,
        hiding: base.hiding,
      },
    ),
    cssModule,
  );

  return renderDialog(
    <dialog
      aria-labelledby={labelledBy}
      closedby={base.closedBy}
      {...attributes}
      {...inlineSemantics}
      {...composeDialogHandlers(
        { onCancel, onClose, onClick, onKeyDown, onMouseDown },
        base.handlers,
      )}
      {...swipeHandlers}
      ref={mergedRef}
      className={classes}
    >
      {children}
    </dialog>,
    container,
  );
}

export default Drawer;

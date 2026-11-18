import {
  useContext,
  type ComponentPropsWithRef,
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
  useCloseWhenStatic,
  useDialogBase,
  type DialogToggle,
} from './useDialogBase';
import { useMergedRef } from './hooks';
import { NavbarContext } from './NavbarContext';

/** Edge a drawer slides in from, or `'fullscreen'`. */
export type DrawerDirection = 'start' | 'end' | 'top' | 'bottom' | 'fullscreen';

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
   * Backdrop click: `true` calls `toggle`, `'static'` plays the bounce animation, `false` ignores it.
   * With `scrollable`, `false` also opens the drawer non-modally (page stays interactive).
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
   * Escape calls `toggle`; otherwise it plays the bounce animation.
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
   * Only a drawer below this breakpoint (`md:drawer`); from it up the content shows inline. Closes
   * itself when the viewport grows past it.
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
  /** Called to request open/close (Escape, backdrop click, browser close, navbar expanding) */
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
    deferClose: false,
    unmountOnClose: unmountOnClose ?? !inNavbar,
    returnFocusAfterClose,
    onOpened,
    onClosed,
  });
  const mergedRef = useMergedRef(base.ref, innerRef, ref);
  useCloseWhenStatic(base.ref, isOpen && !base.hiding, () =>
    (toggle as (() => void) | undefined)?.(),
  );

  if (!base.mounted) return null;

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
        hiding: base.hiding,
      },
    ),
    cssModule,
  );

  return renderDialog(
    <dialog
      aria-labelledby={labelledBy}
      {...attributes}
      {...composeDialogHandlers(
        { onCancel, onClose, onClick, onKeyDown, onMouseDown },
        base.handlers,
      )}
      ref={mergedRef}
      className={classes}
    >
      {children}
    </dialog>,
    container,
  );
}

export default Drawer;

import type { ComponentPropsWithRef, ReactNode, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  responsiveDownClass,
  type Breakpoint,
  type CSSModule,
  type Target,
} from './utils';
import {
  composeDialogHandlers,
  renderDialog,
  useDialogBase,
  type DialogToggle,
} from './useDialogBase';
import { useMergedRef } from './hooks';

export interface DialogProps extends Omit<
  ComponentPropsWithRef<'dialog'>,
  'open'
> {
  /**
   * Open/close animation: `'fade'` (scale + fade), `'slide-up'`, `'slide-down'`, or `false` for none
   * (`.dialog-instant`).
   * @default 'fade'
   */
  animation?: 'fade' | 'slide-up' | 'slide-down' | false;
  /**
   * Backdrop click: `true` calls `toggle`, `'static'` plays the bounce animation, `false` ignores it.
   * The `::backdrop` itself is always shown for a modal dialog.
   * @default true
   */
  backdrop?: boolean | 'static';
  children?: ReactNode;
  /** Add custom class to the `<dialog>` */
  className?: string;
  /**
   * Portal the `<dialog>` into this element (selector, element, ref or getter). By default it renders
   * in place, which is enough for a modal dialog (it lives in the top layer); use a container to
   * escape ancestor styles or a surrounding `<form>`.
   */
  container?: Target;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /** Fullscreen always (`true`) or below a breakpoint (`'md'` → `md-down:dialog-fullscreen`) */
  fullscreen?: boolean | Breakpoint;
  /** Ref to the `<dialog>` element */
  innerRef?: Ref<HTMLDialogElement>;
  /** Whether the dialog is open */
  isOpen?: boolean;
  /**
   * Escape calls `toggle`; otherwise it plays the bounce animation.
   * @default true
   */
  keyboard?: boolean;
  /** Id of the element labelling the dialog (`aria-labelledby`) */
  labelledBy?: string;
  /**
   * Open with `showModal()` (top layer, backdrop, rest of the page inert, page scroll locked).
   * `false` uses `show()` and `.dialog-nonmodal`.
   * @default true
   */
  modal?: boolean;
  /** Called after the close transition, once the dialog is closed */
  onClosed?: () => void;
  /** Called after the open transition */
  onOpened?: () => void;
  /**
   * Focus the element that was focused before opening once the dialog closes. Browsers restore focus
   * on `close()` themselves, so `false` is best effort.
   * @default true
   */
  returnFocusAfterClose?: boolean;
  /** Scroll `.dialog-body` instead of the page when content is tall */
  scrollable?: boolean;
  /** Width: `.dialog-sm`, `.dialog-lg` or `.dialog-xl` */
  size?: 'sm' | 'lg' | 'xl';
  /** Called to request open/close (Escape, backdrop click, browser close) */
  toggle?: DialogToggle;
  /**
   * Remove the `<dialog>` from the DOM while closed.
   * @default true
   */
  unmountOnClose?: boolean;
}

/**
 * Bootstrap 6 dialog on a native `<dialog>`: `showModal()` puts it in the top layer with a
 * `::backdrop`, so there is no wrapper, backdrop element, focus trap or z-index.
 */
function Dialog({
  animation = 'fade',
  backdrop = true,
  children,
  className,
  container,
  cssModule,
  fullscreen,
  innerRef,
  isOpen = false,
  keyboard = true,
  labelledBy,
  modal = true,
  onClosed,
  onOpened,
  returnFocusAfterClose = true,
  scrollable,
  size,
  toggle,
  unmountOnClose = true,
  ref,
  onCancel,
  onClose,
  onClick,
  onKeyDown,
  onMouseDown,
  ...attributes
}: DialogProps) {
  const base = useDialogBase({
    isOpen,
    toggle,
    modal,
    preventScroll: modal,
    scrollLockClass: mapToCssModules('dialog-open', cssModule),
    keyboard,
    backdrop,
    deferClose: animation !== false,
    unmountOnClose,
    returnFocusAfterClose,
    onOpened,
    onClosed,
  });
  const mergedRef = useMergedRef(base.ref, innerRef, ref);

  if (!base.mounted) return null;

  const classes = mapToCssModules(
    classNames(
      className,
      'dialog',
      size && `dialog-${size}`,
      fullscreen === true && 'dialog-fullscreen',
      typeof fullscreen === 'string' &&
        responsiveDownClass(fullscreen, 'dialog-fullscreen'),
      {
        'dialog-scrollable': scrollable,
        'dialog-instant': animation === false,
        [`dialog-${animation}`]:
          animation === 'slide-up' || animation === 'slide-down',
        'dialog-nonmodal': !modal,
        'dialog-static': base.bouncing,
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

export default Dialog;

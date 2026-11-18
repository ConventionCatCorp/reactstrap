import type { ElementType, ReactNode, Ref } from 'react';
import classNames from 'classnames';
import { usePresence } from './hooks';
import { useNodeRef } from './Transition';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface ToastOwnProps {
  children?: ReactNode;
  className?: string;
  cssModule?: CSSModule;
  /**
   * Fade in and out; `false` adds `toast-instant`.
   * @default true
   */
  fade?: boolean;
  innerRef?: Ref<HTMLElement>;
  /**
   * Control visibility state of Toast (toggles `.show`).
   * @default true
   */
  isOpen?: boolean;
  /** Blurred, translucent background (`toast-translucent`). */
  translucent?: boolean;
  /**
   * Unmount once hidden; `false` keeps the element (hidden by CSS without `.show`).
   * @default true
   */
  unmountOnExit?: boolean;
  /** Called once the show transition ends. */
  onEntered?: () => void;
  /** Called once the hide transition ends. */
  onExited?: () => void;
}

export type ToastProps<T extends ElementType = 'div'> = ToastOwnProps &
  PolymorphicExtras<ToastOwnProps, T>;

function Toast<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  isOpen = true,
  children,
  fade = true,
  translucent,
  unmountOnExit = true,
  onEntered,
  onExited,
  innerRef,
  ref: refProp,
  ...attributes
}: ToastProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const [nodeRef, ref] = useNodeRef(
    innerRef ?? (refProp as Ref<HTMLElement> | undefined),
  );
  const { mounted } = usePresence(isOpen, nodeRef, {
    unmountOnExit,
    onEntered,
    onExited,
  });

  if (!mounted) return null;

  const classes = mapToCssModules(
    classNames(className, 'toast', {
      show: isOpen,
      'toast-instant': !fade,
      'toast-translucent': translucent,
    }),
    cssModule,
  );

  return (
    <Tag {...attributes} className={classes} role="alert" ref={ref}>
      {children}
    </Tag>
  );
}

export default Toast;

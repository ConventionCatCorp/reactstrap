import type { ElementType, MouseEventHandler, ReactNode, Ref } from 'react';
import classNames from 'classnames';
import CloseButton from './CloseButton';
import { usePresence } from './hooks';
import { useNodeRef } from './Transition';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface AlertOwnProps {
  /** Pass children so this component can wrap the child elements */
  children?: ReactNode;
  /** Add custom class */
  className?: string;
  /** Add custom class for close button */
  closeClassName?: string;
  /** Aria label for close button */
  closeAriaLabel?: string;
  /**
   * Theme color (`theme-${color}`); `null` renders a neutral alert.
   * @default 'success'
   */
  color?: ThemeColor | null;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  /**
   * Fade out when closing; `false` adds `alert-instant`.
   * @default true
   */
  fade?: boolean;
  innerRef?: Ref<HTMLElement>;
  /**
   * Control visibility state of Alert
   * @default true
   */
  isOpen?: boolean;
  /** Function to toggle visibility; renders a close button when set. */
  toggle?: MouseEventHandler<any>;
  /** Called once the alert has faded out and unmounted. */
  onExited?: () => void;
}

export type AlertProps<T extends ElementType = 'div'> = AlertOwnProps &
  PolymorphicExtras<AlertOwnProps, T>;

function Alert<T extends ElementType = 'div'>({
  className,
  closeClassName,
  closeAriaLabel = 'Close',
  cssModule,
  tag,
  color = 'success',
  isOpen = true,
  toggle,
  children,
  fade = true,
  onExited,
  innerRef,
  ref: refProp,
  ...attributes
}: AlertProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const [nodeRef, ref] = useNodeRef(
    innerRef ?? (refProp as Ref<HTMLElement> | undefined),
  );
  const { mounted, closing } = usePresence(isOpen, nodeRef, { onExited });

  if (!mounted) return null;

  const classes = mapToCssModules(
    classNames(className, 'alert', themeClass(color), {
      'alert-instant': !fade,
      hiding: closing,
    }),
    cssModule,
  );

  return (
    <Tag {...attributes} className={classes} role="alert" ref={ref}>
      {children}
      {toggle ? (
        <CloseButton
          className={classNames('ms-auto', closeClassName)}
          cssModule={cssModule}
          aria-label={closeAriaLabel}
          onClick={toggle}
        />
      ) : null}
    </Tag>
  );
}

export default Alert;

import type { ElementType, MouseEventHandler, ReactNode, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';
import Fade, { type FadeProps } from './Fade';

export interface AlertOwnProps {
  /** Pass children so this component can wrap the child elements */
  readonly children?: ReactNode;
  /** Add custom class */
  readonly className?: string;
  /** Add custom class for close button */
  readonly closeClassName?: string;
  /** Aria label for close button */
  readonly closeAriaLabel?: string;
  /** Change color of alert */
  readonly color?: ThemeColor;
  /** Change existing className with a new className */
  readonly cssModule?: CSSModule;
  /** Toggle fade animation */
  readonly fade?: boolean;
  readonly innerRef?: Ref<HTMLElement>;
  /** Control visibility state of Alert */
  readonly isOpen?: boolean;
  /** Function to toggle visibility */
  readonly toggle?: MouseEventHandler<any>;
  /** Props to be passed to `Fade` to modify transition */
  readonly transition?: Partial<FadeProps>;
}

export type AlertProps<T extends ElementType = 'div'> = AlertOwnProps &
  PolymorphicExtras<AlertOwnProps, T>;

const defaultTransition: Partial<FadeProps> = { unmountOnExit: true };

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
  transition = defaultTransition,
  fade = true,
  innerRef,
  ref,
  ...attributes
}: AlertProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(className, 'alert', `alert-${color}`, {
      'alert-dismissible': toggle,
    }),
    cssModule,
  );

  const closeClasses = mapToCssModules(
    classNames('btn-close', closeClassName),
    cssModule,
  );

  const alertTransition = {
    ...transition,
    baseClass: fade ? transition.baseClass : '',
    timeout: fade ? transition.timeout : 0,
  };

  return (
    <Fade
      {...attributes}
      {...alertTransition}
      tag={Tag}
      className={classes}
      in={isOpen}
      role="alert"
      innerRef={innerRef ?? ref}
    >
      {toggle ? (
        <button
          type="button"
          className={closeClasses}
          aria-label={closeAriaLabel}
          onClick={toggle}
        />
      ) : null}
      {children}
    </Fade>
  );
}

export default Alert;

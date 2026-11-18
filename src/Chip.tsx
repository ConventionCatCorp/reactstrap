import type {
  ButtonHTMLAttributes,
  ElementType,
  MouseEvent,
  ReactNode,
  Ref,
} from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type PolymorphicExtras,
  type ThemeColor,
} from './utils';

/** Bootstrap 6's default chip dismiss icon (an X). */
export const chipDismissIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <line x1="4" y1="4" x2="12" y2="12" />
    <line x1="12" y1="4" x2="4" y2="12" />
  </svg>
);

export interface ChipOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  children?: ReactNode;
  /** Theme color (`.theme-*`); unset for the neutral look */
  color?: ThemeColor | null;
  /** Selected state (`.active`) */
  active?: boolean;
  /** Disabled look (`.disabled`, `aria-disabled`); also disables the dismiss button */
  disabled?: boolean;
  /** Leading icon, wrapped in `span.chip-icon`. For an image use `<img className="chip-img">` in `children`. */
  icon?: ReactNode;
  /** Renders a `button.chip-dismiss` that calls this on click */
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Accessible label of the dismiss button
   * @default 'Remove'
   */
  dismissLabel?: string;
  /**
   * Content of the dismiss button
   * @default an X icon
   */
  dismissIcon?: ReactNode;
  /** Extra attributes for the dismiss button */
  dismissProps?: ButtonHTMLAttributes<HTMLButtonElement>;
}

export type ChipProps<T extends ElementType = 'span'> = ChipOwnProps &
  PolymorphicExtras<ChipOwnProps, T>;

function Chip<T extends ElementType = 'span'>({
  className,
  cssModule,
  innerRef,
  ref,
  children,
  color,
  active = false,
  disabled = false,
  icon,
  onDismiss,
  dismissLabel = 'Remove',
  dismissIcon = chipDismissIcon,
  dismissProps,
  tag,
  ...attributes
}: ChipProps<T>) {
  const classes = mapToCssModules(
    classNames(
      className,
      'chip',
      themeClass(color),
      active && 'active',
      disabled && 'disabled',
    ),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'span';

  return (
    <Tag
      aria-disabled={disabled || undefined}
      {...attributes}
      className={classes}
      ref={innerRef ?? ref}
    >
      {icon != null && (
        <span className={mapToCssModules('chip-icon', cssModule)}>{icon}</span>
      )}
      {children}
      {onDismiss && (
        <button
          type="button"
          aria-label={dismissLabel}
          disabled={disabled}
          {...dismissProps}
          className={mapToCssModules(
            classNames(dismissProps?.className, 'chip-dismiss'),
            cssModule,
          )}
          onClick={(event) => {
            dismissProps?.onClick?.(event);
            if (!event.defaultPrevented) onDismiss(event);
          }}
        >
          {dismissIcon}
        </button>
      )}
    </Tag>
  );
}

export default Chip;

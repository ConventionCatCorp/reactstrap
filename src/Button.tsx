import { useContext, type ElementType, type MouseEvent, type Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type ButtonSize,
  type ButtonVariant,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';
import CloseButton from './CloseButton';
import { InputGroupContext } from './InputGroupContext';

export interface ButtonOwnProps {
  /** Manually set the visual state of the button to active */
  active?: boolean;
  /** Make the button full width (`.w-100`) */
  block?: boolean;
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  /** Use the button as a close button */
  close?: boolean;
  /** Theme color (`.theme-*`); `null` for the neutral look. Ignored by the `link` variant. */
  color?: ThemeColor | null;
  /** Disables the button */
  disabled?: boolean;
  /** Renders an `<a>` when `tag` is left as `button` */
  href?: string;
  /** Square icon-only button (`.btn-icon`) */
  icon?: boolean;
  innerRef?: Ref<any>;
  /** Function to be triggered on click */
  onClick?: (e: MouseEvent<any>) => any;
  /** Make the button bigger or smaller */
  size?: ButtonSize;
  /** Add gradient/shadow depth (`.btn-styled`) */
  styled?: boolean;
  /** Button style (`.btn-${variant}`) */
  variant?: ButtonVariant;
}

export type ButtonProps<T extends ElementType = 'button'> = ButtonOwnProps &
  PolymorphicExtras<ButtonOwnProps, T>;

function Button<T extends ElementType = 'button'>({
  active,
  block,
  className,
  close,
  cssModule,
  color = 'secondary',
  variant = 'solid',
  styled,
  icon,
  size,
  tag,
  innerRef,
  ref,
  onClick,
  disabled,
  href,
  ...attributes
}: ButtonProps<T>) {
  const { insideInputGroup } = useContext(InputGroupContext);
  if (close) {
    return (
      <CloseButton {...attributes} onClick={onClick} disabled={disabled} />
    );
  }

  const handleClick = (e: MouseEvent<any>) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    return onClick?.(e);
  };

  const classes = mapToCssModules(
    classNames(
      className,
      'btn',
      `btn-${variant}`,
      variant !== 'link' && themeClass(color),
      styled && 'btn-styled',
      icon && 'btn-icon',
      size && `btn-${size}`,
      block && 'w-100',
      // Bootstrap 6 lifts input-group buttons above the control (z-index) with this class.
      insideInputGroup && 'input-group-btn',
      { active, disabled },
    ),
    cssModule,
  );

  const Tag: ElementType = tag ?? (href ? 'a' : 'button');

  return (
    <Tag
      type={Tag === 'button' && onClick ? 'button' : undefined}
      {...attributes}
      href={href}
      disabled={disabled}
      className={classes}
      ref={innerRef ?? ref}
      onClick={handleClick}
    />
  );
}

export default Button;

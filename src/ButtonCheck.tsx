import type { CSSProperties, InputHTMLAttributes, ReactNode, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type ButtonSize,
  type ButtonVariant,
  type CSSModule,
  type ThemeColor,
} from './utils';

export interface ButtonCheckOwnProps {
  /** Class of the `<label class="btn-check">` */
  className?: string;
  /** Style of the label */
  style?: CSSProperties;
  /**
   * Native input type
   * @default 'checkbox'
   */
  type?: 'checkbox' | 'radio';
  /**
   * Theme color (`.theme-*`); `null` for the neutral look
   * @default 'secondary'
   */
  color?: ThemeColor | null;
  /**
   * Button style (`.btn-${variant}`); checked state uses the variant's active look
   * @default 'outline'
   */
  variant?: Exclude<ButtonVariant, 'link'>;
  /** Button size (`.btn-${size}`) */
  size?: ButtonSize;
  /** Label content */
  children?: ReactNode;
  /** Ref to the native input */
  innerRef?: Ref<HTMLInputElement>;
  cssModule?: CSSModule;
}

export type ButtonCheckProps = ButtonCheckOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof ButtonCheckOwnProps> & {
    ref?: Ref<HTMLInputElement>;
  };

/**
 * Toggle button: `<label class="btn-check btn btn-*">` wrapping a visually hidden checkbox/radio.
 * Input attributes and the ref go to the input; `className`/`style` to the label.
 */
function ButtonCheck({
  className,
  style,
  type = 'checkbox',
  color = 'secondary',
  variant = 'outline',
  size,
  children,
  innerRef,
  ref,
  cssModule,
  ...attributes
}: ButtonCheckProps) {
  return (
    <label
      className={mapToCssModules(
        classNames(
          className,
          'btn-check',
          'btn',
          `btn-${variant}`,
          themeClass(color),
          size && `btn-${size}`,
        ),
        cssModule,
      )}
      style={style}
    >
      <input {...attributes} type={type} ref={innerRef ?? ref} />
      {children}
    </label>
  );
}

export default ButtonCheck;

import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface FormTextOwnProps {
  className?: string;
  /** Omit the `.form-text` class */
  inline?: boolean;
  /** Text color (`fg-${color}`); `.form-text` alone renders `fg-2`-colored text */
  color?: ThemeColor | '1' | '2' | '3' | '4' | 'body';
  cssModule?: CSSModule;
}

export type FormTextProps<T extends ElementType = 'small'> = FormTextOwnProps &
  PolymorphicExtras<FormTextOwnProps, T>;

function FormText<T extends ElementType = 'small'>({
  className,
  cssModule,
  inline,
  color,
  tag,
  ...attributes
}: FormTextProps<T>) {
  const Tag: ElementType = tag ?? 'small';
  const classes = mapToCssModules(
    classNames(className, !inline && 'form-text', color && `fg-${color}`),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default FormText;

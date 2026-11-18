import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormFloatingOwnProps {
  className?: string;
  /** Keep the label floated even when the control is empty (`.form-floating-always`) */
  always?: boolean;
  /** Invalid state of the wrapper (`.is-invalid`) */
  invalid?: boolean;
  cssModule?: CSSModule;
}

export type FormFloatingProps<T extends ElementType = 'div'> =
  FormFloatingOwnProps & PolymorphicExtras<FormFloatingOwnProps, T>;

/**
 * Floating label (`.form-floating`). Put the `Label` FIRST, then the `Input`, which needs a
 * non-empty `placeholder`. Set a textarea's height with `--bs-form-floating-height`.
 */
function FormFloating<T extends ElementType = 'div'>({
  className,
  cssModule,
  always,
  invalid,
  tag,
  ...attributes
}: FormFloatingProps<T>) {
  const Tag: ElementType = tag ?? 'div';

  return (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(
          className,
          'form-floating',
          always && 'form-floating-always',
          invalid && 'is-invalid',
        ),
        cssModule,
      )}
    />
  );
}

export default FormFloating;

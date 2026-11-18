import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormAdornTextOwnProps {
  className?: string;
  cssModule?: CSSModule;
}

export type FormAdornTextProps<T extends ElementType = 'span'> =
  FormAdornTextOwnProps & PolymorphicExtras<FormAdornTextOwnProps, T>;

/** Decorative text (`$`, `@`, a unit) inside a `FormAdorn` (`.form-adorn-text`, `aria-hidden` by default). */
function FormAdornText<T extends ElementType = 'span'>({
  className,
  cssModule,
  tag,
  ...attributes
}: FormAdornTextProps<T>) {
  const Tag: ElementType = tag ?? 'span';

  return (
    <Tag
      aria-hidden="true"
      {...attributes}
      className={mapToCssModules(
        classNames(className, 'form-adorn-text'),
        cssModule,
      )}
    />
  );
}

export default FormAdornText;

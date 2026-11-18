import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormAdornIconOwnProps {
  className?: string;
  cssModule?: CSSModule;
}

export type FormAdornIconProps<T extends ElementType = 'div'> =
  FormAdornIconOwnProps & PolymorphicExtras<FormAdornIconOwnProps, T>;

/** Decorative icon inside a `FormAdorn` (`.form-adorn-icon`, `aria-hidden` by default). */
function FormAdornIcon<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  ...attributes
}: FormAdornIconProps<T>) {
  const Tag: ElementType = tag ?? 'div';

  return (
    <Tag
      aria-hidden="true"
      {...attributes}
      className={mapToCssModules(
        classNames(className, 'form-adorn-icon'),
        cssModule,
      )}
    />
  );
}

export default FormAdornIcon;

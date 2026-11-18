import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
  type Size,
} from './utils';

export interface FormAdornOwnProps {
  className?: string;
  /** Put the adornment after the input (`.form-adorn-end`) */
  end?: boolean;
  /** Control size (`.form-control-sm|lg`) */
  bsSize?: Size;
  cssModule?: CSSModule;
}

export type FormAdornProps<T extends ElementType = 'label'> =
  FormAdornOwnProps & PolymorphicExtras<FormAdornOwnProps, T>;

/**
 * Input with an icon or text inside its border (`.form-control.form-adorn`). Children: a
 * `FormAdornIcon`/`FormAdornText` and an `<Input ghost>`, whose `valid`/`invalid` style the whole
 * control. Put `FormFeedback` after the `FormAdorn`.
 */
function FormAdorn<T extends ElementType = 'label'>({
  className,
  cssModule,
  end,
  bsSize,
  tag,
  ...attributes
}: FormAdornProps<T>) {
  const Tag: ElementType = tag ?? 'label';

  return (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(
          className,
          'form-control',
          'form-adorn',
          end && 'form-adorn-end',
          bsSize && `form-control-${bsSize}`,
        ),
        cssModule,
      )}
    />
  );
}

export default FormAdorn;

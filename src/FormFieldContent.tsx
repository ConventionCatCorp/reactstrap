import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormFieldContentOwnProps {
  className?: string;
  cssModule?: CSSModule;
}

export type FormFieldContentProps<T extends ElementType = 'div'> =
  FormFieldContentOwnProps & PolymorphicExtras<FormFieldContentOwnProps, T>;

/** Stacks a label, `FormText` and feedback beside a check in a `FormField` (`.form-field-content`). */
function FormFieldContent<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  ...attributes
}: FormFieldContentProps<T>) {
  const Tag: ElementType = tag ?? 'div';

  return (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(className, 'form-field-content'),
        cssModule,
      )}
    />
  );
}

export default FormFieldContent;

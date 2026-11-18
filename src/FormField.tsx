import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormFieldOwnProps {
  className?: string;
  /** Padded, clickable card around a check/radio/switch field (`.form-field-card`) */
  card?: boolean;
  cssModule?: CSSModule;
}

export type FormFieldProps<T extends ElementType = 'div'> = FormFieldOwnProps &
  PolymorphicExtras<FormFieldOwnProps, T>;

/**
 * One field (`.form-field`): label, control, `FormText` and `FormFeedback`. Becomes a two-column
 * grid when a direct child is a checkbox, radio or switch. Feedback for a control inside an
 * `InputGroup` goes here, after the group.
 */
function FormField<T extends ElementType = 'div'>({
  className,
  cssModule,
  card,
  tag,
  ...attributes
}: FormFieldProps<T>) {
  const Tag: ElementType = tag ?? 'div';

  return (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(className, 'form-field', card && 'form-field-card'),
        cssModule,
      )}
    />
  );
}

export default FormField;

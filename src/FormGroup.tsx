import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormGroupOwnProps {
  className?: string;
  /** Disables every control inside (native `disabled`; only applied when rendering a `fieldset`) */
  disabled?: boolean;
  cssModule?: CSSModule;
}

export type FormGroupProps<T extends ElementType = 'fieldset'> =
  FormGroupOwnProps & PolymorphicExtras<FormGroupOwnProps, T>;

/**
 * Groups related fields (`.form-group`, a grid with a gap): by default a `<fieldset>` holding a
 * `<legend>` and several `FormField`s.
 */
function FormGroup<T extends ElementType = 'fieldset'>({
  className,
  cssModule,
  disabled,
  tag,
  ...attributes
}: FormGroupProps<T>) {
  const Tag: ElementType = tag ?? 'fieldset';

  return (
    <Tag
      {...attributes}
      disabled={Tag === 'fieldset' ? disabled : undefined}
      className={mapToCssModules(
        classNames(className, 'form-group'),
        cssModule,
      )}
    />
  );
}

export default FormGroup;

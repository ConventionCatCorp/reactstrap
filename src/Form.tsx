import type { ElementType, Ref } from 'react';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormOwnProps {
  className?: string;
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /**
   * Style controls by native validity once the user interacted (`:user-invalid`) via
   * `data-bs-validate`; `'valid'` also styles `:user-valid` controls
   */
  validate?: boolean | 'valid';
  /**
   * Suppress the browser's validation bubbles (native `noValidate`)
   * @default true
   */
  noValidate?: boolean;
}

export type FormProps<T extends ElementType = 'form'> = FormOwnProps &
  PolymorphicExtras<FormOwnProps, T>;

function Form<T extends ElementType = 'form'>({
  className,
  cssModule,
  tag,
  innerRef,
  ref,
  validate,
  noValidate = true,
  ...attributes
}: FormProps<T>) {
  const Tag: ElementType = tag ?? 'form';
  return (
    <Tag
      {...attributes}
      noValidate={
        Tag === 'form' || typeof Tag !== 'string' ? noValidate : undefined
      }
      data-bs-validate={
        validate ? (validate === 'valid' ? 'valid' : '') : undefined
      }
      ref={innerRef ?? ref}
      className={mapToCssModules(className, cssModule)}
    />
  );
}

export default Form;

import {
  useLayoutEffect,
  useRef,
  type ElementType,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  warnOnce,
  type CSSModule,
  type PolymorphicExtras,
  type Size,
  type ThemeColor,
} from './utils';
import Range, { type RangeProps } from './Range';
import { useMergedRef } from './hooks';

export type InputType =
  | 'text'
  | 'email'
  | 'select'
  | 'file'
  | 'radio'
  | 'checkbox'
  | 'switch'
  | 'textarea'
  | 'button'
  | 'reset'
  | 'submit'
  | 'date'
  | 'datetime-local'
  | 'hidden'
  | 'image'
  | 'month'
  | 'number'
  | 'range'
  | 'search'
  | 'tel'
  | 'url'
  | 'week'
  | 'password'
  | 'datetime'
  | 'time'
  | 'color';

export interface InputOwnProps {
  className?: string;
  children?: ReactNode;
  /** Size: `form-control-*` on text/select controls, `check-*`/`radio-*` on checks, `switch-*` on the switch wrapper */
  bsSize?: Size;
  /** Adds `.is-valid` (on the native input for switches and ranges) */
  valid?: boolean;
  /** Adds `.is-invalid` and `aria-invalid` (on the native input for switches and ranges) */
  invalid?: boolean;
  /** Ref to the native control */
  innerRef?: Ref<any>;
  /** Render as read-only plain text (`.form-control-plaintext`) */
  plaintext?: boolean;
  /** Borderless control for composite wrappers such as `FormAdorn` (`.form-ghost` instead of `.form-control`) */
  ghost?: boolean;
  /** Checkbox/radio/switch/range theme color (`.theme-*`) */
  color?: ThemeColor;
  /** Sets the checkbox's `indeterminate` DOM property (left alone when `undefined`) */
  indeterminate?: boolean;
  /** Class of the wrapper of `type="switch"` (`.switch`) and `type="range"` (`.form-range`) */
  wrapperClassName?: string;
  cssModule?: CSSModule;
}

/** Element rendered for a given `type` when no `tag` is set. */
export type InputElement<K extends InputType> = K extends 'textarea'
  ? 'textarea'
  : K extends 'select'
    ? 'select'
    : 'input';

type ElementOf<K extends InputType> = K extends 'textarea'
  ? HTMLTextAreaElement
  : K extends 'select'
    ? HTMLSelectElement
    : HTMLInputElement;

/** Attributes when `type` isn't one literal (e.g. `isLong ? 'textarea' : 'text'`): all, typed on the element union. */
type MixedControlAttributes<E extends HTMLElement> = InputHTMLAttributes<E> &
  TextareaHTMLAttributes<E> &
  SelectHTMLAttributes<E> & { ref?: Ref<E> };

type IsUnion<T, U = T> = T extends unknown
  ? [U] extends [T]
    ? false
    : true
  : never;

type InputTypeProps<K extends InputType> = InputOwnProps & {
  /**
   * Input type; `select`/`textarea` render those elements, `switch` renders
   * `div.switch > input[type=checkbox][role=switch]`, `range` renders a `Range`
   */
  type?: K;
};

/**
 * HTML attributes follow the rendered element: `type="textarea"` → `<textarea>` props,
 * `type="select"` → `<select>` props (and `onChange` events), otherwise `<input>`; `tag` overrides.
 * A non-literal `type` gets the attributes of every element it may render.
 */
export type InputProps<
  K extends InputType = 'text',
  T extends ElementType = InputElement<K>,
> = InputTypeProps<K> &
  (true extends IsUnion<InputElement<K>>
    ? { tag?: ElementType } & Omit<
        MixedControlAttributes<ElementOf<K>>,
        keyof InputTypeProps<K> | 'tag'
      >
    : PolymorphicExtras<InputTypeProps<K>, T>);

// React 19 drops a boolean `switch`; the empty string renders `switch=""`.
const switchAttributes = { role: 'switch', switch: '' } as object;

function Input<
  K extends InputType = 'text',
  T extends ElementType = InputElement<K>,
>({
  className,
  cssModule,
  type = 'text' as K,
  bsSize,
  valid,
  invalid,
  tag,
  plaintext,
  ghost,
  color,
  indeterminate,
  wrapperClassName,
  innerRef,
  ref,
  children,
  ...attributes
}: InputProps<K, T>) {
  const nodeRef = useRef<HTMLInputElement>(null);
  const setRef = useMergedRef(nodeRef, innerRef ?? ref);

  useLayoutEffect(() => {
    if (indeterminate !== undefined && nodeRef.current) {
      nodeRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  if (type === 'range') {
    return (
      <Range
        {...(attributes as Omit<RangeProps, 'color'>)}
        className={wrapperClassName}
        inputClassName={className}
        color={color}
        valid={valid}
        invalid={invalid}
        innerRef={setRef}
        cssModule={cssModule}
      />
    );
  }

  const selectInput = type === 'select';
  const isSwitch = type === 'switch';
  const isCheck = type === 'checkbox' || type === 'radio';
  let Tag: ElementType =
    tag ?? (selectInput || type === 'textarea' ? type : 'input');
  let formControlClass: string | undefined;
  let sizeClass: string | undefined;

  if (plaintext) {
    formControlClass = 'form-control-plaintext';
    sizeClass = bsSize && `form-control-${bsSize}`;
    Tag = tag ?? 'input';
  } else if (isCheck) {
    const check = type === 'checkbox' ? 'check' : 'radio';
    formControlClass = check;
    sizeClass = bsSize && `${check}-${bsSize}`;
  } else if (ghost) {
    formControlClass = 'form-ghost';
  } else if (!isSwitch) {
    formControlClass = 'form-control';
    sizeClass = bsSize && `form-control-${bsSize}`;
  }

  const classes = mapToCssModules(
    classNames(
      className,
      invalid && 'is-invalid',
      valid && 'is-valid',
      sizeClass,
      formControlClass,
      isCheck && themeClass(color),
    ),
    cssModule,
  );

  if (
    children &&
    !(plaintext || selectInput || typeof Tag !== 'string' || Tag === 'select')
  ) {
    warnOnce(
      `Input with a type of "${type}" cannot have children. Please use "value"/"defaultValue" instead.`,
    );
    children = undefined;
  }

  const control = (
    <Tag
      {...attributes}
      {...(isSwitch ? switchAttributes : undefined)}
      type={
        Tag === 'input' || typeof tag === 'function'
          ? isSwitch
            ? 'checkbox'
            : type
          : undefined
      }
      ref={setRef}
      className={classes || undefined}
      aria-invalid={invalid}
    >
      {children}
    </Tag>
  );

  if (!isSwitch) return control;

  return (
    <div
      className={mapToCssModules(
        classNames(
          wrapperClassName,
          'switch',
          bsSize && `switch-${bsSize}`,
          themeClass(color),
        ),
        cssModule,
      )}
    >
      {control}
    </div>
  );
}

export default Input;

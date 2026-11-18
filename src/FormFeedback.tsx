import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface FormFeedbackOwnProps {
  className?: string;
  cssModule?: CSSModule;
  /** Render as `valid-*` instead of `invalid-*` */
  valid?: boolean;
  /** Render as a tooltip (`.tooltip.invalid-tooltip`) instead of block feedback */
  tooltip?: boolean;
}

/**
 * Validation message (`.invalid-feedback`/`.valid-feedback`). Shown when it's a later sibling of a
 * control with `.is-invalid`/`.is-valid`, or inside a `FormField` holding a check or input group in
 * that state.
 */

export type FormFeedbackProps<T extends ElementType = 'div'> =
  FormFeedbackOwnProps & PolymorphicExtras<FormFeedbackOwnProps, T>;

function FormFeedback<T extends ElementType = 'div'>({
  className,
  cssModule,
  valid,
  tooltip,
  tag,
  ...attributes
}: FormFeedbackProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const validMode = tooltip ? 'tooltip' : 'feedback';
  const classes = mapToCssModules(
    classNames(
      className,
      tooltip && 'tooltip',
      valid ? `valid-${validMode}` : `invalid-${validMode}`,
    ),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default FormFeedback;

import type { ElementType, HTMLAttributes, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  responsiveClass,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

/** Breakpoints with a `{bp}:stepper-horizontal` variant (container queries). */
export type StepperBreakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'xxl';

export interface StepperOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /**
   * Lay steps out horizontally: `true` always (`.stepper-horizontal`), a breakpoint from that
   * container width up (`.md:stepper-horizontal`). Steppers are vertical by default. The responsive
   * variants are container queries, so they need an ancestor with `container-type: inline-size`
   * (`overflow` provides one).
   */
  horizontal?: boolean | StepperBreakpoint;
  /** Wrap in a horizontally scrolling `div.stepper-overflow` (also a size container) */
  overflow?: boolean;
  /** Extra attributes for the `div.stepper-overflow` wrapper */
  overflowProps?: HTMLAttributes<HTMLDivElement>;
}

export type StepperProps<T extends ElementType = 'ol'> = StepperOwnProps &
  PolymorphicExtras<StepperOwnProps, T>;

/** Ordered list of steps (`ol.stepper`); children are `StepperItem`s. */
function Stepper<T extends ElementType = 'ol'>({
  className,
  cssModule,
  innerRef,
  ref,
  horizontal = false,
  overflow = false,
  overflowProps,
  tag,
  ...attributes
}: StepperProps<T>) {
  const classes = mapToCssModules(
    classNames(
      className,
      'stepper',
      horizontal && responsiveClass(horizontal, 'stepper-horizontal'),
    ),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'ol';
  const stepper = (
    <Tag {...attributes} className={classes} ref={innerRef ?? ref} />
  );

  if (!overflow) return stepper;
  return (
    <div
      {...overflowProps}
      className={mapToCssModules(
        classNames(overflowProps?.className, 'stepper-overflow'),
        cssModule,
      )}
    >
      {stepper}
    </div>
  );
}

export default Stepper;

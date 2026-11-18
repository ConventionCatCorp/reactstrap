import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type PolymorphicExtras,
  type ThemeColor,
} from './utils';

export interface StepperItemOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /** Completed or current step (`.active`) */
  active?: boolean;
  /** The current step: `aria-current="step"`, implies `active` */
  current?: boolean;
  /** Theme color of the active marker and track (`.theme-*`); unset for primary */
  color?: ThemeColor | null;
}

export type StepperItemProps<T extends ElementType = 'li'> =
  StepperItemOwnProps & PolymorphicExtras<StepperItemOwnProps, T>;

/** One step of a `Stepper` (`li.stepper-item`). */
function StepperItem<T extends ElementType = 'li'>({
  className,
  cssModule,
  innerRef,
  ref,
  active = false,
  current = false,
  color,
  tag,
  ...attributes
}: StepperItemProps<T>) {
  const classes = mapToCssModules(
    classNames(
      className,
      'stepper-item',
      (active || current) && 'active',
      themeClass(color),
    ),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'li';

  return (
    <Tag
      aria-current={current ? 'step' : undefined}
      {...attributes}
      className={classes}
      ref={innerRef ?? ref}
    />
  );
}

export default StepperItem;

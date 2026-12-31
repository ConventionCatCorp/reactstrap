import type { CSSProperties, ElementType, ReactNode } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';

export interface ProgressOwnProps {
  /** Enable animation to bar */
  readonly animated?: boolean;
  /** Render only the bar (use inside a `multi` Progress) */
  readonly bar?: boolean;
  readonly barAriaLabelledBy?: string;
  readonly barAriaValueText?: string;
  readonly barClassName?: string;
  readonly barStyle?: CSSProperties;
  readonly children?: ReactNode;
  /** Add custom class */
  readonly className?: string;
  /** Change underlying component's CSS base class name */
  readonly cssModule?: CSSModule;
  /** Add custom color to the progress bar */
  readonly color?: ThemeColor;
  /** Maximum value of progress */
  readonly max?: string | number;
  /** Minimum value of progress, defaults to zero */
  readonly min?: string | number;
  /** Render children (bars) instead of a single bar */
  readonly multi?: boolean;
  /** Add stripes to progress bar */
  readonly striped?: boolean;
  readonly style?: CSSProperties;
  /** Current value of progress */
  readonly value?: string | number;
}

export type ProgressProps<T extends ElementType = 'div'> = ProgressOwnProps &
  PolymorphicExtras<ProgressOwnProps, T>;

function Progress<T extends ElementType = 'div'>({
  children,
  className,
  barClassName,
  cssModule,
  value = 0,
  min = 0,
  max = 100,
  animated,
  striped,
  color,
  bar,
  multi,
  tag,
  style,
  barStyle,
  barAriaValueText,
  barAriaLabelledBy,
  ...attributes
}: ProgressProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const percent = (Number(value) / Number(max)) * 100;

  const progressClasses = mapToCssModules(
    classNames(className, 'progress'),
    cssModule,
  );

  const progressBarClasses = mapToCssModules(
    classNames(
      'progress-bar',
      bar ? className || barClassName : barClassName,
      animated && 'progress-bar-animated',
      color && `bg-${color}`,
      (striped || animated) && 'progress-bar-striped',
    ),
    cssModule,
  );

  // aria-value* accept strings at runtime; React's types only allow numbers.
  const progressBarProps: Record<string, unknown> = {
    className: progressBarClasses,
    style: {
      ...(bar ? style : {}),
      ...barStyle,
      width: `${percent}%`,
    },
    role: 'progressbar',
    'aria-valuenow': value,
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-valuetext': barAriaValueText,
    'aria-labelledby': barAriaLabelledBy,
    children,
  };

  if (bar) {
    return <Tag {...attributes} {...progressBarProps} />;
  }

  return (
    <Tag {...attributes} style={style} className={progressClasses}>
      {multi ? children : <div {...progressBarProps} />}
    </Tag>
  );
}

export default Progress;

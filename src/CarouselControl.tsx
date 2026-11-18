import type { ButtonHTMLAttributes, MouseEvent, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type ButtonSize,
  type ButtonVariant,
  type CSSModule,
  type ThemeColor,
} from './utils';

export interface CarouselControlProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'color'
> {
  /** Set the direction of control button */
  direction: 'prev' | 'next';
  /** Function to be triggered on click */
  onClickHandler: () => void;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /** Screen reader text; defaults to `direction` */
  directionText?: string;
  /** Button size (`.btn-*`); `null` for the default size
   * @default 'sm'
   */
  size?: ButtonSize | null;
  /** Button style (`.btn-${variant}`); unset for a plain icon button */
  variant?: ButtonVariant;
  /** Theme color (`.theme-*`) */
  color?: ThemeColor | null;
  /** Add custom class */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** Previous/next `<button class="btn-icon">`. Clicking it stops the carousel's autoplay. */
function CarouselControl({
  direction,
  onClickHandler,
  cssModule,
  directionText,
  size = 'sm',
  variant,
  color,
  className,
  onClick,
  ...attributes
}: CarouselControlProps) {
  const classes = mapToCssModules(
    classNames(
      className,
      'btn-icon',
      size && `btn-${size}`,
      variant && `btn-${variant}`,
      themeClass(color),
    ),
    cssModule,
  );

  return (
    <button
      type="button"
      data-bs-slide={direction}
      {...attributes}
      className={classes}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        onClickHandler();
      }}
    >
      <span
        className={mapToCssModules(`carousel-icon-${direction}`, cssModule)}
        aria-hidden="true"
      />
      <span className={mapToCssModules('visually-hidden', cssModule)}>
        {directionText || direction}
      </span>
    </button>
  );
}

export default CarouselControl;

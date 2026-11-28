import {
  useLayoutEffect,
  useRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type Ref,
} from 'react';
import classNames from 'classnames';
import { useMergedRef } from './hooks';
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

/**
 * Previous/next `<button class="btn-icon">`. Clicking it stops the carousel's autoplay. When it
 * becomes `disabled` while focused (e.g. at the last slide), focus moves to the opposite control,
 * else to the focusable `.carousel-inner`, else it is dropped, so it isn't left on a disabled
 * button.
 */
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
  disabled,
  ref,
  ...attributes
}: CarouselControlProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const setRef = useMergedRef(buttonRef, ref);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    if (!disabled || !button || button.ownerDocument.activeElement !== button) {
      return;
    }
    const carousel = button.closest('.carousel');
    const opposite = direction === 'prev' ? 'next' : 'prev';
    const fallback =
      carousel?.querySelector<HTMLElement>(
        `[data-bs-slide="${opposite}"]:not(:disabled)`,
      ) ??
      carousel?.querySelector<HTMLElement>('.carousel-inner[tabindex="0"]');
    fallback?.focus({ preventScroll: true });
    // Browsers differ on when they drop focus from a disabled button
    if (button.ownerDocument.activeElement === button) button.blur();
  }, [disabled, direction]);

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
      ref={setRef}
      disabled={disabled}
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

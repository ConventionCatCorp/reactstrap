import {
  useContext,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type Ref,
} from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type ButtonSize,
  type ButtonVariant,
  type CSSModule,
  type ThemeColor,
} from './utils';
import { CarouselContext } from './CarouselContext';

export interface CarouselPlayPauseProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'color' | 'onToggle'
> {
  /**
   * Show the paused state (play icon). Defaults to the enclosing `Carousel`'s autoplay state;
   * when set, the button is controlled and only calls `onToggle`.
   */
  paused?: boolean;
  /** Called on click with the paused state the button switches to */
  onToggle?: (paused: boolean) => void;
  /** `aria-label` while paused
   * @default 'Play'
   */
  playLabel?: string;
  /** `aria-label` while playing
   * @default 'Pause'
   */
  pauseLabel?: string;
  /** Button size (`.btn-*`); `null` for the default size
   * @default 'sm'
   */
  size?: ButtonSize | null;
  /** Button style (`.btn-${variant}`); unset for a plain icon button */
  variant?: ButtonVariant;
  /** Theme color (`.theme-*`) */
  color?: ThemeColor | null;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /** Add custom class */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Play/pause toggle for an autoplaying `Carousel` (`.carousel-control-play-pause`); provides the
 * discoverable pause control WCAG 2.2.2 asks for.
 */
function CarouselPlayPause({
  paused: pausedProp,
  onToggle,
  playLabel = 'Play',
  pauseLabel = 'Pause',
  size = 'sm',
  variant,
  color,
  cssModule,
  className,
  onClick,
  ...attributes
}: CarouselPlayPauseProps) {
  const { playing, setPlaying } = useContext(CarouselContext);
  const paused = pausedProp ?? !playing;

  const classes = mapToCssModules(
    classNames(
      className,
      'btn-icon',
      size && `btn-${size}`,
      variant && `btn-${variant}`,
      themeClass(color),
      'carousel-control-play-pause',
      paused && 'paused',
    ),
    cssModule,
  );

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (pausedProp === undefined) setPlaying?.(paused);
    onToggle?.(!paused);
  };

  return (
    <button
      type="button"
      aria-label={paused ? playLabel : pauseLabel}
      {...attributes}
      className={classes}
      onClick={handleClick}
    >
      <span
        className={mapToCssModules('carousel-icon-pause', cssModule)}
        aria-hidden="true"
      />
      <span
        className={mapToCssModules('carousel-icon-play', cssModule)}
        aria-hidden="true"
      />
    </button>
  );
}

export default CarouselPlayPause;

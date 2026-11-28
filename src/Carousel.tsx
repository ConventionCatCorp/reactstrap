import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import CarouselItem, { type CarouselItemProps } from './CarouselItem';
import { CarouselContext } from './CarouselContext';
import { mapToCssModules, type CSSModule } from './utils';

/** Share of a slide that must be visible before a user scroll makes it the active one. */
const VISIBLE_THRESHOLD = 0.6;
/** Fallback for browsers without `scrollend`: how long a programmatic smooth scroll may take. */
const SCROLL_TIMEOUT = 1000;
/** Grace period after a programmatic scroll during which late intersection reports are ignored. */
const SETTLE_DELAY = 50;

export interface CarouselProps extends HTMLAttributes<HTMLDivElement> {
  /** Index of the active slide
   * @default 0
   */
  activeIndex?: number;
  /** Advance to the next slide (update `activeIndex`); called by autoplay and ArrowRight (ArrowLeft in RTL) */
  next: () => void;
  /** Go back to the previous slide (update `activeIndex`); called by ArrowLeft (ArrowRight in RTL) */
  previous: () => void;
  /**
   * Called with the slide the user scrolled/swiped to. Update `activeIndex` from it to keep the
   * indicators in sync.
   */
  onSlide?: (index: number) => void;
  /** ArrowLeft/ArrowRight call `previous`/`next` (swapped in RTL) while focus is inside the
   * carousel
   * @default true
   */
  keyboard?: boolean;
  /** `'hover'` pauses autoplay while the pointer is over the carousel
   * @default 'hover'
   */
  pause?: 'hover' | false;
  /**
   * Cycle through the slides by calling `next` every `interval`. Any user interaction (controls,
   * indicators, keyboard, swipe) stops it for good; add a `CarouselPlayPause` to let users
   * resume (WCAG 2.2.2).
   * @default false
   */
  autoplay?: boolean;
  /** Autoplay delay in ms; `false`/`0` disables cycling
   * @default 5000
   */
  interval?: number | string | boolean;
  /**
   * `CarouselItem`s go into `.carousel-inner` (placed where the first item is); everything
   * else (controls, indicators, any markup) renders in source order around it.
   */
  children?: ReactNode;
  /** called when the mouse enters the Carousel */
  mouseEnter?: (e: MouseEvent<HTMLDivElement>) => void;
  /** called when the mouse exits the Carousel */
  mouseLeave?: (e: MouseEvent<HTMLDivElement>) => void;
  /** Crossfade slides instead of scrolling (`.carousel-fade`) */
  fade?: boolean;
  /** Lay the non-slide children over the slides, wrapped in `.carousel-overlay-controls` */
  overlay?: boolean;
  /** Snap the active slide to the center (`.carousel-center`) */
  center?: boolean;
  /** Let each slide size itself (`.carousel-auto`) */
  auto?: boolean;
  /** Number of slides visible at once (`--bs-carousel-items`) */
  itemsPerView?: number;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /** Add custom class */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

function isItem(child: ReactNode): child is ReactElement<CarouselItemProps> {
  return isValidElement(child) && child.type === CarouselItem;
}

function intervalMs(interval: CarouselProps['interval']): number {
  if (interval === true) return 5000;
  if (!interval) return 0;
  return typeof interval === 'number' ? interval : parseInt(interval, 10) || 0;
}

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Horizontal scroll needed to rest `item` where scroll-snap would put it (RTL-aware). */
function scrollDelta(inner: HTMLElement, item: HTMLElement, center: boolean) {
  const view = inner.getBoundingClientRect();
  const rect = item.getBoundingClientRect();
  if (center) {
    return rect.left + rect.width / 2 - (view.left + view.width / 2);
  }
  const style = getComputedStyle(inner);
  const pad = parseFloat(style.scrollPaddingInlineStart) || 0;
  return style.direction === 'rtl'
    ? rect.right - (view.right - pad)
    : rect.left - (view.left + pad);
}

/**
 * Bootstrap 6 scroll-snap carousel. Controlled: the parent owns `activeIndex` and moves it in
 * `next`/`previous`/`onSlide`; the carousel scrolls `.carousel-inner` to the active slide.
 */
function Carousel({
  activeIndex = 0,
  next,
  previous,
  onSlide,
  keyboard = true,
  pause = 'hover',
  autoplay = false,
  interval = 5000,
  mouseEnter,
  mouseLeave,
  fade = false,
  overlay = false,
  center = false,
  auto = false,
  itemsPerView,
  cssModule,
  className,
  style,
  children,
  onKeyDown,
  onClick,
  onMouseEnter,
  onMouseLeave,
  ...attributes
}: CarouselProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(autoplay);
  const [prevAutoplay, setPrevAutoplay] = useState(autoplay);
  if (autoplay !== prevAutoplay) {
    setPrevAutoplay(autoplay);
    setPlaying(autoplay);
  }
  const [hovered, setHovered] = useState(false);
  const delay = intervalMs(interval);
  const cycling = playing && !hovered && delay > 0;

  // Latest values for the effects/observer without re-subscribing.
  const latest = useRef({ next, activeIndex, onSlide });
  useEffect(() => {
    latest.current = { next, activeIndex, onSlide };
  });

  const programmatic = useRef(false);

  // Autoplay: one timeout per slide, re-armed whenever the active slide changes.
  useEffect(() => {
    if (!cycling) return undefined;
    const timer = setTimeout(() => latest.current.next(), delay);
    return () => clearTimeout(timer);
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- re-arm per slide
  }, [cycling, delay, activeIndex]);

  // Scroll `.carousel-inner` to the active slide (instantly on mount).
  const mounted = useRef(false);
  useEffect(() => {
    const first = !mounted.current;
    mounted.current = true;
    const inner = innerRef.current;
    if (fade || !inner || typeof inner.scrollTo !== 'function') return;
    const item = inner.children[activeIndex] as HTMLElement | undefined;
    if (!item) return;
    const delta = scrollDelta(inner, item, center);
    if (Math.abs(delta) < 1) return;

    const smooth = !first && !prefersReducedMotion();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      inner.removeEventListener('scrollend', settle);
      clearTimeout(timer);
      inner.style.scrollSnapType = '';
      programmatic.current = false;
    };
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(finish, SETTLE_DELAY);
    };

    programmatic.current = true;
    // `scroll-snap-stop: always` would stop a multi-slide jump at the first snap point.
    inner.style.scrollSnapType = 'none';
    inner.addEventListener('scrollend', settle);
    timer = setTimeout(finish, smooth ? SCROLL_TIMEOUT : SETTLE_DELAY);
    inner.scrollTo({
      left: inner.scrollLeft + delta,
      behavior: smooth ? 'smooth' : 'instant',
    });
    return finish;
  }, [activeIndex, fade, center]);

  const items = Children.toArray(children).filter(isItem);
  const itemCount = items.length;

  // Report user scrolls/swipes: the left-most (near) fully visible slide becomes active.
  useEffect(() => {
    const inner = innerRef.current;
    if (fade || !inner || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const ratios = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(
            entry.target,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        }
        if (programmatic.current) return;
        const visible = Array.from(inner.children, (el) => ratios.get(el) ?? 0);
        const max = Math.max(...visible);
        if (max < VISIBLE_THRESHOLD) return;
        const index = visible.findIndex((ratio) => ratio >= max - 0.05);
        if (index === latest.current.activeIndex) return;
        setPlaying(false);
        latest.current.onSlide?.(index);
      },
      { root: inner, threshold: [0, VISIBLE_THRESHOLD, 1] },
    );
    for (const el of Array.from(inner.children)) observer.observe(el);
    return () => observer.disconnect();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- re-observe new slides
  }, [fade, itemCount]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (!keyboard || e.defaultPrevented) return;
    const target = e.target as HTMLElement;
    if (
      /^(input|textarea|select)$/i.test(target.tagName) ||
      target.isContentEditable
    ) {
      return;
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    setPlaying(false);
    // The arrow pointing in the reading direction goes forward
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next();
    else previous();
  };

  // Controls and indicators are user interaction: stop autoplay for good.
  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    if ((e.target as Element).closest?.('[data-bs-slide],[data-bs-slide-to]')) {
      setPlaying(false);
    }
  };

  const handleMouseEnter = (e: MouseEvent<HTMLDivElement>) => {
    if (pause === 'hover') setHovered(true);
    onMouseEnter?.(e);
    mouseEnter?.(e);
  };

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    setHovered(false);
    onMouseLeave?.(e);
    mouseLeave?.(e);
  };

  const context = useMemo(
    () => ({ activeIndex, playing, setPlaying }),
    [activeIndex, playing],
  );

  const classes = mapToCssModules(
    classNames(
      className,
      'carousel',
      overlay && 'carousel-overlay',
      fade && 'carousel-fade',
      center && 'carousel-center',
      auto && 'carousel-auto',
      cycling && 'carousel-playing',
    ),
    cssModule,
  );

  const cssVars = {
    ...(itemsPerView !== undefined && { '--bs-carousel-items': itemsPerView }),
    ...(cycling && { '--bs-carousel-interval': `${delay}ms` }),
  } as CSSProperties;

  const all = Children.toArray(children);
  const firstItem = all.findIndex(isItem);
  const others = all.filter((child) => !isItem(child));
  const before = firstItem < 0 ? others : all.slice(0, firstItem);
  const after = others.slice(before.length);

  /* oxlint-disable jsx-a11y/no-noninteractive-tabindex -- scroll container must be focusable */
  const inner = (
    <div
      className={mapToCssModules('carousel-inner', cssModule)}
      ref={innerRef}
      tabIndex={keyboard && !fade ? 0 : undefined}
      onPointerDown={() => setPlaying(false)}
    >
      {items.map((item, index) =>
        cloneElement(item, { active: index === activeIndex }),
      )}
    </div>
  );
  /* oxlint-enable jsx-a11y/no-noninteractive-tabindex */

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- delegates to its controls
    <div
      {...attributes}
      className={classes}
      style={{ ...style, ...cssVars }}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <CarouselContext.Provider value={context}>
        {overlay ? (
          <>
            {inner}
            {others.length > 0 && (
              <div
                className={mapToCssModules(
                  'carousel-overlay-controls',
                  cssModule,
                )}
              >
                {others}
              </div>
            )}
          </>
        ) : (
          <>
            {before}
            {inner}
            {after}
          </>
        )}
      </CarouselContext.Provider>
    </div>
  );
}

export default Carousel;

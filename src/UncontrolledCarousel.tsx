import { useState } from 'react';
import Carousel, { type CarouselProps } from './Carousel';
import CarouselItem from './CarouselItem';
import CarouselControl from './CarouselControl';
import CarouselIndicators, {
  type CarouselIndicatorItem,
} from './CarouselIndicators';
import CarouselPlayPause from './CarouselPlayPause';

export interface UncontrolledCarouselItem extends CarouselIndicatorItem {
  /** Image source */
  src: string;
  /** Image alt text */
  altText?: string;
}

export interface UncontrolledCarouselProps extends Omit<
  CarouselProps,
  'activeIndex' | 'next' | 'previous' | 'children'
> {
  /** Slides to render (`caption` labels the slide's indicator) */
  items: UncontrolledCarouselItem[];
  /** Show the indicators
   * @default true
   */
  indicators?: boolean;
  /** Show the previous/next controls
   * @default true
   */
  controls?: boolean;
  /** Show a play/pause button; defaults to on when `autoplay` is set */
  playPause?: boolean;
  /** Initially active slide
   * @default 0
   */
  defaultActiveIndex?: number;
  /** `'wrap'` jumps from the last slide to the first (and back); `'stop'` halts at the ends and
   * disables the controls there
   * @default 'wrap'
   */
  ends?: 'wrap' | 'stop';
  /** Override the built-in "next" handler */
  next?: () => void;
  /** Override the built-in "previous" handler */
  previous?: () => void;
  /** Override the built-in indicator click handler */
  goToIndex?: (idx: number) => void;
}

function UncontrolledCarousel({
  defaultActiveIndex = 0,
  indicators = true,
  controls = true,
  playPause,
  ends = 'wrap',
  items,
  next: nextProp,
  previous: previousProp,
  goToIndex,
  onSlide,
  autoplay = false,
  overlay,
  ...props
}: UncontrolledCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(defaultActiveIndex);
  const last = items.length - 1;
  const stop = ends === 'stop';
  const atStart = stop && activeIndex <= 0;
  const atEnd = stop && activeIndex >= last;

  const next =
    nextProp ??
    (() => {
      if (atEnd) return;
      setActiveIndex((i) => (i >= last ? 0 : i + 1));
    });
  const previous =
    previousProp ??
    (() => {
      if (atStart) return;
      setActiveIndex((i) => (i <= 0 ? last : i - 1));
    });
  const goTo = goToIndex ?? setActiveIndex;

  const slides = items.map((item) => (
    <CarouselItem key={item.key || item.src}>
      <img className="d-block w-100" src={item.src} alt={item.altText} />
    </CarouselItem>
  ));

  const indicatorsEl = indicators && (
    <CarouselIndicators items={items} onClickHandler={goTo} />
  );
  const prevEl = controls && (
    <CarouselControl
      direction="prev"
      directionText="Previous"
      disabled={atStart}
      onClickHandler={previous}
    />
  );
  const nextEl = controls && (
    <CarouselControl
      direction="next"
      directionText="Next"
      disabled={atEnd}
      onClickHandler={next}
    />
  );
  const playPauseEl = (playPause ?? autoplay) && <CarouselPlayPause />;

  return (
    <Carousel
      {...props}
      autoplay={autoplay}
      overlay={overlay}
      activeIndex={activeIndex}
      next={next}
      previous={previous}
      onSlide={(index) => {
        setActiveIndex(index);
        onSlide?.(index);
      }}
    >
      {slides}
      {overlay ? (
        <>
          {prevEl}
          {indicatorsEl}
          <div>
            {playPauseEl}
            {nextEl}
          </div>
        </>
      ) : (
        <div className="d-flex justify-content-between align-items-center">
          {indicatorsEl || <span />}
          <div>
            {playPauseEl}
            {prevEl}
            {nextEl}
          </div>
        </div>
      )}
    </Carousel>
  );
}

export default UncontrolledCarousel;

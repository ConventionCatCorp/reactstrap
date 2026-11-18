import { useState } from 'react';
import {
  Carousel,
  CarouselItem,
  CarouselControl,
  CarouselIndicators,
  CarouselPlayPause,
  type CarouselProps,
} from '@conventioncatcorp/reactstrap';

const items = [
  {
    src: 'https://picsum.photos/id/123/1200/400',
    altText: 'Slide 1',
    caption: 'Slide 1',
    key: 1,
  },
  {
    src: 'https://picsum.photos/id/456/1200/400',
    altText: 'Slide 2',
    caption: 'Slide 2',
    key: 2,
  },
  {
    src: 'https://picsum.photos/id/678/1200/400',
    altText: 'Slide 3',
    caption: 'Slide 3',
    key: 3,
  },
  {
    src: 'https://picsum.photos/id/790/1200/400',
    altText: 'Slide 4',
    caption: 'Slide 4',
    key: 4,
  },
];

function Example(args: Partial<CarouselProps>) {
  const [activeIndex, setActiveIndex] = useState(0);

  const next = () => setActiveIndex((i) => (i + 1) % items.length);
  const previous = () =>
    setActiveIndex((i) => (i + items.length - 1) % items.length);

  const prevControl = (
    <CarouselControl
      direction="prev"
      directionText="Previous"
      onClickHandler={previous}
      variant={args.overlay ? 'subtle' : undefined}
      color={args.overlay ? 'secondary' : undefined}
    />
  );
  const nextControl = (
    <CarouselControl
      direction="next"
      directionText="Next"
      onClickHandler={next}
      variant={args.overlay ? 'subtle' : undefined}
      color={args.overlay ? 'secondary' : undefined}
    />
  );
  const indicators = (
    <CarouselIndicators items={items} onClickHandler={setActiveIndex} />
  );

  return (
    <Carousel
      {...args}
      activeIndex={activeIndex}
      next={next}
      previous={previous}
      onSlide={setActiveIndex}
    >
      {items.map((item) => (
        <CarouselItem key={item.key}>
          <img
            src={item.src}
            alt={item.altText}
            className="d-block w-100 rounded-5"
          />
        </CarouselItem>
      ))}
      {args.overlay ? (
        <>
          {prevControl}
          {indicators}
          {nextControl}
        </>
      ) : (
        <div className="d-flex justify-content-between align-items-center">
          {indicators}
          <div>
            {args.autoplay && <CarouselPlayPause />}
            {prevControl}
            {nextControl}
          </div>
        </div>
      )}
    </Carousel>
  );
}

export default Example;

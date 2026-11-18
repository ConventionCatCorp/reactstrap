import type { Meta } from '@storybook/react-vite';
import {
  Carousel,
  CarouselItem,
  CarouselControl,
  CarouselIndicators,
  CarouselPlayPause,
  type CarouselProps,
} from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Carousel',
  component: Carousel,
  subcomponents: {
    CarouselItem,
    CarouselControl,
    CarouselIndicators,
    CarouselPlayPause,
  },
  parameters: {
    docs: {
      description: {
        component: `
[Bootstrap Carousel](https://getbootstrap.com/docs/6.0/components/carousel/)

A scroll-snap slideshow. \`CarouselItem\`s go into \`.carousel-inner\`; controls, indicators and any
other children render in source order around it (or over the slides with \`overlay\`). The parent owns
\`activeIndex\`: update it from \`next\`, \`previous\`, the indicators and \`onSlide\` (user swipes).
Autoplay stops for good on any user interaction; add \`CarouselPlayPause\` so users can pause/resume.
        `,
      },
    },
  },
} satisfies Meta<CarouselProps>;

export { default as Carousel } from './examples/Carousel/Carousel';
export { default as Uncontrolled } from './examples/Carousel/Uncontrolled';

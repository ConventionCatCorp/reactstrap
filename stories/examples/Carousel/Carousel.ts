import type { StoryObj } from '@storybook/react-vite';
import Example from './CarouselExample';
import code from './CarouselExample?raw';

export default {
  render: Example,
  args: {
    autoplay: false,
    fade: false,
    overlay: false,
    center: false,
    itemsPerView: 1,
  },
  parameters: {
    docs: {
      source: {
        code,
        language: 'tsx',
      },
    },
  },
} satisfies StoryObj<typeof Example>;

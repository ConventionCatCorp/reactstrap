import type { StoryObj } from '@storybook/react-vite';
import Example from './MenuExample';
import code from './MenuExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      source: {
        code,
        language: 'tsx',
      },
    },
  },
  args: {
    placement: 'bottom-start',
    autoClose: true,
    translucent: false,
    scrollable: false,
    flip: true,
  },
  argTypes: {
    placement: {
      control: { type: 'select' },
      options: [
        'bottom-start',
        'bottom-end',
        'top-start',
        'top-end',
        'end-start',
        'start-start',
      ],
    },
    autoClose: {
      control: { type: 'select' },
      options: [true, false, 'inside', 'outside'],
    },
  },
} satisfies StoryObj<typeof Example>;

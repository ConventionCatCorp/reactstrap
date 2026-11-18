import type { StoryObj } from '@storybook/react-vite';
import Example from './AnimationExample';
import Animation from './AnimationExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      source: {
        code: Animation,
        language: 'tsx',
        type: 'auto',
      },
      description: {
        story:
          "`animation` picks the transition: `'fade'` (default), `'slide-up'`, `'slide-down'`, or `false` for none (`.dialog-instant`).",
      },
    },
  },
} satisfies StoryObj<typeof Example>;

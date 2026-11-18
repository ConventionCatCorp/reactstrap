import type { StoryObj } from '@storybook/react-vite';
import Example from './DrawerExample';
import DrawerExample from './DrawerExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      source: {
        code: DrawerExample,
        language: 'tsx',
        type: 'auto',
      },
    },
  },
  args: {
    backdrop: true,
    animation: true,
    sheet: false,
    translucent: false,
    scrollable: false,
  },
  argTypes: {
    direction: {
      control: { type: 'select' },
      options: ['start', 'end', 'top', 'bottom', 'fullscreen'],
    },
  },
} satisfies StoryObj<typeof Example>;

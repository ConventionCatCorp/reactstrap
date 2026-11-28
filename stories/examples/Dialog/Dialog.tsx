import type { StoryObj } from '@storybook/react-vite';
import Example from './DialogExample';
import DialogExample from './DialogExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      source: {
        code: DialogExample,
        language: 'tsx',
        type: 'auto',
      },
    },
  },
  args: {
    fullscreen: false,
    size: undefined,
    backdrop: true,
    animation: 'fade',
    modal: true,
    scrollable: false,
  },
  argTypes: {
    animation: {
      control: { type: 'select' },
      options: ['fade', 'slide-up', 'slide-down', false],
    },
    fullscreen: {
      control: { type: 'select' },
      options: ['', true, 'sm', 'md', 'lg', 'xl'],
    },
    size: {
      control: { type: 'select' },
      options: ['', 'sm', 'lg', 'xl', '2xl'],
    },
  },
} satisfies StoryObj<typeof Example>;

import type { StoryObj } from '@storybook/react-vite';
import Example from './AutoHideExample';
import AutoHide from './AutoHideExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      source: {
        code: AutoHide,
        language: 'tsx',
        type: 'auto',
      },
      description: {
        story:
          'By default a tooltip stays open while hovered (WCAG 1.4.13); `autohide` hides it when the pointer leaves the target.',
      },
    },
  },
} satisfies StoryObj<typeof Example>;

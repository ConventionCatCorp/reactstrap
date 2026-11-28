import type { StoryObj } from '@storybook/react-vite';
import Example from './BackdropExample';
import BackdropExample from './BackdropExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      description: {
        story:
          'With `backdrop="static"` a backdrop click plays a bounce instead of closing; `keyboard={false}` does the same for Escape. `backdrop={false}` ignores backdrop clicks and makes the backdrop transparent; the page behind stays inert.',
      },
      source: {
        code: BackdropExample,
        language: 'tsx',
        type: 'auto',
      },
    },
  },
} satisfies StoryObj<typeof Example>;

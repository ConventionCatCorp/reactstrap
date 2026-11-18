import type { StoryObj } from '@storybook/react-vite';
import Example from './AccordionVariantsExample';
import code from './AccordionVariantsExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      description: {
        story:
          '`size="sm"`, `gap`, `color` and the header `icon` customise the look.',
      },
      source: {
        code,
        language: 'tsx',
      },
    },
  },
} satisfies StoryObj<typeof Example>;

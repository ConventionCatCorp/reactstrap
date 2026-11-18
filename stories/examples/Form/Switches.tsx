import type { StoryObj } from '@storybook/react-vite';
import Example from './SwitchesExample';
import SwitchesExample from './SwitchesExample?raw';

export default {
  render: Example,
  parameters: {
    docs: {
      source: {
        code: SwitchesExample,
        language: 'tsx',
        type: 'auto',
      },
      description: {
        story:
          '`<Input type="switch">` renders `<div class="switch"><input type="checkbox" role="switch" switch></div>`. `bsSize` and `color` go on the `.switch` wrapper (`wrapperClassName` adds classes there); `className`, `valid`/`invalid`, the ref and every other attribute go on the native input. Put it in a `FormField` with a plain `<label htmlFor>`.',
      },
    },
  },
} satisfies StoryObj<typeof Example>;

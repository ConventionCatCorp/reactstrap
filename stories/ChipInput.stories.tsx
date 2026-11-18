import type { Meta } from '@storybook/react-vite';
import { ChipInput } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/ChipInput',
  component: ChipInput,
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 chip input (\`.chip-input\`): chips followed by a ghost text input. Enter, the
separator, a paste or leaving the field adds chips. Select chips with the mouse (Ctrl/Cmd-click
toggles, Shift-click extends) or keyboard (←/→, Shift for ranges, Home/End, Ctrl/Cmd+A), remove
the selection with Backspace/Delete. Changes are announced through a visually hidden live region.
        `,
      },
    },
  },
} satisfies Meta<typeof ChipInput>;

export { default as ChipInput } from './examples/ChipInput/ChipInput';
export { default as Options } from './examples/ChipInput/Options';

import type { Meta } from '@storybook/react-vite';
import { Chip } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Chip',
  component: Chip,
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 chip (\`.chip\`): a compact tag or token with an optional icon/image and dismiss
button. For an editable list of chips, see
\`Combobox editable multiple\`.
        `,
      },
    },
  },
} satisfies Meta<typeof Chip>;

export { default as Chip } from './examples/Chip/Chip';
export { default as Dismissible } from './examples/Chip/Dismissible';

import type { Meta } from '@storybook/react-vite';
import { Avatar, AvatarStack } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Avatar',
  component: Avatar,
  subcomponents: { AvatarStack },
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 avatar (\`.avatar\`): an image or initials in a circle, with sizes, theme colors, a
presence indicator and overlapping stacks. A failed image falls back to the children.
        `,
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export { default as Avatar } from './examples/Avatar/Avatar';
export { default as Status } from './examples/Avatar/Status';
export { default as Stack } from './examples/Avatar/Stack';

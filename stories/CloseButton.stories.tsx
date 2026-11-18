import type { Meta } from '@storybook/react-vite';
import { CloseButton } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/CloseButton',
  component: CloseButton,
  parameters: {
    docs: {
      description: {
        component: `
  [Bootstrap CloseButton](https://getbootstrap.com/docs/6.0/components/close-button/)
  
  A generic close button for dismissing content like dialogs and alerts.
        `,
      },
    },
  },
} satisfies Meta<typeof CloseButton>;

export { default as CloseButton } from './examples/CloseButton/CloseButton';
export { default as CloseButtonDisabled } from './examples/CloseButton/Disabled';
export { default as CloseButtonOnDark } from './examples/CloseButton/White';

import type { Meta } from '@storybook/react-vite';
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
} from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Dialog',
  component: Dialog,
  subcomponents: { DialogHeader, DialogBody, DialogFooter },
  parameters: {
    docs: {
      description: {
        component: `
  [Bootstrap Dialog](https://getbootstrap.com/docs/6.0/components/dialog/)

  Dialogs for lightboxes, user notifications, or completely custom content, on a native \`<dialog>\`.
  A modal dialog opens with \`showModal()\`: it sits in the top layer with a \`::backdrop\`, the rest of
  the page is inert and \`dialog-open\` on \`<html>\` locks page scroll. It renders in place by default;
  pass \`container\` to portal it elsewhere.
  `,
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export { default as Dialog } from './examples/Dialog/Dialog';
export { default as Animation } from './examples/Dialog/Animation';
export { default as Backdrop } from './examples/Dialog/Backdrop';
export { default as CustomCloseButton } from './examples/Dialog/CustomCloseButton';
export { default as FocusAfterClose } from './examples/Dialog/FocusAfterClose';
export { default as Fullscreen } from './examples/Dialog/Fullscreen';
export { default as Nested } from './examples/Dialog/Nested';

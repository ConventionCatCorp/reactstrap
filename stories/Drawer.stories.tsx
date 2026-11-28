import type { Meta } from '@storybook/react-vite';
import {
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
} from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Drawer',
  component: Drawer,
  subcomponents: { DrawerHeader, DrawerBody, DrawerFooter },
  parameters: {
    docs: {
      description: {
        component: `
  [Bootstrap Drawer](https://getbootstrap.com/docs/6.0/components/drawer/)

  Hidden sidebars for navigation, shopping carts, and more, on a native \`<dialog>\` (was Offcanvas).
  \`responsive="md"\` makes it a drawer only below \`md\`; inside a \`Navbar\` it stays mounted so an
  expanded navbar shows its content inline (see the Navbar stories). On touch screens a swipe towards its
  edge calls \`toggle\`: from the \`DrawerHeader\` when there is one, so the body keeps scrolling.
  `,
      },
    },
  },
} satisfies Meta<typeof Drawer>;

export { default as Drawer } from './examples/Drawer/Drawer';

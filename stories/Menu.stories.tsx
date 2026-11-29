import type { Meta } from '@storybook/react-vite';
import {
  Menu,
  MenuToggle,
  MenuList,
  MenuItem,
  MenuHeader,
  MenuDivider,
  Submenu,
  ButtonMenu,
} from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Menu',
  component: Menu,
  subcomponents: {
    MenuToggle,
    MenuList,
    MenuItem,
    MenuHeader,
    MenuDivider,
    Submenu,
    ButtonMenu,
  },
  parameters: {
    docs: {
      description: {
        component: `
  [Bootstrap Menu](https://getbootstrap.com/docs/6.0/components/menu/)

  Toggleable, contextual overlays for lists of actions. \`Menu\` holds the state and renders no
  element: the \`MenuToggle\` and its \`MenuList\` (\`.menu\`) are siblings, and the list floats against
  the toggle with Floating UI (\`data-bs-placement\`). Arrow keys, Home/End and typeahead move between
  items (native form controls keep their own keys); Escape closes the current submenu or menu and
  refocuses its trigger. Long menus wrap and scroll within the available space (Floating UI \`size\`).
  A list portaled with \`container\` keeps its place in the Tab order right after the toggle.
  `,
      },
    },
  },
} satisfies Meta<typeof Menu>;

export { default as Menu } from './examples/Menu/Menu';
export { default as SplitButton } from './examples/Menu/Split';
export { default as Placement } from './examples/Menu/Placement';
export { default as Submenus } from './examples/Menu/Submenus';
export { default as ItemContent } from './examples/Menu/ItemContent';
export { default as DarkAndTranslucent } from './examples/Menu/Dark';
export { default as Container } from './examples/Menu/Container';
export { default as Uncontrolled } from './examples/Menu/Uncontrolled';
export { default as CustomContent } from './examples/Menu/Custom';

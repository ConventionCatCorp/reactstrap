import type { Meta } from '@storybook/react-vite';
import { Combobox, ComboboxItem } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Combobox',
  component: Combobox,
  subcomponents: { ComboboxItem },
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 combobox: a select-like \`button.form-control.combobox-toggle\` and a \`listbox\` menu of
\`ComboboxItem\`s, built on \`Menu\`. Single selection closes the menu and refocuses the toggle;
\`multiple\` keeps it open and summarises "N selected". \`search\` adds a filter box (opening clears
and focuses it; ↓ moves to the first match). \`name\` submits the value through a hidden input.
        `,
      },
    },
  },
} satisfies Meta<typeof Combobox>;

export { default as Combobox } from './examples/Combobox/Combobox';
export { default as Multiple } from './examples/Combobox/Multiple';
export { default as Search } from './examples/Combobox/Search';

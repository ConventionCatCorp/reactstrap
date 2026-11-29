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
Bootstrap 6 combobox: a \`listbox\` menu of \`ComboboxItem\`s, built on \`Menu\`, opened by a
select-like \`button.form-control.combobox-toggle\` or, with \`editable\`, a text input that filters
the options as you type. Single selection closes the menu and refocuses the control; \`multiple\`
keeps it open and summarises "N selected" (toggle) or renders removable chips (editable).
\`search\` adds a filter box to the toggle's menu; \`allowCustom\` accepts free-entry values.
\`name\` submits hidden inputs (one per value with \`multiple\`); a form reset restores the
initial selection.
        `,
      },
    },
  },
} satisfies Meta<typeof Combobox>;

export { default as Combobox } from './examples/Combobox/Combobox';
export { default as Multiple } from './examples/Combobox/Multiple';
export { default as Search } from './examples/Combobox/Search';
export { default as Editable } from './examples/Combobox/Editable';
export { default as Chips } from './examples/Combobox/Chips';
export { default as FreeEntry } from './examples/Combobox/FreeEntry';

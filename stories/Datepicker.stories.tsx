import type { Meta } from '@storybook/react-vite';
import {
  Datepicker,
  DatepickerCalendar,
} from '@conventioncatcorp/reactstrap/datepicker';

export default {
  title: 'Components/Datepicker',
  component: Datepicker,
  subcomponents: { DatepickerCalendar },
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 datepicker: [Vanilla Calendar Pro](https://vanilla-calendar.pro) styled by Bootstrap's
\`[data-vc]\` CSS, in a top-layer popup positioned with Floating UI. Separate entry point with an optional
peer:

\`\`\`sh
npm install vanilla-calendar-pro
\`\`\`

\`\`\`ts
import { Datepicker, DatepickerCalendar } from '@conventioncatcorp/reactstrap/datepicker';
\`\`\`

Values are ISO \`YYYY-MM-DD\` strings (\`string[]\`; a range is \`[start, end]\`). The input opens on
focus (unless \`showOnFocus={false}\`); outside presses, focus moving away, Escape and a completed
selection close it, with Menu-style motion (skipped with reduced motion). In \`single\` mode the
input accepts typed ISO or numeric locale dates; anything else clears the selection and fails
validation. The input shows the \`locale\` format, while \`name\` adds a hidden input submitting the
comma-joined ISO dates; a native form reset restores the initial selection. Arrow keys, Home/End and
PageUp/PageDown (Shift: by year) move through the dates.
        `,
      },
    },
  },
} satisfies Meta<typeof Datepicker>;

export { default as Datepicker } from './examples/Datepicker/Datepicker';
export { default as Modes } from './examples/Datepicker/Modes';
export { default as ButtonTrigger } from './examples/Datepicker/ButtonTrigger';
export { default as Adorned } from './examples/Datepicker/Adorned';
export { default as FormSubmission } from './examples/Datepicker/FormSubmission';
export { default as Inline } from './examples/Datepicker/Inline';

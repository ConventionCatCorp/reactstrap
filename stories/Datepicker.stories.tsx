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
\`[data-vc]\` CSS, in a popup positioned with Floating UI. Separate entry point with an optional peer:

\`\`\`sh
npm install vanilla-calendar-pro
\`\`\`

\`\`\`ts
import { Datepicker, DatepickerCalendar } from '@conventioncatcorp/reactstrap/datepicker';
\`\`\`

Values are ISO \`YYYY-MM-DD\` strings (\`string[]\`; a range is \`[start, end]\`). The input opens on
focus; outside presses, focus moving away and Escape close it, and a completed selection closes it
after 100ms. \`name\` adds a hidden input with the comma-joined dates.
        `,
      },
    },
  },
} satisfies Meta<typeof Datepicker>;

export { default as Datepicker } from './examples/Datepicker/Datepicker';
export { default as Modes } from './examples/Datepicker/Modes';
export { default as ButtonTrigger } from './examples/Datepicker/ButtonTrigger';
export { default as Adorned } from './examples/Datepicker/Adorned';
export { default as Inline } from './examples/Datepicker/Inline';

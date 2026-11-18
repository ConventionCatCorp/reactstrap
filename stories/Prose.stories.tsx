import type { Meta } from '@storybook/react-vite';
import { Prose } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Prose',
  component: Prose,
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 \`.prose\`: typography for unstyled long-form HTML such as rendered Markdown.
\`<Prose not>\` (\`.not-prose\`) opts a subtree back out.
        `,
      },
    },
  },
} satisfies Meta<typeof Prose>;

export { default as Prose } from './examples/Prose';

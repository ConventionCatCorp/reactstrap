import type { Meta } from '@storybook/react-vite';
import { Stepper, StepperItem } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Stepper',
  component: Stepper,
  subcomponents: { StepperItem },
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 stepper (\`ol.stepper\`): numbered steps of a multi-step flow, vertical by default.
Mark completed steps \`active\` and the current one \`current\` (\`aria-current="step"\`).
        `,
      },
    },
  },
} satisfies Meta<typeof Stepper>;

export { default as Stepper } from './examples/Stepper/Stepper';
export { default as Horizontal } from './examples/Stepper/Horizontal';

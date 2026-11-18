import type { Meta } from '@storybook/react-vite';
import { OtpInput } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/OtpInput',
  component: OtpInput,
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 one-time code field (\`.otp\`). A single native \`<input>\` backs the control, so SMS
autofill, password managers and screen readers see one field; the slots are drawn \`aria-hidden\`.
Typing overwrites the slot at the caret, Backspace clears and steps back, pastes are sanitized.
        `,
      },
    },
  },
} satisfies Meta<typeof OtpInput>;

export { default as OtpInput } from './examples/OtpInput/OtpInput';
export { default as Variants } from './examples/OtpInput/Variants';

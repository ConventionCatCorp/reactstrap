import type { Meta } from '@storybook/react-vite';
import { PasswordStrength } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/PasswordStrength',
  component: PasswordStrength,
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 password strength meter (\`.strength\` / \`.strength-bar\`) with a live text label. Scoring
matches Bootstrap's \`Strength\` plugin and is exported as \`scorePassword()\` /
\`usePasswordStrength()\`; pass \`scorer\` or \`strength\` to plug in your own rating.
        `,
      },
    },
  },
} satisfies Meta<typeof PasswordStrength>;

export { default as PasswordStrength } from './examples/PasswordStrength';

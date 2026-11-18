import type { Meta } from '@storybook/react-vite';
import {
  ButtonCheck,
  Form,
  FormAdorn,
  FormAdornIcon,
  FormAdornText,
  FormFeedback,
  FormField,
  FormFieldContent,
  FormFloating,
  FormGroup,
  Label,
  Input,
  FormText,
  Range,
} from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Forms',
  component: Form,
  subcomponents: {
    FormGroup,
    FormField,
    FormFieldContent,
    FormFloating,
    FormFeedback,
    Label,
    Input,
    FormText,
    Range,
    FormAdorn,
    FormAdornIcon,
    FormAdornText,
    ButtonCheck,
  },
  parameters: {
    docs: {
      description: {
        component: `
  [Bootstrap Forms](https://getbootstrap.com/docs/6.0/forms/overview/)

  Form controls, layout options, and custom components for creating a wide variety of forms.
  A \`FormField\` holds one label + control + help text + feedback; a \`FormGroup\` (a \`fieldset\`)
  groups several fields. Checkboxes, radios and switches take a plain \`<label htmlFor>\`.
  \`<Form validate>\` turns on Bootstrap's \`:user-invalid\` styles (\`data-bs-validate\`).
  `,
      },
    },
  },
} satisfies Meta<typeof Form>;

export { default as Input } from './examples/Form/Input';
export { default as Form } from './examples/Form/Form';
export { default as FormFeedback } from './examples/Form/FormFeedback';
export { default as FormGrid } from './examples/Form/FormGrid';
export { default as FormGridFormRow } from './examples/Form/FormGridFormRow';
export { default as FormInline } from './examples/Form/FormInline';
export { default as FloatingLabels } from './examples/Form/LabelFloating';
export { default as HiddenLabels } from './examples/Form/LabelHidden';
export { default as InlineCheckboxes } from './examples/Form/InlineCheckboxes';
export { default as InputGridSizing } from './examples/Form/InputGridSizing';
export { default as InputSizing } from './examples/Form/InputSizing';
export { default as InputType } from './examples/Form/InputType';
export { default as Switches } from './examples/Form/Switches';
export { default as Range } from './examples/Form/Range';
export { default as FormAdorn } from './examples/Form/FormAdorn';
export { default as ButtonCheck } from './examples/Form/ButtonCheck';
export { default as Validation } from './examples/Form/Validation';

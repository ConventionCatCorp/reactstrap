import { Stepper, StepperItem } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Stepper>
      <StepperItem active>Create account</StepperItem>
      <StepperItem current>Verify email</StepperItem>
      <StepperItem>Choose plan</StepperItem>
      <StepperItem>Done</StepperItem>
    </Stepper>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`active` fills a step and its track; `current` also sets `aria-current="step"`.',
    },
  },
};

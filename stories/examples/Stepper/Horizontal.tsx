import { Stepper, StepperItem } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex flex-column gap-4">
      <Stepper horizontal>
        <StepperItem active color="success">
          Cart
        </StepperItem>
        <StepperItem active color="success">
          Shipping
        </StepperItem>
        <StepperItem current>Payment</StepperItem>
        <StepperItem>Review</StepperItem>
      </Stepper>
      <Stepper horizontal="md" overflow>
        <StepperItem active>One</StepperItem>
        <StepperItem current>Two</StepperItem>
        <StepperItem>Three</StepperItem>
        <StepperItem>Four</StepperItem>
        <StepperItem>Five</StepperItem>
        <StepperItem>Six</StepperItem>
      </Stepper>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`horizontal` lays steps out in a row; a breakpoint (`sm`–`2xl`) only from that container width up, since the responsive variants are container queries. `overflow` wraps the stepper in a scrolling `div.stepper-overflow`, which is also the size container. `color` themes a step.',
    },
  },
};

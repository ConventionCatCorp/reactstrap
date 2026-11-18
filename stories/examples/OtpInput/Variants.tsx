import { OtpInput } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex flex-column gap-3">
      <OtpInput aria-label="Grouped" groups={[3, 3]} />
      <OtpInput aria-label="Connected" connected length={4} />
      <OtpInput aria-label="Masked" mask defaultValue="123" length={4} />
      <OtpInput
        aria-label="Alphanumeric"
        type="alphanumeric"
        length={8}
        groups={[4, 4]}
        separator="-"
      />
      <OtpInput aria-label="Small" bsSize="sm" invalid />
      <OtpInput aria-label="Large" bsSize="lg" disabled />
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`groups` draws a `separator` between slot groups, `connected` joins the slots, `mask` hides the characters. `type` (`numeric`, `alphanumeric`, `alpha`) sets `inputmode`/`pattern` and filters input. `bsSize`, `valid`/`invalid` and `disabled` as on other controls.',
    },
  },
};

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
      <OtpInput aria-label="Placeholder" placeholder="000000" minLength={4} />
      <OtpInput aria-label="Password manager badge" badgeSpace />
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
        '`groups` draws a `separator` between slot groups, `connected` joins the slots, `mask` hides the characters, `placeholder` is drawn in the empty slots and `badgeSpace` leaves room for a password manager badge. A `minLength` is added to the default `pattern`; an explicit `pattern`/`inputMode` wins. `type` (`numeric`, `alphanumeric`, `alpha`) sets `inputmode`/`pattern` and filters input. `bsSize`, `valid`/`invalid` and `disabled` as on other controls.',
    },
  },
};

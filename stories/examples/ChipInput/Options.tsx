import { Chip, ChipInput } from '@conventioncatcorp/reactstrap';

const emails = ['ada@example.com', 'grace@example.com'];

function Example() {
  return (
    <div className="d-flex flex-column gap-3" style={{ maxWidth: 480 }}>
      <ChipInput
        aria-label="Max three, semicolon separated"
        color="primary"
        separator=";"
        maxChips={3}
        placeholder="Up to 3, separated by ;"
      />
      <ChipInput
        aria-label="Emails"
        defaultValue={emails}
        onAdd={(value) => value.includes('@')}
        invalid={false}
        placeholder="Only emails are accepted"
        renderChip={(props, { value }) => (
          <Chip {...props} color="success">
            {value.split('@')[0]}
          </Chip>
        )}
      />
      <ChipInput aria-label="Disabled" defaultValue={['locked']} disabled />
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`separator` (default `,`, `null` to disable), `maxChips` and `allowDuplicates` limit what is added; `onAdd`/`onRemove` returning `false` cancel. `renderChip` customises chips: spread the given props onto a `Chip` to keep selection and keyboard handling.',
    },
  },
};

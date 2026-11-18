import { Placeholder } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      <Placeholder tag="p" animation="pulse">
        <Placeholder xs={12} />
      </Placeholder>
      <Placeholder tag="p" animation="wave">
        <Placeholder xs={12} />
      </Placeholder>
    </>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Set `animation` on a wrapping placeholder: `wave` (shimmer, the standard loading animation) or `pulse` (opacity; `glow` is an alias).',
    },
  },
};

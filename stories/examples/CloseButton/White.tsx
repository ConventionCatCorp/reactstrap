import { CloseButton } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="bg-inverse fg-contrast-inverse p-3">
      <CloseButton />
    </div>
  );
}

Example.parameters = {
  docs: {
    description: {
      story:
        'The icon is painted with `currentcolor`, so it adapts to dark surfaces on its own (the v5 `variant="white"` is gone).',
    },
  },
};

export default Example;

import { CloseButton } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="bg-inverse fg-contrast-inverse p-3">
      <CloseButton data-bs-theme="dark" />
    </div>
  );
}

Example.parameters = {
  docs: {
    description: {
      story:
        'The icon uses `--bs-btn-close-color` (the body text color), not `currentcolor`. On a dark surface, set `data-bs-theme="dark"` on the button or an ancestor (the v5 `variant="white"` is gone). Inside an `Alert` the button inherits the alert text color.',
    },
  },
};

export default Example;

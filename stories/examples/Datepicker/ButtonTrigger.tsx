import { Datepicker } from '@conventioncatcorp/reactstrap/datepicker';

function Example() {
  return (
    <Datepicker
      trigger="button"
      className="btn btn-outline theme-secondary"
      dateFormat={{ dateStyle: 'long' }}
    >
      Choose a date
    </Datepicker>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`trigger="button"` toggles on click and shows the selection, or its children while empty.',
    },
  },
};

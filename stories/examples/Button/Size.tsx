import { Button } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex flex-wrap align-items-center gap-2">
      <Button color="primary" size="lg">
        Large
      </Button>
      <Button color="secondary">Normal</Button>
      <Button color="success" size="sm">
        Small
      </Button>
      <Button color="info" size="xs">
        Extra small
      </Button>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Fancy larger or smaller buttons? Set `size` to `lg`, `sm` or `xs`.',
    },
  },
};

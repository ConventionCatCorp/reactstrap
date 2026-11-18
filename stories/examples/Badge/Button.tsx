import { Badge, Button } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div>
      <Button color="primary" variant="outline">
        Notifications <Badge color="secondary">4</Badge>
      </Button>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Badges can be used as part of links or buttons to provide a counter.',
    },
  },
};

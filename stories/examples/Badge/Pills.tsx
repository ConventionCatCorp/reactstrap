import { Badge } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div>
      <Badge color="primary" pill>
        Primary
      </Badge>
      <Badge color="secondary" pill>
        Secondary
      </Badge>
      <Badge color="success" pill>
        Success
      </Badge>
      <Badge color="danger" pill>
        Danger
      </Badge>
      <Badge color="warning" pill>
        Warning
      </Badge>
      <Badge color="info" pill>
        Info
      </Badge>
      <Badge color="inverse" pill>
        Inverse
      </Badge>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Use the `pill` prop to make badges more rounded with a larger border-radius.',
    },
  },
};

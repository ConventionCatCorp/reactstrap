import { Button } from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

function Example() {
  return (
    <div className="d-flex flex-wrap gap-2">
      {colors.map((color) => (
        <Button color={color} key={color}>
          {color}
        </Button>
      ))}
      <Button color={null}>neutral</Button>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Buttons compose a variant (`btn-solid` by default) with a theme color (`theme-*`). `color={null}` renders the neutral, untinted look.',
    },
  },
};

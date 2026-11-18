import { Badge } from '@conventioncatcorp/reactstrap';
import { badgeVariants, colors } from '../options';

function Example() {
  return (
    <div className="d-flex flex-column gap-2">
      {badgeVariants.map((variant) => (
        <div className="d-flex flex-wrap gap-1" key={variant}>
          {colors.map((color) => (
            <Badge
              color={color}
              variant={variant as 'solid'}
              key={`${variant}-${color}`}
            >
              {color}
            </Badge>
          ))}
        </div>
      ))}
      <div>
        <Badge color="primary" size="lg">
          Large
        </Badge>
      </div>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Set `color` to a theme color and `variant` to `solid` (default), `subtle` or `outline`. `size="lg"` renders a larger badge.',
    },
  },
};

import { Button } from '@conventioncatcorp/reactstrap';
import { buttonVariants, colors } from '../options';

function Example() {
  return (
    <div className="d-flex flex-column gap-2">
      {buttonVariants.map((variant) => (
        <div className="d-flex flex-wrap gap-2" key={variant}>
          {colors.map((color) => (
            <Button
              variant={variant as 'solid'}
              color={color}
              key={`${variant}-${color}`}
            >
              {variant} {color}
            </Button>
          ))}
        </div>
      ))}
      <div className="d-flex flex-wrap gap-2">
        <Button styled color="primary">
          styled
        </Button>
        <Button icon color="primary" aria-label="Add">
          +
        </Button>
      </div>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Pick a style with `variant`: `solid` (default), `outline`, `subtle`, `text` or `link` (`link` ignores `color`). Add `styled` for gradient/shadow depth and `icon` for square icon-only buttons.',
    },
  },
};

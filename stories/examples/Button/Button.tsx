import { Button, type ButtonProps } from '@conventioncatcorp/reactstrap';
import { buttonVariants, colors } from '../options';

function Example(args: ButtonProps) {
  return (
    <div>
      <Button {...args} />
    </div>
  );
}

Example.args = {
  children: 'Click Me',
  color: 'primary',
  variant: 'solid',
  styled: false,
  icon: false,
  size: undefined,
  block: false,
  active: false,
  close: false,
};

Example.argTypes = {
  color: {
    control: { type: 'select' },
    options: colors,
  },
  variant: {
    control: { type: 'select' },
    options: buttonVariants,
  },
  size: {
    control: { type: 'select' },
    options: ['', 'xs', 'sm', 'lg'],
  },
};

export default Example;

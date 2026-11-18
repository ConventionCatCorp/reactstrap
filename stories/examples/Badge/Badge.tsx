import { Badge, type BadgeProps } from '@conventioncatcorp/reactstrap';
import { badgeVariants, colors } from '../options';

function Example(args: BadgeProps) {
  return <Badge {...args} />;
}

Example.args = {
  children: 'New',
  color: 'primary',
  pill: false,
  variant: 'solid',
  size: undefined,
};

Example.argTypes = {
  color: {
    control: { type: 'select' },
    options: colors,
  },
  variant: {
    control: { type: 'select' },
    options: badgeVariants,
  },
  size: {
    control: { type: 'select' },
    options: ['', 'lg'],
  },
};

export default Example;

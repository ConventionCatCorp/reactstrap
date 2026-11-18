import {
  Card,
  CardText,
  CardBody,
  CardTitle,
  CardSubtitle,
  Button,
  type CardProps,
} from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

function Example(args: CardProps) {
  return (
    <Card {...args} style={{ width: '18rem' }}>
      <img src="https://picsum.photos/300/200" alt="Sample" />
      <CardBody>
        <CardTitle tag="h5">Card title</CardTitle>
        <CardSubtitle tag="h6" className="mb-2 fg-3">
          Card subtitle
        </CardSubtitle>
        <CardText>
          Some quick example text to build on the card title and make up the
          bulk of the card&lsquo;s content.
        </CardText>
        <Button>Button</Button>
      </CardBody>
    </Card>
  );
}

Example.args = {
  color: undefined,
  variant: undefined,
  row: false,
  inverse: false,
  body: false,
};

Example.argTypes = {
  color: {
    control: { type: 'select' },
    options: colors,
  },
  variant: {
    control: { type: 'select' },
    options: ['', 'subtle', 'translucent'],
  },
};

export default Example;

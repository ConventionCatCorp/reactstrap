import {
  Card,
  CardTitle,
  CardText,
  CardHeader,
  CardBody,
} from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

function Example() {
  return (
    <>
      {colors.map((color) => (
        <Card
          color={color}
          key={color}
          className="my-2"
          style={{ width: '18rem' }}
        >
          <CardHeader>Header</CardHeader>
          <CardBody>
            <CardTitle tag="h5">Special Title Treatment</CardTitle>
            <CardText>
              With supporting text below as a natural lead-in to additional
              content.
            </CardText>
          </CardBody>
        </Card>
      ))}
    </>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Set `color` to apply a theme (`theme-*`): cards read the theme for their border, header and text.',
    },
  },
};

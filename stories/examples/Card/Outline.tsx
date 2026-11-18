import {
  Card,
  CardTitle,
  CardText,
  CardBody,
  CardHeader,
} from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

function Example() {
  return (
    <>
      {colors.map((color) => (
        <Card
          variant="subtle"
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
        '`variant="subtle"` (`card-subtle`) tints the card with the theme\'s subtle background; `variant="translucent"` gives a frosted-glass surface.',
    },
  },
};

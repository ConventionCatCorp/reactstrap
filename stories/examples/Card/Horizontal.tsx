import {
  Card,
  CardBody,
  CardImg,
  CardText,
  CardTitle,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex flex-column gap-3" style={{ maxWidth: '540px' }}>
      <Card row>
        <CardImg start src="https://picsum.photos/180/220" alt="Card start" />
        <CardBody>
          <CardTitle tag="h5">Card title</CardTitle>
          <CardText>
            A horizontal card: `row` adds `.card-row`, `CardImg start` rounds
            the leading corners.
          </CardText>
        </CardBody>
      </Card>
      <Card row color="primary" variant="subtle">
        <CardBody>
          <CardTitle tag="h5">Card title</CardTitle>
          <CardText>The image can also sit at the end.</CardText>
        </CardBody>
        <CardImg end src="https://picsum.photos/180/220" alt="Card end" />
      </Card>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Use `row` for horizontal cards and `CardImg start`/`end` for images on either side.',
    },
  },
};

import {
  Card,
  CardText,
  CardBody,
  CardTitle,
  ListGroup,
  ListGroupItem,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Card style={{ width: '18rem' }}>
      <img src="https://picsum.photos/300/200" alt="Card" />
      <CardBody>
        <CardTitle tag="h5">Card Title</CardTitle>
        <CardText>This is some text within a card body.</CardText>
      </CardBody>
      <ListGroup flush>
        <ListGroupItem>An item</ListGroupItem>
        <ListGroupItem>A second item</ListGroupItem>
        <ListGroupItem>And a third item</ListGroupItem>
      </ListGroup>
      <CardBody>
        <div className="d-flex gap-3">
          {/* oxlint-disable-next-line jsx-a11y/anchor-is-valid -- demo link */}
          <a href="#">Card Link</a>
          {/* oxlint-disable-next-line jsx-a11y/anchor-is-valid -- demo link */}
          <a href="#">Another Card Link</a>
        </div>
      </CardBody>
    </Card>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Mix and match multiple content types to create the card you need, or throw everything in there. Shown below are image styles, blocks, text styles, and a list group-all wrapped in a fixed-width card.',
    },
  },
};

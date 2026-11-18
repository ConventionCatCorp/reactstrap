import { ListGroup, ListGroupItem } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <ListGroup>
      <ListGroupItem color="success">Cras justo odio</ListGroupItem>
      <ListGroupItem color="info">Dapibus ac facilisis in</ListGroupItem>
      <ListGroupItem color="warning">Morbi leo risus</ListGroupItem>
      <ListGroupItem color="danger">Porta ac consectetur ac</ListGroupItem>
    </ListGroup>
  );
}

Example.parameters = {
  docs: {
    description: {
      story:
        "Set `color` to apply a theme (`theme-*`) to a list item's background, border and text.",
    },
  },
};

export default Example;

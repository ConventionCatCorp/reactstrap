import { ListGroup, ListGroupItem } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div>
      <p>
        The <code>horizontal</code> prop can be a Boolean or a string specifying
        one of Bootstrap&lsquo;s breakpoints
      </p>
      <ListGroup horizontal>
        <ListGroupItem tag="a" href="#">
          Cras justo odio
        </ListGroupItem>
        <ListGroupItem tag="a" href="#">
          Dapibus ac facilisis in
        </ListGroupItem>
        <ListGroupItem tag="a" href="#">
          Morbi leo risus
        </ListGroupItem>
        <ListGroupItem tag="a" href="#">
          Porta ac consectetur ac
        </ListGroupItem>
        <ListGroupItem tag="a" href="#">
          Vestibulum at eros
        </ListGroupItem>
      </ListGroup>
      <p className="mt-3">
        This list group is horizontal once its query container (here a{' '}
        <code>.contains-inline</code> wrapper) is at least <code>lg</code> wide.
      </p>
      <div className="contains-inline">
        <ListGroup horizontal="lg">
          <ListGroupItem tag="a" href="#">
            Cras justo odio
          </ListGroupItem>
          <ListGroupItem tag="a" href="#">
            Dapibus ac facilisis in
          </ListGroupItem>
          <ListGroupItem tag="a" href="#">
            Morbi leo risus
          </ListGroupItem>
          <ListGroupItem tag="a" href="#">
            Porta ac consectetur ac
          </ListGroupItem>
          <ListGroupItem tag="a" href="#">
            Vestibulum at eros
          </ListGroupItem>
        </ListGroup>
      </div>
      <p className="mt-3">
        Note that horizontal list groups cannot be combined with flush list
        groups. If <code>flush</code> is <code>true</code> then{' '}
        <code>horizontal</code> has no effect.
      </p>
    </div>
  );
}

Example.parameters = {
  docs: {
    description: {
      story:
        'Add `horizontal` prop to change the layout of list group items from vertical to horizontal across all breakpoints. Alternatively choose a breakpoint (`sm|md|lg|xl|2xl`) for `{bp}:list-group-horizontal`. These use container queries: wrap the list group in a query container such as `.contains-inline`.',
    },
  },
};

export default Example;

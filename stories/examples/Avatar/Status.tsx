import { Avatar } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex gap-3">
      <Avatar color="primary" status="online">
        ON
      </Avatar>
      <Avatar color="secondary" status="offline">
        OF
      </Avatar>
      <Avatar color="danger" status="busy" statusLabel="Do not disturb">
        BU
      </Avatar>
      <Avatar color="warning" status="away">
        AW
      </Avatar>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`status` renders `span.avatar-status.status-*` with `role="img"`; its label defaults to the capitalised status, override with `statusLabel`.',
    },
  },
};

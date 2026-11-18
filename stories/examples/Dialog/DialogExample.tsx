import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  type DialogProps,
} from '@conventioncatcorp/reactstrap';

function Example(args: Partial<DialogProps>) {
  const [dialog, setDialog] = useState(false);

  const toggle = () => setDialog(!dialog);

  return (
    <div>
      <Button color="danger" onClick={toggle}>
        Click Me
      </Button>
      <Dialog isOpen={dialog} toggle={toggle} {...args}>
        <DialogHeader toggle={toggle}>Dialog title</DialogHeader>
        <DialogBody>
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat. Duis aute irure dolor in
          reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
          pariatur. Excepteur sint occaecat cupidatat non proident, sunt in
          culpa qui officia deserunt mollit anim id est laborum.
        </DialogBody>
        <DialogFooter>
          <Button color="primary" onClick={toggle}>
            Do Something
          </Button>{' '}
          <Button color="secondary" onClick={toggle}>
            Cancel
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

export default Example;

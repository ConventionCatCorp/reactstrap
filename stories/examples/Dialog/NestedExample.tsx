import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
} from '@conventioncatcorp/reactstrap';

function DialogExample() {
  const [dialog, setDialog] = useState(false);
  const [nestedDialog, setNestedDialog] = useState(false);
  const [closeAll, setCloseAll] = useState(false);

  const toggle = () => setDialog(!dialog);
  const toggleNested = () => {
    setNestedDialog(!nestedDialog);
    setCloseAll(false);
  };
  const toggleAll = () => {
    setNestedDialog(!nestedDialog);
    setCloseAll(true);
  };

  return (
    <div>
      <Button color="danger" onClick={toggle}>
        Click Me
      </Button>
      <Dialog isOpen={dialog} toggle={toggle}>
        <DialogHeader toggle={toggle}>Dialog title</DialogHeader>
        <DialogBody>
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat. Duis aute irure dolor in
          reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
          pariatur. Excepteur sint occaecat cupidatat non proident, sunt in
          culpa qui officia deserunt mollit anim id est laborum.
          <br />
          <Button color="success" onClick={toggleNested}>
            Show Nested Dialog
          </Button>
          <Dialog
            isOpen={nestedDialog}
            toggle={toggleNested}
            onClosed={closeAll ? toggle : undefined}
          >
            <DialogHeader>Nested Dialog title</DialogHeader>
            <DialogBody>Stuff and things</DialogBody>
            <DialogFooter>
              <Button color="primary" onClick={toggleNested}>
                Done
              </Button>{' '}
              <Button color="secondary" onClick={toggleAll}>
                All Done
              </Button>
            </DialogFooter>
          </Dialog>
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

export default DialogExample;

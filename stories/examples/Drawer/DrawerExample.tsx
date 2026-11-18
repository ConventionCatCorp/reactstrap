import { useState } from 'react';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerFooter,
  type DrawerProps,
} from '@conventioncatcorp/reactstrap';

function Example(args: Partial<DrawerProps>) {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen(!open);

  return (
    <div>
      <Button
        color="primary"
        onClick={() => {
          setOpen(true);
        }}
      >
        Open
      </Button>
      <Drawer {...args} isOpen={open} toggle={toggle}>
        <DrawerHeader toggle={toggle}>Drawer</DrawerHeader>
        <DrawerBody>
          <strong>This is the Drawer body.</strong>
        </DrawerBody>
        <DrawerFooter>
          <Button onClick={toggle}>Close</Button>
        </DrawerFooter>
      </Drawer>
    </div>
  );
}

export default Example;

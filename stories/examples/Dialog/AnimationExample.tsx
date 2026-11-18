import { useState } from 'react';
import {
  Button,
  ButtonGroup,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  type DialogProps,
} from '@conventioncatcorp/reactstrap';

const animations: NonNullable<DialogProps['animation']>[] = [
  'fade',
  'slide-up',
  'slide-down',
  false,
];

function DialogAnimationExample() {
  const [animation, setAnimation] = useState<DialogProps['animation']>();

  const close = () => setAnimation(undefined);

  return (
    <div>
      <ButtonGroup>
        {animations.map((a) => (
          <Button key={String(a)} onClick={() => setAnimation(a)}>
            {a === false ? 'none' : a}
          </Button>
        ))}
      </ButtonGroup>
      <Dialog
        isOpen={animation !== undefined}
        animation={animation ?? 'fade'}
        toggle={close}
      >
        <DialogHeader toggle={close}>
          Animation: {animation === false ? 'none' : animation}
        </DialogHeader>
        <DialogBody>
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua.
        </DialogBody>
        <DialogFooter>
          <Button color="primary" onClick={close}>
            Close
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

export default DialogAnimationExample;

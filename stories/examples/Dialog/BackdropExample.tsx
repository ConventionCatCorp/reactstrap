import { useState, type ChangeEvent } from 'react';
import {
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Input,
  Label,
  Form,
  FormField,
} from '@conventioncatcorp/reactstrap';

function Example({ className }: { className?: string }) {
  const [dialog, setDialog] = useState(false);
  const [backdrop, setBackdrop] = useState<boolean | 'static'>(true);
  const [keyboard, setKeyboard] = useState(true);

  const toggle = () => setDialog(!dialog);

  const changeBackdrop = (e: ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;
    setBackdrop(value === 'static' ? value : JSON.parse(value));
  };

  const changeKeyboard = (e: ChangeEvent<HTMLInputElement>) => {
    setKeyboard(e.currentTarget.checked);
  };

  return (
    <div>
      <Form onSubmit={(e) => e.preventDefault()}>
        <FormField className="mb-3">
          <Label for="backdrop">Backdrop value</Label>{' '}
          <Input
            type="select"
            name="backdrop"
            id="backdrop"
            onChange={changeBackdrop}
          >
            <option value="true">true</option>
            <option value="false">false</option>
            <option value="static">&ldquo;static&ldquo;</option>
          </Input>
        </FormField>
        <FormField className="mb-3">
          <Input
            type="checkbox"
            id="keyboard"
            checked={keyboard}
            onChange={changeKeyboard}
          />
          <label htmlFor="keyboard">Keyboard</label>
        </FormField>
        <Button color="danger" onClick={toggle}>
          Click Me
        </Button>
      </Form>
      <Dialog
        isOpen={dialog}
        toggle={toggle}
        className={className}
        backdrop={backdrop}
        keyboard={keyboard}
      >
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

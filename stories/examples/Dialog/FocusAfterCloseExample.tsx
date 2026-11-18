import { useState, type ChangeEvent } from 'react';
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  Label,
  Input,
  FormGroup,
  Form,
} from '@conventioncatcorp/reactstrap';

function DialogFocusAfterClose() {
  const [open, setOpen] = useState(false);
  const [focusAfterClose, setFocusAfterClose] = useState(true);

  const toggle = () => setOpen(!open);
  const handleSelectChange = ({
    target: { value },
  }: ChangeEvent<HTMLSelectElement>) => {
    setFocusAfterClose(JSON.parse(value));
  };

  return (
    <div>
      <Form onSubmit={(e) => e.preventDefault()}>
        <FormGroup>
          <Label for="focusAfterClose">Focus After Close</Label>
          <Input
            className="mx-2"
            type="select"
            id="focusAfterClose"
            onChange={handleSelectChange}
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </Input>
        </FormGroup>
        <Button color="danger" onClick={toggle}>
          Open
        </Button>
      </Form>
      <Dialog returnFocusAfterClose={focusAfterClose} isOpen={open}>
        <DialogBody>
          Observe the &ldquo;Open&ldquo; button. It will be focused after close
          when &ldquo;returnFocusAfterClose&ldquo; is true and will not be
          focused if &ldquo;returnFocusAfterClose&ldquo; is false.
        </DialogBody>
        <DialogFooter>
          <Button color="primary" onClick={toggle}>
            Close
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

export default DialogFocusAfterClose;

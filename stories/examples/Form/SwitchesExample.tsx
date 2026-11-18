import { useState } from 'react';
import { Form, FormField, Input } from '@conventioncatcorp/reactstrap';

function Example() {
  const [state, setState] = useState(true);

  return (
    <Form className="vstack gap-3">
      <FormField>
        <Input type="switch" id="switch1" />
        <label htmlFor="switch1">Default switch</label>
      </FormField>
      <FormField>
        <Input
          type="switch"
          id="switch2"
          checked={state}
          onChange={() => setState(!state)}
        />
        <label htmlFor="switch2">Checked switch</label>
      </FormField>
      <FormField>
        <Input type="switch" id="switch3" disabled />
        <label htmlFor="switch3">Disabled switch</label>
      </FormField>
      <FormField>
        <Input type="switch" id="switch4" bsSize="lg" color="success" />
        <label htmlFor="switch4">Large success switch</label>
      </FormField>
    </Form>
  );
}

export default Example;

import { useState } from 'react';
import { FormField, Label } from '@conventioncatcorp/reactstrap';
import { Datepicker } from '@conventioncatcorp/reactstrap/datepicker';

function Example() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <FormField>
      <Label for="dp-basic">Date</Label>
      <Datepicker
        id="dp-basic"
        placeholder="Select a date"
        value={value}
        onChange={setValue}
        dateFormat={{ dateStyle: 'medium' }}
        name="date"
      />
      <small>
        Value: <code>{JSON.stringify(value)}</code>
      </small>
    </FormField>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Controlled `value`/`onChange` with ISO strings; `dateFormat` takes `Intl.DateTimeFormat` options or a function.',
    },
  },
};

import { useState } from 'react';
import { Combobox, ComboboxItem } from '@conventioncatcorp/reactstrap';

function Example() {
  const [value, setValue] = useState<string[]>(['html']);
  return (
    <div style={{ maxWidth: 320 }}>
      <Combobox
        multiple
        value={value}
        onChange={setValue}
        placeholder="Languages"
        aria-label="Languages"
        bsSize="sm"
      >
        <ComboboxItem value="html">HTML</ComboboxItem>
        <ComboboxItem value="css">CSS</ComboboxItem>
        <ComboboxItem value="js">JavaScript</ComboboxItem>
        <ComboboxItem value="ts">TypeScript</ComboboxItem>
      </Combobox>
      <small>
        Value: <code>{JSON.stringify(value)}</code>
      </small>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`multiple` toggles options and keeps the menu open (`autoClose="outside"`); use `renderValue` to replace the "N selected" summary.',
    },
  },
};

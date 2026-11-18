import { useState } from 'react';
import {
  Combobox,
  ComboboxItem,
  Label,
  MenuDivider,
  MenuHeader,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div style={{ maxWidth: 320 }}>
      <Label for="combobox-fruit">Fruit</Label>
      <Combobox
        id="combobox-fruit"
        value={value}
        onChange={setValue}
        placeholder="Choose a fruit…"
        name="fruit"
      >
        <MenuHeader>Popular</MenuHeader>
        <ComboboxItem value="apple">Apple</ComboboxItem>
        <ComboboxItem value="banana">Banana</ComboboxItem>
        <MenuDivider />
        <ComboboxItem value="cherry" description="Seasonal">
          Cherry
        </ComboboxItem>
        <ComboboxItem value="durian" disabled>
          Durian
        </ComboboxItem>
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
        '`value`/`onChange` hold the selected value (`null` for none). `MenuHeader`/`MenuDivider` group the options; `Label for` targets the toggle `id`.',
    },
  },
};

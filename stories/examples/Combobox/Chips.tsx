import { useState } from 'react';
import { Combobox, ComboboxItem, Label } from '@conventioncatcorp/reactstrap';

function Example() {
  const [value, setValue] = useState<string[]>(['design']);
  return (
    <div style={{ maxWidth: 480 }}>
      <Label for="combobox-interests">Interests</Label>
      <Combobox
        editable
        multiple
        id="combobox-interests"
        value={value}
        onChange={setValue}
        placeholder="Add an interest"
        name="interests"
      >
        <ComboboxItem value="design">Design</ComboboxItem>
        <ComboboxItem value="art,music">Art, music</ComboboxItem>
        <ComboboxItem value="engineering">Engineering</ComboboxItem>
        <ComboboxItem value="research">Research</ComboboxItem>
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
        '`editable multiple` renders the selection as chips in a `.combobox-control`, before an `input.form-ghost.combobox-input`. With an empty query, Backspace or ← highlights the last chip; ←/→ move, Shift extends a range, Home / Shift+End jump, Ctrl/Cmd+A highlights all, Backspace/Delete removes the highlighted chips, End/Escape return to the input. `name` submits one hidden field per value (nothing while empty).',
    },
  },
};

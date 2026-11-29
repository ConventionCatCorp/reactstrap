import { useState } from 'react';
import { Combobox, ComboboxItem, Label } from '@conventioncatcorp/reactstrap';

const languages = [
  ['en', 'English'],
  ['fr', 'French'],
  ['de', 'German'],
  ['ja', 'Japanese'],
  ['pt', 'Portuguese'],
];

function Example() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div style={{ maxWidth: 320 }}>
      <Label for="combobox-language">Language</Label>
      <Combobox
        editable
        id="combobox-language"
        value={value}
        onChange={setValue}
        placeholder="Choose a language"
        name="language"
      >
        {languages.map(([code, label]) => (
          <ComboboxItem key={code} value={code}>
            {label}
          </ComboboxItem>
        ))}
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
        '`editable` renders a `.combobox` wrapper with an `input.form-control.combobox-input` (`role="combobox"`). Typing filters the options; ↑/↓ highlight one while focus stays in the input, Enter or a click selects it. Typing alone selects nothing, and editing a selected label clears the value.',
    },
  },
};

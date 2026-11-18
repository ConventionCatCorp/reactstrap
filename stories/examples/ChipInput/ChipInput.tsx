import { useId, useState } from 'react';
import { ChipInput, Label } from '@conventioncatcorp/reactstrap';

function Example() {
  const id = useId();
  const [tags, setTags] = useState(['react', 'bootstrap']);
  return (
    <div style={{ maxWidth: 480 }}>
      <Label htmlFor={id}>Tags</Label>
      <ChipInput
        id={id}
        value={tags}
        onChange={setTags}
        placeholder="Add a tag…"
        name="tags"
      />
      <small>
        Value: <code>{JSON.stringify(tags)}</code>
      </small>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`value`/`onChange` hold the chip values; `name` adds one hidden input per value for form posts. `id` and other input attributes go to the text input.',
    },
  },
};

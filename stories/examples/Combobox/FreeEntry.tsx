import { Combobox, Label } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex flex-column gap-3" style={{ maxWidth: 480 }}>
      <div>
        <Label for="combobox-tags">Tags</Label>
        <Combobox
          editable
          multiple
          allowCustom
          id="combobox-tags"
          defaultValue={['react', 'bootstrap']}
          placeholder="Type a tag and press Enter"
          name="tags"
        />
      </div>
      <div>
        <Label for="combobox-emails">Up to three emails, separated by ;</Label>
        <Combobox
          editable
          multiple
          allowCustom
          id="combobox-emails"
          className="theme-primary"
          separator=";"
          createOnBlur
          maxItems={3}
          onAdd={(value) => value.includes('@')}
          placeholder="name@example.com"
        />
      </div>
      <div>
        <Label for="combobox-locked">Disabled</Label>
        <Combobox
          editable
          multiple
          allowCustom
          id="combobox-locked"
          defaultValue={['locked']}
          disabled
        />
      </div>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`allowCustom` accepts values outside the options: Enter commits the text (an option with that value is selected instead, and repeated text never creates a duplicate). `separator` splits typed or pasted text, `createOnBlur` commits pending text when focus leaves, `maxItems` caps the selection, and `onAdd` returning `false` rejects a value. A `theme-*` class on the field themes its chips.',
    },
  },
};

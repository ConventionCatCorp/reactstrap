import { useState } from 'react';
import {
  FormField,
  FormText,
  Label,
  Range,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [volume, setVolume] = useState(40);

  return (
    <div className="vstack gap-3">
      <FormField>
        <Label for="range1">Default</Label>
        <Range id="range1" />
      </FormField>
      <FormField className="pt-4">
        <Label for="range2">Bubble with formatter (controlled)</Label>
        <Range
          id="range2"
          value={volume}
          onValueChange={setVolume}
          bubble
          formatter={(n) => `${n}%`}
          color="success"
        />
        <FormText>Volume: {volume}%</FormText>
      </FormField>
      <FormField>
        <Label for="range3">Ticks</Label>
        <Range
          id="range3"
          min={0}
          max={4}
          step={1}
          defaultValue={2}
          ticks={[
            { value: 0, label: 'XS' },
            { value: 1, label: 'S' },
            { value: 2, label: 'M' },
            { value: 3, label: 'L' },
            { value: 4, label: 'XL' },
          ]}
        />
      </FormField>
      <FormField>
        <Label for="range4">Invalid, disabled</Label>
        <Range id="range4" invalid disabled defaultValue={10} />
      </FormField>
    </div>
  );
}

export default Example;

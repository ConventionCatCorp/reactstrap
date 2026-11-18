import { useState } from 'react';
import { DatepickerCalendar } from '@conventioncatcorp/reactstrap/datepicker';

function Example() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <div className="vstack gap-2">
      <DatepickerCalendar
        selectionMode="multiple-ranged"
        value={value}
        onChange={setValue}
        name="stay"
      />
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
        '`DatepickerCalendar` renders the calendar inline, without a popup.',
    },
  },
};

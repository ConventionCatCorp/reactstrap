import { FormField, Label } from '@conventioncatcorp/reactstrap';
import { Datepicker } from '@conventioncatcorp/reactstrap/datepicker';

function Example() {
  return (
    <div className="vstack gap-3">
      <FormField>
        <Label for="dp-range">Range (two months)</Label>
        <Datepicker
          id="dp-range"
          selectionMode="multiple-ranged"
          displayMonthsCount={2}
          placeholder="Check-in – check-out"
          min="today"
        />
      </FormField>
      <FormField>
        <Label for="dp-multi">Multiple dates</Label>
        <Datepicker
          id="dp-multi"
          selectionMode="multiple"
          placeholder="Pick several days"
          dateFormat={{ month: 'short', day: 'numeric' }}
        />
      </FormField>
      <FormField>
        <Label for="dp-locale">German locale, week starts Monday</Label>
        <Datepicker
          id="dp-locale"
          locale="de-DE"
          firstWeekday={1}
          defaultValue={['2025-12-24']}
        />
      </FormField>
    </div>
  );
}

export default Example;

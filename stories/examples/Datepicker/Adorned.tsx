import {
  FormAdorn,
  FormAdornIcon,
  FormField,
  FormText,
  Label,
} from '@conventioncatcorp/reactstrap';
import { Datepicker } from '@conventioncatcorp/reactstrap/datepicker';

const CalendarIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z" />
  </svg>
);

function Example() {
  return (
    <div className="vstack gap-3">
      <FormField>
        <Label for="dp-adorn">Due date</Label>
        <FormAdorn>
          <FormAdornIcon>
            <CalendarIcon />
          </FormAdornIcon>
          <Datepicker ghost id="dp-adorn" placeholder="Select a date" />
        </FormAdorn>
      </FormField>
      <FormField>
        <Label for="dp-toggle">Departure date</Label>
        <FormAdorn tag="div" end style={{ inlineSize: '16rem' }}>
          <Datepicker
            ghost
            id="dp-toggle"
            locale="en-GB"
            placeholder="DD/MM/YYYY"
            showOnFocus={false}
            toggleButton={<CalendarIcon />}
            toggleButtonProps={{ 'aria-label': 'Choose departure date' }}
            aria-describedby="dp-toggle-help"
          />
        </FormAdorn>
        <FormText id="dp-toggle-help">
          Enter DD/MM/YYYY, or use the calendar button.
        </FormText>
      </FormField>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Inside a `FormAdorn` the popup aligns with the whole control; `ghost` drops the input border. ' +
        '`toggleButton` adds a calendar button (use `FormAdorn tag="div"`: a `<label>` must not hold a button); ' +
        'with `showOnFocus={false}` typing stays separate from opening. Invalid or unavailable typed dates ' +
        'clear the selection, block submission and show a message after blur.',
    },
  },
};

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

const usNumeric = {
  month: '2-digit',
  day: '2-digit',
  year: 'numeric',
} as const;

function Example() {
  return (
    <div className="vstack gap-3 align-items-start">
      <Datepicker
        trigger="button"
        className="btn-solid theme-primary justify-content-start"
        icon={<CalendarIcon />}
        aria-label="Appointment date"
        locale="en-US"
        dateFormat={usNumeric}
      >
        Choose a date…
      </Datepicker>
      <Datepicker
        trigger="button"
        className="btn-outline theme-secondary max-w-100 justify-content-start"
        style={{ inlineSize: '17rem' }}
        icon={<CalendarIcon />}
        aria-label="Travel dates"
        locale="en-US"
        dateFormat={usNumeric}
        selectionMode="multiple-ranged"
        displayMonthsCount={2}
        rangeEndPlaceholder="MM/DD/YYYY"
      >
        MM/DD/YYYY – MM/DD/YYYY
      </Datepicker>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`trigger="button"` toggles on click, focuses the selected date (or today) and shows the selection ' +
        'in a `[data-bs-datepicker-display]` span after the `icon`, or its children while empty. A range shows ' +
        '`rangeEndPlaceholder` until its end is chosen; closing an unfinished range keeps the previous one. ' +
        'Below 576px the popup shows one month.',
    },
  },
};

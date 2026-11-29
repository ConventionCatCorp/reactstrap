import { useState, type FormEvent } from 'react';
import { Button, FormField, Label } from '@conventioncatcorp/reactstrap';
import { Datepicker } from '@conventioncatcorp/reactstrap/datepicker';

function Example() {
  const [submitted, setSubmitted] = useState<string>();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(
      JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    );
  };
  return (
    <form onSubmit={onSubmit} className="vstack gap-3 align-items-start">
      <FormField style={{ inlineSize: '16rem' }}>
        <Label for="dp-submit">Departure date</Label>
        <Datepicker
          id="dp-submit"
          name="departure"
          locale="en-GB"
          defaultValue={['2026-10-05']}
        />
      </FormField>
      <div className="hstack gap-2">
        <Button type="submit" color="primary">
          Submit
        </Button>
        <Button type="reset" variant="outline">
          Reset
        </Button>
      </div>
      {submitted && (
        <small>
          Submitted: <code>{submitted}</code>
        </small>
      )}
    </form>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'The input shows the `locale` date and the form submits `YYYY-MM-DD` under `name`. Type an invalid ' +
        'date and submit: the selection clears and validation blocks the form. Reset restores the initial selection.',
    },
  },
};

import { Form, FormField, Input } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form className="hstack gap-3">
      <FormField>
        <Input type="checkbox" id="inline1" />
        <label htmlFor="inline1">Some input</label>
      </FormField>
      <FormField>
        <Input type="checkbox" id="inline2" indeterminate />
        <label htmlFor="inline2">Indeterminate</label>
      </FormField>
      <FormField>
        <Input type="radio" id="inline3" color="success" bsSize="lg" />
        <label htmlFor="inline3">Large success radio</label>
      </FormField>
    </Form>
  );
}

export default Example;

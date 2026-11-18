import {
  Button,
  Form,
  FormFeedback,
  FormField,
  Input,
  Label,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form validate="valid" className="vstack gap-3">
      <FormField>
        <Label for="validateName">Name</Label>
        <Input id="validateName" required />
        <FormFeedback>Please enter a name.</FormFeedback>
        <FormFeedback valid>Looks good.</FormFeedback>
      </FormField>
      <FormField>
        <Input type="checkbox" id="validateTerms" required />
        <label htmlFor="validateTerms">Accept the terms</label>
        <FormFeedback>You must agree before submitting.</FormFeedback>
      </FormField>
      <div>
        <Button color="primary">Submit</Button>
      </div>
    </Form>
  );
}

export default Example;

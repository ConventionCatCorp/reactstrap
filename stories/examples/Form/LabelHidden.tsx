import {
  Button,
  Form,
  FormField,
  Label,
  Input,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form className="vstack gap-3">
      <FormField>
        <Label for="exampleEmail" hidden>
          Email
        </Label>
        <Input
          type="email"
          name="email"
          id="exampleEmail"
          placeholder="Email"
        />
      </FormField>{' '}
      <FormField>
        <Label for="examplePassword" hidden>
          Password
        </Label>
        <Input
          type="password"
          name="password"
          id="examplePassword"
          placeholder="Password"
        />
      </FormField>{' '}
      <Button>Submit</Button>
    </Form>
  );
}

export default Example;

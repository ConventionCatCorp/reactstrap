import {
  Button,
  Form,
  FormFloating,
  Label,
  Input,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      <p>
        Wrap a <code>&lt;Label&gt;</code> and an <code>&lt;Input&gt;</code> in{' '}
        <code>&lt;FormFloating&gt;</code>. The label comes{' '}
        <strong>first</strong>, and every <code>&lt;Input&gt;</code> needs a
        non-empty <code>placeholder</code>: the CSS-only float uses{' '}
        <code>:placeholder-shown</code>. <code>always</code> keeps the label
        floated.
      </p>
      <Form className="vstack gap-3">
        <FormFloating>
          <Label for="exampleEmail">Email</Label>
          <Input
            type="email"
            name="email"
            id="exampleEmail"
            placeholder="name@example.com"
          />
        </FormFloating>
        <FormFloating always>
          <Label for="examplePassword">Password</Label>
          <Input
            type="password"
            name="password"
            id="examplePassword"
            placeholder="Password"
          />
        </FormFloating>
        <div>
          <Button>Submit</Button>
        </div>
      </Form>
    </>
  );
}

export default Example;

import {
  Col,
  Row,
  Button,
  Form,
  FormField,
  Label,
  Input,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form className="vstack gap-3">
      <Row className="g-3">
        <Col md={6}>
          <FormField>
            <Label for="exampleEmail">Email</Label>
            <Input
              type="email"
              name="email"
              id="exampleEmail"
              placeholder="with a placeholder"
            />
          </FormField>
        </Col>
        <Col md={6}>
          <FormField>
            <Label for="examplePassword">Password</Label>
            <Input
              type="password"
              name="password"
              id="examplePassword"
              placeholder="password placeholder"
            />
          </FormField>
        </Col>
      </Row>
      <FormField>
        <Label for="exampleAddress">Address</Label>
        <Input
          type="text"
          name="address"
          id="exampleAddress"
          placeholder="1234 Main St"
        />
      </FormField>
      <FormField>
        <Label for="exampleAddress2">Address 2</Label>
        <Input
          type="text"
          name="address2"
          id="exampleAddress2"
          placeholder="Apartment, studio, or floor"
        />
      </FormField>
      <Row className="g-3">
        <Col md={6}>
          <FormField>
            <Label for="exampleCity">City</Label>
            <Input type="text" name="city" id="exampleCity" />
          </FormField>
        </Col>
        <Col md={4}>
          <FormField>
            <Label for="exampleState">State</Label>
            <Input type="text" name="state" id="exampleState" />
          </FormField>
        </Col>
        <Col md={2}>
          <FormField>
            <Label for="exampleZip">Zip</Label>
            <Input type="text" name="zip" id="exampleZip" />
          </FormField>
        </Col>
      </Row>
      <FormField>
        <Input type="checkbox" name="check" id="exampleCheck" />
        <label htmlFor="exampleCheck">Check me out</label>
      </FormField>
      <div>
        <Button>Sign in</Button>
      </div>
    </Form>
  );
}

export default Example;

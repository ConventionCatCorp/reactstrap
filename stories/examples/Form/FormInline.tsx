import {
  Button,
  Col,
  Form,
  FormField,
  Label,
  Input,
  Row,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form>
      <Row className="lg:row-cols-auto g-3 align-items-center">
        <Col>
          <Label for="exampleEmail" className="visually-hidden">
            Email
          </Label>
          <Input
            type="email"
            name="email"
            id="exampleEmail"
            placeholder="something@idk.cool"
          />
        </Col>
        <Col>
          <Label for="examplePassword" className="visually-hidden">
            Password
          </Label>
          <Input
            type="password"
            name="password"
            id="examplePassword"
            placeholder="don't tell!"
          />
        </Col>
        <Col>
          <FormField>
            <Input type="checkbox" name="checkbox" id="exampleCheckbox" />
            <label htmlFor="exampleCheckbox">Remember Me</label>
          </FormField>
        </Col>
        <Col>
          <Button>Submit</Button>
        </Col>
      </Row>
    </Form>
  );
}

export default Example;

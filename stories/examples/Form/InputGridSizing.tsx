import { Col, Form, Row, Label, Input } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form>
      <Row className="mb-3">
        <Label for="exampleEmail" sm={2} size="lg">
          Email
        </Label>
        <Col sm={10}>
          <Input
            type="email"
            name="email"
            id="exampleEmail"
            placeholder="lg"
            bsSize="lg"
          />
        </Col>
      </Row>
      <Row className="mb-3">
        <Label for="exampleEmail2" sm={2}>
          Email
        </Label>
        <Col sm={10}>
          <Input
            type="email"
            name="email"
            id="exampleEmail2"
            placeholder="default"
          />
        </Col>
      </Row>
    </Form>
  );
}

export default Example;

import {
  Col,
  Button,
  Form,
  FormField,
  FormGroup,
  Label,
  Input,
  FormText,
  Row,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form className="vstack gap-3">
      <Row>
        <Label for="exampleEmail" sm={2}>
          Email
        </Label>
        <Col sm={10}>
          <Input
            type="email"
            name="email"
            id="exampleEmail"
            placeholder="with a placeholder"
          />
        </Col>
      </Row>
      <Row>
        <Label for="examplePassword" sm={2}>
          Password
        </Label>
        <Col sm={10}>
          <Input
            type="password"
            name="password"
            id="examplePassword"
            placeholder="password placeholder"
          />
        </Col>
      </Row>
      <Row>
        <Label for="exampleSelect" sm={2}>
          Select
        </Label>
        <Col sm={10}>
          <Input type="select" name="select" id="exampleSelect">
            <option>1</option>
            <option>2</option>
            <option>3</option>
          </Input>
        </Col>
      </Row>
      <Row>
        <Label for="exampleText" sm={2}>
          Text Area
        </Label>
        <Col sm={10}>
          <Input type="textarea" name="text" id="exampleText" />
        </Col>
      </Row>
      <Row>
        <Label for="exampleFile" sm={2}>
          File
        </Label>
        <Col sm={10}>
          <Input type="file" name="file" id="exampleFile" />
          <FormText>
            This is some placeholder block-level help text for the above input.
            It&lsquo;s a bit lighter and easily wraps to a new line.
          </FormText>
        </Col>
      </Row>
      <Row tag="fieldset">
        <legend className="col-form-label sm:col-2">Radio Buttons</legend>
        <Col sm={10}>
          <FormGroup tag="div">
            <FormField>
              <Input type="radio" name="radio2" id="radio2a" />
              <label htmlFor="radio2a">
                Option one is this and that—be sure to include why it&lsquo;s
                great
              </label>
            </FormField>
            <FormField>
              <Input type="radio" name="radio2" id="radio2b" />
              <label htmlFor="radio2b">
                Option two can be something else and selecting it will deselect
                option one
              </label>
            </FormField>
            <FormField>
              <Input type="radio" name="radio2" id="radio2c" disabled />
              <label htmlFor="radio2c">Option three is disabled</label>
            </FormField>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col sm={{ size: 10, offset: 2 }}>
          <FormField>
            <Input type="checkbox" id="checkbox2" />
            <label htmlFor="checkbox2">Check me out</label>
          </FormField>
        </Col>
      </Row>
      <Row>
        <Col sm={{ size: 10, offset: 2 }}>
          <Button>Submit</Button>
        </Col>
      </Row>
    </Form>
  );
}

export default Example;

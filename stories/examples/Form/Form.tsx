import {
  Button,
  Form,
  FormField,
  FormFieldContent,
  FormGroup,
  FormText,
  Input,
  Label,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Form className="vstack gap-3">
      <FormField>
        <Label for="exampleEmail">Email</Label>
        <Input
          type="email"
          name="email"
          id="exampleEmail"
          placeholder="with a placeholder"
        />
      </FormField>
      <FormField>
        <Label for="examplePassword">Password</Label>
        <Input
          type="password"
          name="password"
          id="examplePassword"
          placeholder="password placeholder"
        />
      </FormField>
      <FormField>
        <Label for="exampleSelect">Select</Label>
        <Input type="select" name="select" id="exampleSelect">
          <option>1</option>
          <option>2</option>
          <option>3</option>
          <option>4</option>
          <option>5</option>
        </Input>
      </FormField>
      <FormField>
        <Label for="exampleSelectMulti">Select Multiple</Label>
        <Input
          type="select"
          name="selectMulti"
          id="exampleSelectMulti"
          multiple
        >
          <option>1</option>
          <option>2</option>
          <option>3</option>
          <option>4</option>
          <option>5</option>
        </Input>
      </FormField>
      <FormField>
        <Label for="exampleText">Text Area</Label>
        <Input type="textarea" name="text" id="exampleText" />
      </FormField>
      <FormField>
        <Label for="exampleFile">File</Label>
        <Input type="file" name="file" id="exampleFile" />
        <FormText>
          This is some placeholder block-level help text for the above input.
          It&lsquo;s a bit lighter and easily wraps to a new line.
        </FormText>
      </FormField>
      <FormGroup>
        <legend>Radio Buttons</legend>
        <FormField>
          <Input type="radio" name="radio1" id="radio1a" />
          <label htmlFor="radio1a">
            Option one is this and that—be sure to include why it&lsquo;s great
          </label>
        </FormField>
        <FormField>
          <Input type="radio" name="radio1" id="radio1b" />
          <label htmlFor="radio1b">
            Option two can be something else and selecting it will deselect
            option one
          </label>
        </FormField>
        <FormField>
          <Input type="radio" name="radio1" id="radio1c" disabled />
          <label htmlFor="radio1c">Option three is disabled</label>
        </FormField>
      </FormGroup>
      <FormField>
        <Input type="checkbox" id="check1" />
        <FormFieldContent>
          <label htmlFor="check1">Check me out</label>
          <FormText>Checks take a plain label; no class needed.</FormText>
        </FormFieldContent>
      </FormField>
      <FormField card>
        <Input type="checkbox" id="check2" />
        <FormFieldContent>
          <label htmlFor="check2">Card field</label>
          <FormText>The whole card toggles the check.</FormText>
        </FormFieldContent>
      </FormField>
      <div>
        <Button>Submit</Button>
      </div>
    </Form>
  );
}

export default Example;

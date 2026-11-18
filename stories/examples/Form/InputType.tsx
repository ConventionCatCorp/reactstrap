import { useState } from 'react';
import {
  Form,
  FormField,
  Label,
  Input,
  FormText,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [value, setValue] = useState('Some plain text/ static value');
  return (
    <Form className="vstack gap-3">
      <FormField>
        <Label for="exampleEmail">Plain Text (Static)</Label>
        <Input
          plaintext
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </FormField>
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
        <Label for="exampleUrl">Url</Label>
        <Input
          type="url"
          name="url"
          id="exampleUrl"
          placeholder="url placeholder"
        />
      </FormField>
      <FormField>
        <Label for="exampleNumber">Number</Label>
        <Input
          type="number"
          name="number"
          id="exampleNumber"
          placeholder="number placeholder"
        />
      </FormField>
      <FormField>
        <Label for="exampleDatetime">Datetime</Label>
        <Input
          type="datetime"
          name="datetime"
          id="exampleDatetime"
          placeholder="datetime placeholder"
        />
      </FormField>
      <FormField>
        <Label for="exampleDate">Date</Label>
        <Input
          type="date"
          name="date"
          id="exampleDate"
          placeholder="date placeholder"
        />
      </FormField>
      <FormField>
        <Label for="exampleTime">Time</Label>
        <Input
          type="time"
          name="time"
          id="exampleTime"
          placeholder="time placeholder"
        />
      </FormField>
      <FormField>
        <Label for="exampleColor">Color</Label>
        <Input
          type="color"
          name="color"
          id="exampleColor"
          placeholder="color placeholder"
        />
      </FormField>
      <FormField>
        <Label for="exampleSearch">Search</Label>
        <Input
          type="search"
          name="search"
          id="exampleSearch"
          placeholder="search placeholder"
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
      <FormField>
        <Label for="exampleRange">Range</Label>
        <Input type="range" name="range" id="exampleRange" />
      </FormField>
      <FormField>
        <Input type="radio" id="exampleRadio" />
        <label htmlFor="exampleRadio">
          Option one is this and that—be sure to include why it&lsquo;s great
        </label>
      </FormField>
      <FormField>
        <Input type="checkbox" id="exampleCheck" />
        <label htmlFor="exampleCheck">Check me out</label>
      </FormField>
      <FormField>
        <Input type="switch" id="exampleSwitch" />
        <label htmlFor="exampleSwitch">Switch</label>
      </FormField>
    </Form>
  );
}

export default Example;

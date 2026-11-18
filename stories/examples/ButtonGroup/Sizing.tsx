import { Button, ButtonGroup } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      <ButtonGroup size="lg" className="my-2">
        <Button variant="outline">Left</Button>
        <Button variant="outline">Middle</Button>
        <Button variant="outline">Right</Button>
      </ButtonGroup>
      <br />
      <ButtonGroup className="my-2">
        <Button variant="outline">Left</Button>
        <Button variant="outline">Middle</Button>
        <Button variant="outline">Right</Button>
      </ButtonGroup>
      <br />
      <ButtonGroup size="sm" className="my-2">
        <Button variant="outline">Left</Button>
        <Button variant="outline">Middle</Button>
        <Button variant="outline">Right</Button>
      </ButtonGroup>
    </>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Instead of applying button sizing classes to every button in a group, just add `size` prop to each `ButtonGroup`, including each one when nesting multiple groups.',
    },
  },
};

import { Alert } from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

function Example() {
  return (
    <>
      {colors.map((color) => (
        <Alert color={color} key={color}>
          This is a {color} alert — check it out!
        </Alert>
      ))}
      <Alert color={null}>This is a neutral alert (no color).</Alert>
    </>
  );
}

export default Example;

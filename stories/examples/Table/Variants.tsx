import { Table } from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

function Example() {
  return (
    <Table>
      <thead>
        <tr>
          <th>Class</th>
          <th>Heading</th>
          <th>Heading</th>
        </tr>
      </thead>
      <tbody>
        {colors.map((color) => (
          <tr className={`theme-${color}`} key={color}>
            <td>{color}</td>
            <td>Cell</td>
            <td>Cell</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Color a whole table with `color`, or rows and cells with a `theme-*` class.',
    },
  },
};

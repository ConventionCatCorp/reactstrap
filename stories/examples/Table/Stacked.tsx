import { Table } from '@conventioncatcorp/reactstrap';

const rows = [
  ['1', 'Mark', 'Otto', '@mdo'],
  ['2', 'Jacob', 'Thornton', '@fat'],
  ['3', 'Larry', 'the Bird', '@twitter'],
];
const headings = ['#', 'First Name', 'Last Name', 'Username'];

function Example() {
  return (
    <div className="contains-inline">
      <Table stacked="md">
        <thead>
          <tr>
            {headings.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) => (
                <td key={headings[i]} data-cell={headings[i]}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`stacked` turns rows into blocks (`table-stacked`); a breakpoint (`stacked="md"` → `md:table-stacked`) stacks only below it. Breakpoint variants use container queries, so wrap the table in a query container such as `.contains-inline`. Label cells with `data-cell`.',
    },
  },
};

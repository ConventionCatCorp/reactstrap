import {
  Pagination,
  PaginationItem,
  PaginationLink,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      {(['primary', 'success', 'danger'] as const).map((color) => (
        <Pagination color={color} key={color} aria-label={`${color} pages`}>
          <PaginationItem>
            <PaginationLink previous href="#" />
          </PaginationItem>
          <PaginationItem active>
            <PaginationLink href="#">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#">2</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink next href="#" />
          </PaginationItem>
        </Pagination>
      ))}
    </>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Set `color` to put a `theme-*` class on the list; links, focus and the active item follow the theme.',
    },
  },
};

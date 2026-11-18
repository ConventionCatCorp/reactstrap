import {
  MenuItem,
  NavOverflow,
  NavOverflowItem,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div style={{ resize: 'horizontal', overflow: 'hidden', width: 480 }}>
      <NavOverflow
        navProps={{ pills: true }}
        moreText={false}
        threshold={1}
        collapseBelow="sm"
      >
        <NavOverflowItem href="#" active keep>
          Home
        </NavOverflowItem>
        <NavOverflowItem href="#">Docs</NavOverflowItem>
        <NavOverflowItem
          menu={
            <>
              <MenuItem>Components</MenuItem>
              <MenuItem>Utilities</MenuItem>
            </>
          }
        >
          Reference
        </NavOverflowItem>
        <NavOverflowItem href="#">Blog</NavOverflowItem>
        <NavOverflowItem href="#" disabled>
          Archive
        </NavOverflowItem>
      </NavOverflow>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`keep` pins "Home", `moreText={false}` renders an icon-only toggle (named by `moreLabel`), items with a `menu` become a `Submenu` once overflowed, and below the `sm` breakpoint everything collapses.',
    },
  },
};

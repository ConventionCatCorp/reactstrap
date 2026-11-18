import { Nav, NavItem, NavLink } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Nav vertical pills>
      <NavItem>
        <NavLink href="#">Link</NavLink>
      </NavItem>
      <NavItem>
        <NavLink href="#">Link</NavLink>
      </NavItem>
      <NavItem>
        <NavLink href="#">Another Link</NavLink>
      </NavItem>
      <NavItem>
        <NavLink disabled href="#">
          Disabled Link
        </NavLink>
      </NavItem>
    </Nav>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Stack your navigation by changing the flex item direction with the `vertical` prop. Need to stack them on some viewports but not others? Use a breakpoint such as `vertical="sm"` (`sm:flex-column`). Vertical pills also get `.nav-pills-vertical`.',
    },
  },
};

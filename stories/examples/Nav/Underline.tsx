import { Nav, NavItem, NavLink } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Nav underline>
      <NavItem>
        <NavLink href="#" active>
          Active
        </NavLink>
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
        'Use `underline` (`.nav-underline`) to mark the active link with a bottom border.',
    },
  },
};

import { useState } from 'react';
import {
  Nav,
  NavItem,
  Menu,
  MenuItem,
  MenuToggle,
  MenuList,
  MenuHeader,
  MenuDivider,
  NavLink,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggle = () => setMenuOpen(!menuOpen);

  return (
    <Nav tabs>
      <NavItem>
        <NavLink href="#" active>
          Link
        </NavLink>
      </NavItem>
      {/* Bootstrap 6 styles the open tab through `.nav-item.show`. */}
      <NavItem className={menuOpen ? 'show' : undefined}>
        <Menu isOpen={menuOpen} toggle={toggle}>
          <MenuToggle nav>Menu</MenuToggle>
          <MenuList>
            <MenuHeader>Header</MenuHeader>
            <MenuItem disabled>Action</MenuItem>
            <MenuItem>Another Action</MenuItem>
            <MenuDivider />
            <MenuItem>Another Action</MenuItem>
          </MenuList>
        </Menu>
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

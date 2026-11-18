import { useState } from 'react';
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  Navbar,
  NavbarToggler,
  NavbarBrand,
  Nav,
  NavItem,
  NavLink,
  UncontrolledMenu,
  MenuToggle,
  MenuList,
  MenuItem,
  MenuDivider,
  NavbarText,
  type NavbarProps,
} from '@conventioncatcorp/reactstrap';

function Example(args: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);

  return (
    <div>
      <Navbar {...args}>
        <NavbarBrand href="/">reactstrap</NavbarBrand>
        <NavbarToggler
          onClick={toggle}
          aria-controls="navbar-drawer"
          aria-expanded={isOpen}
        />
        {/* Below `expand` this is a drawer; from it up the navbar shows the content inline. */}
        <Drawer
          id="navbar-drawer"
          direction="end"
          isOpen={isOpen}
          toggle={toggle}
          labelledBy="navbar-drawer-title"
        >
          <DrawerHeader toggle={toggle} id="navbar-drawer-title">
            reactstrap
          </DrawerHeader>
          <DrawerBody>
            <Nav className="me-auto" navbar>
              <NavItem>
                <NavLink href="/components/">Components</NavLink>
              </NavItem>
              <NavItem>
                <NavLink href="https://github.com/ConventionCatCorp/reactstrap">
                  GitHub
                </NavLink>
              </NavItem>
              <NavItem>
                <UncontrolledMenu placement="bottom-end">
                  <MenuToggle nav>Options</MenuToggle>
                  <MenuList>
                    <MenuItem>Option 1</MenuItem>
                    <MenuItem>Option 2</MenuItem>
                    <MenuDivider />
                    <MenuItem>Reset</MenuItem>
                  </MenuList>
                </UncontrolledMenu>
              </NavItem>
            </Nav>
            <NavbarText>Simple Text</NavbarText>
          </DrawerBody>
        </Drawer>
      </Navbar>
    </div>
  );
}

export default Example;

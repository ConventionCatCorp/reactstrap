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
  UncontrolledDropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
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
              <UncontrolledDropdown nav inNavbar>
                <DropdownToggle nav caret>
                  Options
                </DropdownToggle>
                <DropdownMenu end>
                  <DropdownItem>Option 1</DropdownItem>
                  <DropdownItem>Option 2</DropdownItem>
                  <DropdownItem divider />
                  <DropdownItem>Reset</DropdownItem>
                </DropdownMenu>
              </UncontrolledDropdown>
            </Nav>
            <NavbarText>Simple Text</NavbarText>
          </DrawerBody>
        </Drawer>
      </Navbar>
    </div>
  );
}

export default Example;

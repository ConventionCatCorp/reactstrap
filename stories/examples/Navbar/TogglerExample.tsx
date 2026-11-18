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
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);

  return (
    <div>
      <Navbar color="faded">
        <NavbarBrand href="/" className="me-auto">
          reactstrap
        </NavbarBrand>
        <NavbarToggler
          onClick={toggle}
          className="me-2"
          aria-controls="toggler-drawer"
          aria-expanded={isOpen}
        />
        <Drawer
          id="toggler-drawer"
          direction="end"
          isOpen={isOpen}
          toggle={toggle}
        >
          <DrawerHeader toggle={toggle}>reactstrap</DrawerHeader>
          <DrawerBody>
            <Nav navbar>
              <NavItem>
                <NavLink href="/components/">Components</NavLink>
              </NavItem>
              <NavItem>
                <NavLink href="https://github.com/ConventionCatCorp/reactstrap">
                  GitHub
                </NavLink>
              </NavItem>
            </Nav>
          </DrawerBody>
        </Drawer>
      </Navbar>
    </div>
  );
}

export default Example;

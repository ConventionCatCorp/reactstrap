import { useState } from 'react';
import {
  InputGroup,
  Input,
  Button,
  Menu,
  MenuToggle,
  MenuList,
  MenuItem,
  MenuHeader,
  MenuDivider,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [splitButtonOpen, setSplitButtonOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const toggleSplit = () => setSplitButtonOpen(!splitButtonOpen);

  return (
    <div>
      <InputGroup>
        <Button>I&lsquo;m a button</Button>
        <Input />
      </InputGroup>
      <br />
      <InputGroup>
        <Input />
        <Menu isOpen={menuOpen} toggle={toggleMenu} placement="bottom-end">
          <MenuToggle>Button Menu</MenuToggle>
          <MenuList>
            <MenuHeader>Header</MenuHeader>
            <MenuItem disabled>Action</MenuItem>
            <MenuItem>Another Action</MenuItem>
            <MenuDivider />
            <MenuItem>Another Action</MenuItem>
          </MenuList>
        </Menu>
      </InputGroup>
      <br />
      <InputGroup>
        <Button variant="outline">Split Button</Button>
        <Menu isOpen={splitButtonOpen} toggle={toggleSplit}>
          <MenuToggle split variant="outline" />
          <MenuList>
            <MenuHeader>Header</MenuHeader>
            <MenuItem disabled>Action</MenuItem>
            <MenuItem>Another Action</MenuItem>
            <MenuDivider />
            <MenuItem>Another Action</MenuItem>
          </MenuList>
        </Menu>
        <Input placeholder="and..." />
        <Button color="secondary">I&lsquo;m a button</Button>
      </InputGroup>
    </div>
  );
}

export default Example;

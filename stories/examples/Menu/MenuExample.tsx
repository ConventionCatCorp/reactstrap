import { useState } from 'react';
import {
  Menu,
  MenuToggle,
  MenuList,
  MenuItem,
  MenuHeader,
  MenuDivider,
  type MenuListProps,
  type MenuProps,
} from '@conventioncatcorp/reactstrap';

function Example({
  placement,
  autoClose,
  ...args
}: MenuListProps & Pick<MenuProps, 'placement' | 'autoClose'>) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="d-flex p-5">
      <Menu
        isOpen={isOpen}
        toggle={() => setIsOpen((open) => !open)}
        placement={placement}
        autoClose={autoClose}
      >
        <MenuToggle>Menu</MenuToggle>
        <MenuList {...args}>
          <MenuHeader>Header</MenuHeader>
          <MenuItem>Some Action</MenuItem>
          <MenuItem text>Menu Item Text</MenuItem>
          <MenuItem disabled>Action (disabled)</MenuItem>
          <MenuDivider />
          <MenuItem active>Active Action</MenuItem>
          <MenuItem>Bar Action</MenuItem>
          <MenuItem href="#">Link Action</MenuItem>
        </MenuList>
      </Menu>
    </div>
  );
}

export default Example;

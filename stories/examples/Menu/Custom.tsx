import { useState } from 'react';
import {
  Menu,
  MenuList,
  MenuToggle,
  MenuItem,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Menu isOpen={isOpen} toggle={() => setIsOpen(!isOpen)} autoClose="outside">
      <MenuToggle tag="a" href="#" onClick={(e) => e.preventDefault()}>
        Custom toggle
      </MenuToggle>
      <MenuList className="p-3" style={{ minWidth: 240 }}>
        <form onSubmit={(e) => e.preventDefault()}>
          <label className="form-label" htmlFor="menu-email">
            Email
          </label>
          <input id="menu-email" className="form-control mb-2" type="email" />
        </form>
        <MenuItem text>Clicks inside keep this menu open.</MenuItem>
      </MenuList>
    </Menu>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Any element can be the toggle (`tag`), and the list can hold any content. `autoClose="outside"` keeps it open for clicks inside; typing in inputs is never hijacked by keyboard navigation.',
    },
  },
};

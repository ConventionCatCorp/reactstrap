import { useState } from 'react';
import {
  MenuToggle,
  MenuList,
  MenuItem,
  UncontrolledMenu,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [lastClicked, setLastClicked] = useState<number | null>(null);

  return (
    <div
      style={{
        width: 300,
        height: 100,
        border: '1px solid',
        padding: 8,
        overflow: 'hidden',
      }}
    >
      Container with overflow: hidden.
      <br />
      Last clicked: {lastClicked ?? 'none'}
      <UncontrolledMenu>
        <MenuToggle size="sm">Menu</MenuToggle>
        <MenuList container="body">
          {[1, 2, 3].map((n) => (
            <MenuItem key={n} onClick={() => setLastClicked(n)}>
              Action {n}
            </MenuItem>
          ))}
        </MenuList>
      </UncontrolledMenu>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`container` portals the menu (here into `body`) so clipping ancestors don’t cut it off. Inside an open `<dialog>`, `body` resolves to the dialog.',
    },
  },
};

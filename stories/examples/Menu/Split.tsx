import {
  Button,
  MenuToggle,
  MenuList,
  MenuItem,
  MenuDivider,
  UncontrolledButtonMenu,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex gap-2">
      <UncontrolledButtonMenu>
        <Button color="primary">Primary</Button>
        <MenuToggle split color="primary" />
        <MenuList>
          <MenuItem>Action</MenuItem>
          <MenuItem>Another action</MenuItem>
          <MenuDivider />
          <MenuItem>Separated link</MenuItem>
        </MenuList>
      </UncontrolledButtonMenu>
      <UncontrolledButtonMenu size="sm">
        <Button variant="outline">Small outline</Button>
        <MenuToggle split variant="outline" />
        <MenuList>
          <MenuItem>Action</MenuItem>
          <MenuItem>Another action</MenuItem>
        </MenuList>
      </UncontrolledButtonMenu>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`ButtonMenu` wraps the `Menu` in a `.btn-group`; `MenuToggle split` renders `.menu-toggle-split`. The `.menu` follows the toggle, which keeps the toggle’s corners rounded.',
    },
  },
};

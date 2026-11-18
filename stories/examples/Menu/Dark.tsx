import {
  MenuToggle,
  MenuList,
  MenuItem,
  MenuDivider,
  UncontrolledMenu,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex gap-2">
      <UncontrolledMenu>
        <MenuToggle>Dark</MenuToggle>
        <MenuList data-bs-theme="dark">
          <MenuItem active>Action</MenuItem>
          <MenuItem>Another action</MenuItem>
          <MenuDivider />
          <MenuItem>Separated link</MenuItem>
        </MenuList>
      </UncontrolledMenu>
      <UncontrolledMenu>
        <MenuToggle>Translucent</MenuToggle>
        <MenuList translucent>
          <MenuItem>Action</MenuItem>
          <MenuItem>Another action</MenuItem>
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
        'Dark menus use `data-bs-theme="dark"`; `translucent` blurs what is behind the menu.',
    },
  },
};

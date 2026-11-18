import {
  MenuToggle,
  MenuList,
  MenuItem,
  MenuHeader,
  UncontrolledMenu,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <UncontrolledMenu
      onToggle={(_event, isOpen) => console.log('menu open:', isOpen)}
    >
      <MenuToggle variant="outline">Uncontrolled</MenuToggle>
      <MenuList>
        <MenuHeader>Header</MenuHeader>
        <MenuItem>Action</MenuItem>
        <MenuItem>Another action</MenuItem>
      </MenuList>
    </UncontrolledMenu>
  );
}

export default Example;

import {
  Button,
  ButtonGroup,
  UncontrolledButtonMenu,
  MenuToggle,
  MenuList,
  MenuItem,
  MenuHeader,
  MenuDivider,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <ButtonGroup className="my-2">
      <Button color="secondary">Left</Button>
      <Button color="secondary">Middle</Button>
      <UncontrolledButtonMenu>
        <MenuToggle>Menu</MenuToggle>
        <MenuList>
          <MenuHeader>Header</MenuHeader>
          <MenuItem disabled>Action</MenuItem>
          <MenuItem>Another Action</MenuItem>
          <MenuDivider />
          <MenuItem>Another Action</MenuItem>
        </MenuList>
      </UncontrolledButtonMenu>
    </ButtonGroup>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Place a `ButtonGroup` within another `ButtonGroup` when you want menus mixed with a series of buttons.',
    },
  },
};

import {
  MenuToggle,
  MenuList,
  MenuItem,
  UncontrolledMenu,
  type MenuPlacement,
} from '@conventioncatcorp/reactstrap';

const placements: MenuPlacement[] = [
  'bottom-start',
  'bottom-end',
  'top-start',
  'top-end',
  'end-start',
  'start-start',
];

function Example() {
  return (
    <div className="d-flex flex-wrap gap-2 p-5 justify-content-center">
      {placements.map((placement) => (
        <UncontrolledMenu key={placement} placement={placement}>
          <MenuToggle>{placement}</MenuToggle>
          <MenuList>
            <MenuItem>Action</MenuItem>
            <MenuItem>Another action</MenuItem>
            <MenuItem>Something else here</MenuItem>
          </MenuList>
        </UncontrolledMenu>
      ))}
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Floating UI placements; logical `start`/`end` sides follow the toggle’s `direction` (RTL aware). The menu flips when there isn’t enough space.',
    },
  },
};

import {
  MenuToggle,
  MenuList,
  MenuItem,
  MenuDivider,
  Submenu,
  UncontrolledMenu,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex gap-2">
      <UncontrolledMenu>
        <MenuToggle>Hover or click</MenuToggle>
        <MenuList>
          <MenuItem>New file</MenuItem>
          <Submenu label="Open recent">
            <MenuItem>report.pdf</MenuItem>
            <MenuItem>notes.md</MenuItem>
            <Submenu label="More">
              <MenuItem>archive.zip</MenuItem>
              <MenuItem>old.txt</MenuItem>
            </Submenu>
          </Submenu>
          <Submenu label="Share">
            <MenuItem>Email</MenuItem>
            <MenuItem>Copy link</MenuItem>
          </Submenu>
          <MenuDivider />
          <MenuItem>Quit</MenuItem>
        </MenuList>
      </UncontrolledMenu>
      <UncontrolledMenu>
        <MenuToggle>Click only</MenuToggle>
        <MenuList>
          <Submenu label="Options" trigger="click">
            <MenuItem>One</MenuItem>
            <MenuItem>Two</MenuItem>
          </Submenu>
        </MenuList>
      </UncontrolledMenu>
      <UncontrolledMenu backLabel="Zurück">
        <MenuToggle>Scrollable (stacked)</MenuToggle>
        <MenuList scrollable>
          <MenuItem>Neue Datei</MenuItem>
          <Submenu label="Teilen">
            <MenuItem>E-Mail</MenuItem>
            <MenuItem>Link kopieren</MenuItem>
          </Submenu>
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
        '`Submenu` renders `div.submenu` with a trigger item and a nested menu at the logical end. Hover, click, Enter/Space and → open it; ← and Escape close it; opening one closes its siblings. Below `576px`, or when the root list scrolls (`scrollable`, or too tall for the viewport), submenus open in place of their parent with a Back item (`.menu-back`, label via `backLabel` on `Menu` or `Submenu`); in that layout clicks/taps open them even with `trigger="hover"`.',
    },
  },
};

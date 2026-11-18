import { useState } from 'react';
import {
  Menu,
  MenuToggle,
  MenuList,
  MenuItem,
  MenuHeader,
} from '@conventioncatcorp/reactstrap';

const icon = (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
    <circle cx="8" cy="8" r="6" />
  </svg>
);

const plans = ['Free', 'Pro', 'Team'];

function Example() {
  const [isOpen, setIsOpen] = useState(false);
  const [plan, setPlan] = useState('Pro');

  return (
    <Menu isOpen={isOpen} toggle={() => setIsOpen(!isOpen)}>
      <MenuToggle>Plan: {plan}</MenuToggle>
      <MenuList>
        <MenuHeader>Choose a plan</MenuHeader>
        {plans.map((p) => (
          <MenuItem
            key={p}
            icon={icon}
            description={`The ${p.toLowerCase()} plan`}
            check
            selected={plan === p}
            onClick={() => setPlan(p)}
          >
            {p}
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`icon`, `description` and `check` fill the `.menu-item-icon`, `.menu-item-content`/`.menu-item-description` and `.menu-item-check` slots; the check shows on `selected` items.',
    },
  },
};

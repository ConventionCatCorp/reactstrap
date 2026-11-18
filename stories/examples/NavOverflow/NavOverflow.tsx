import { useState } from 'react';
import { NavOverflow, NavOverflowItem } from '@conventioncatcorp/reactstrap';

const pages = [
  'Overview',
  'Projects',
  'Issues',
  'Pull requests',
  'Discussions',
  'Actions',
  'Wiki',
  'Security',
  'Insights',
  'Settings',
];

function Example() {
  const [active, setActive] = useState('Overview');
  return (
    <div style={{ resize: 'horizontal', overflow: 'hidden', width: 600 }}>
      <NavOverflow navProps={{ underline: true }}>
        {pages.map((page) => (
          <NavOverflowItem
            key={page}
            href="#"
            active={page === active}
            onClick={() => setActive(page)}
          >
            {page}
          </NavOverflowItem>
        ))}
      </NavOverflow>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Drag the corner to resize: items that no longer fit move into the "More" menu, keeping `active`/`disabled`.',
    },
  },
};

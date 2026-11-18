import { useState } from 'react';
import { Tooltip } from '@conventioncatcorp/reactstrap';

function Example() {
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const toggle = () => setTooltipOpen(!tooltipOpen);

  return (
    <div>
      <p>
        Tooltips stay open while the pointer is on them, so users can select
        their text. Set <code>autohide</code> to hide as soon as the pointer
        leaves the{' '}
        <span
          style={{ textDecoration: 'underline', color: 'blue' }}
          id="DisabledAutoHideExample"
        >
          tooltip
        </span>
        .
      </p>
      <Tooltip
        placement="top"
        isOpen={tooltipOpen}
        autohide
        target="DisabledAutoHideExample"
        toggle={toggle}
      >
        This hides as soon as the pointer leaves the target.
      </Tooltip>
    </div>
  );
}

export default Example;

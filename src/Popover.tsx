import type { Ref } from 'react';
import classNames from 'classnames';
import TooltipPopoverWrapper, {
  type TooltipPopoverWrapperProps,
} from './TooltipPopoverWrapper';

export interface PopoverProps extends TooltipPopoverWrapperProps {
  /** @default 'right' */
  readonly placement?: TooltipPopoverWrapperProps['placement'];
  /** @default 'bs-popover' */
  readonly placementPrefix?: string;
  /** @default 'click' */
  readonly trigger?: TooltipPopoverWrapperProps['trigger'];
  /** @default 8 */
  readonly offset?: TooltipPopoverWrapperProps['offset'];
  /** The underlying `TooltipPopoverWrapper` instance. */
  readonly ref?: Ref<TooltipPopoverWrapper>;
}

function Popover({
  placement = 'right',
  placementPrefix = 'bs-popover',
  trigger = 'click',
  offset = 8,
  arrowClassName,
  floatingClassName,
  innerClassName,
  ...props
}: PopoverProps) {
  return (
    <TooltipPopoverWrapper
      {...props}
      placement={placement}
      placementPrefix={placementPrefix}
      trigger={trigger}
      offset={offset}
      arrowClassName={classNames('popover-arrow', arrowClassName)}
      floatingClassName={classNames('popover', 'show', floatingClassName)}
      innerClassName={classNames('popover-inner', innerClassName)}
    />
  );
}

export default Popover;

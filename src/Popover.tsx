import type { Ref } from 'react';
import classNames from 'classnames';
import TooltipPopoverWrapper, {
  type TooltipPopoverWrapperProps,
} from './TooltipPopoverWrapper';

export interface PopoverProps extends TooltipPopoverWrapperProps {
  /** @default 'right' */
  placement?: TooltipPopoverWrapperProps['placement'];
  /** @default 'bs-popover' */
  placementPrefix?: string;
  /** @default 'click' */
  trigger?: TooltipPopoverWrapperProps['trigger'];
  /** @default 8 */
  offset?: TooltipPopoverWrapperProps['offset'];
  /**
   * Fade in and out; `false` adds `popover-instant`.
   * @default true
   */
  fade?: boolean;
  /** The underlying `TooltipPopoverWrapper` instance. */
  ref?: Ref<TooltipPopoverWrapper>;
}

/** Children (`PopoverHeader`, `PopoverBody`) render directly inside `.popover`, after the arrow. */
function Popover({
  placement = 'right',
  placementPrefix = 'bs-popover',
  trigger = 'click',
  offset = 8,
  fade = true,
  arrowClassName,
  floatingClassName,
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
      floatingClassName={classNames(
        'popover',
        !fade && 'popover-instant',
        floatingClassName,
      )}
    />
  );
}

export default Popover;

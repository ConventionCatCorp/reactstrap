import type { Ref } from 'react';
import classNames from 'classnames';
import TooltipPopoverWrapper, {
  type TooltipPopoverWrapperProps,
} from './TooltipPopoverWrapper';

export interface TooltipProps extends TooltipPopoverWrapperProps {
  /** @default 'top' */
  placement?: TooltipPopoverWrapperProps['placement'];
  /**
   * Hide as soon as the pointer leaves the target; by default the tooltip stays open while
   * the pointer is on it (WCAG 1.4.13).
   * @default false
   */
  autohide?: boolean;
  /** @default 'bs-tooltip' */
  placementPrefix?: string;
  /** @default 'hover focus' */
  trigger?: TooltipPopoverWrapperProps['trigger'];
  /**
   * Fade in and out; `false` adds `tooltip-instant`.
   * @default true
   */
  fade?: boolean;
  /** The underlying `TooltipPopoverWrapper` instance. */
  ref?: Ref<TooltipPopoverWrapper>;
}

function Tooltip({
  placement = 'top',
  autohide = false,
  placementPrefix = 'bs-tooltip',
  trigger = 'hover focus',
  fade = true,
  arrowClassName,
  floatingClassName,
  innerClassName,
  ...props
}: TooltipProps) {
  return (
    <TooltipPopoverWrapper
      {...props}
      placement={placement}
      autohide={autohide}
      placementPrefix={placementPrefix}
      trigger={trigger}
      arrowClassName={classNames('tooltip-arrow', arrowClassName)}
      floatingClassName={classNames(
        'tooltip',
        !fade && 'tooltip-instant',
        floatingClassName,
      )}
      innerClassName={classNames('tooltip-inner', innerClassName)}
    />
  );
}

export default Tooltip;

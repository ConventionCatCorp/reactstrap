import {
  Component,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
  type RefObject,
  type SyntheticEvent,
} from 'react';
import type { Boundary, OffsetOptions, Strategy } from '@floating-ui/react-dom';
import FloatingContent, {
  type FloatingMiddleware,
  type FloatingPlacement,
} from './FloatingContent';
import {
  getTarget,
  mapToCssModules,
  omit,
  type CSSModule,
  type Trigger,
  type Target,
} from './utils';

export type TooltipPopoverDelay = number | { show?: number; hide?: number };

/** Extra props go to the floating `[role=tooltip]` element. */
export interface TooltipPopoverWrapperProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  children?: ReactNode | ((args: { update: () => void }) => ReactNode);
  /** Element(s) that trigger the popup: selector, element, ref or getter. */
  target: Target;
  /** Where to portal the popup; `'inline'` renders in place. */
  container?: Target;
  isOpen?: boolean;
  /** Ignore triggers and `toggle` calls. */
  disabled?: boolean;
  hideArrow?: boolean;
  /** Clipping boundary for `shift`. */
  boundary?: Boundary;
  placement?: FloatingPlacement;
  /** Class of the floating element. */
  className?: string;
  /** When set, children are wrapped in a `div` with this class (Tooltip: `tooltip-inner`). */
  innerClassName?: string;
  arrowClassName?: string;
  floatingClassName?: string;
  cssModule?: CSSModule;
  /** Called to open or close the popup. */
  toggle?: MouseEventHandler<any> | (() => void);
  /**
   * Hide when the pointer leaves the target even if it moves onto the popup.
   * @default false
   */
  autohide?: boolean;
  /** Adds `${placementPrefix}-auto` to the floating element. */
  placementPrefix?: string;
  /** Show/hide delay in ms (default `{ show: 0, hide: 50 }`). */
  delay?: TooltipPopoverDelay;
  /** Extra Floating UI middleware; see `FloatingContent`. */
  middleware?: FloatingMiddleware[];
  strategy?: Strategy;
  /** Distance from the target; falls back to `FloatingContent.defaultProps.offset`. */
  offset?: OffsetOptions;
  /** Ref to the floating element. */
  innerRef?: Ref<HTMLElement>;
  /** Space separated: `click`, `hover`, `focus`, `legacy` or `manual`. */
  trigger?: Trigger;
  flip?: boolean;
}

interface TooltipPopoverWrapperState {
  isOpen?: boolean;
}

type AnyEvent = Event | SyntheticEvent;

const DEFAULT_DELAYS = { show: 0, hide: 50 };

const ownKeys = [
  'children',
  'placement',
  'target',
  'container',
  'isOpen',
  'disabled',
  'hideArrow',
  'boundary',
  'className',
  'innerClassName',
  'arrowClassName',
  'floatingClassName',
  'cssModule',
  'toggle',
  'autohide',
  'placementPrefix',
  'delay',
  'middleware',
  'strategy',
  'offset',
  'innerRef',
  'trigger',
  'flip',
] as const;

const isInDOMSubtree = (element: Node, subtreeRoot: Element | null) =>
  !!subtreeRoot && (element === subtreeRoot || subtreeRoot.contains(element));

const isInDOMSubtrees = (element: Node, subtreeRoots: Element[]) =>
  subtreeRoots.some((root) => isInDOMSubtree(element, root));

class TooltipPopoverWrapper extends Component<
  TooltipPopoverWrapperProps,
  TooltipPopoverWrapperState
> {
  private targets: Element[] = [];
  private popover: HTMLElement | null = null;
  private mounted = false;
  private showTimeout?: ReturnType<typeof setTimeout>;
  private hideTimeout?: ReturnType<typeof setTimeout>;
  private currentTargetElement: Element | null = null;

  constructor(props: TooltipPopoverWrapperProps) {
    super(props);
    this.state = { isOpen: props.isOpen };
  }

  static getDerivedStateFromProps(
    props: TooltipPopoverWrapperProps,
    state: TooltipPopoverWrapperState,
  ): TooltipPopoverWrapperState | null {
    return props.isOpen && !state.isOpen ? { isOpen: props.isOpen } : null;
  }

  override componentDidMount() {
    this.mounted = true;
    this.updateTarget();
    this.syncEscapeListener();
  }

  override componentDidUpdate() {
    this.syncEscapeListener();
  }

  override componentWillUnmount() {
    this.mounted = false;
    this.removeEscapeListener();
    this.removeTargetEvents();
    this.targets = [];
    this.clearShowTimeout();
    this.clearHideTimeout();
  }

  private get trigger() {
    return this.props.trigger ?? 'click';
  }

  handleDocumentClick = (e: MouseEvent) => {
    const triggers = this.trigger.split(' ');
    const target = e.target as Node;

    if (
      triggers.includes('legacy') &&
      (this.props.isOpen || isInDOMSubtrees(target, this.targets))
    ) {
      if (this.hideTimeout) this.clearHideTimeout();
      if (this.props.isOpen && !isInDOMSubtree(target, this.popover)) {
        this.hideWithDelay(e);
      } else if (!this.props.isOpen) {
        this.showWithDelay(e);
      }
    } else if (
      triggers.includes('click') &&
      isInDOMSubtrees(target, this.targets)
    ) {
      if (this.hideTimeout) this.clearHideTimeout();
      if (this.props.isOpen) this.hideWithDelay(e);
      else this.showWithDelay(e);
    }
  };

  onMouseOverTooltipContent = () => {
    if (this.trigger.includes('hover') && !this.props.autohide) {
      if (this.hideTimeout) this.clearHideTimeout();
      if (this.state.isOpen && !this.props.isOpen) this.toggle();
    }
  };

  onMouseLeaveTooltipContent = (e: ReactMouseEvent) => {
    if (this.trigger.includes('hover') && !this.props.autohide) {
      if (this.showTimeout) this.clearShowTimeout();
      this.hideTimeout = setTimeout(() => this.hide(e), this.getDelay('hide'));
    }
  };

  /**
   * Document capture listener while open (WCAG 1.4.13): Escape closes the popup wherever focus
   * is, and is consumed so it doesn't also close a parent dialog.
   */
  onDocumentKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !this.props.isOpen || this.props.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    this.hide(e);
  };

  private escapeListening = false;

  syncEscapeListener() {
    if (this.props.isOpen && !this.escapeListening) {
      document.addEventListener('keydown', this.onDocumentKeyDown, true);
      this.escapeListening = true;
    } else if (!this.props.isOpen) {
      this.removeEscapeListener();
    }
  }

  removeEscapeListener() {
    document.removeEventListener('keydown', this.onDocumentKeyDown, true);
    this.escapeListening = false;
  }

  /** Focus moving from a target into the popup (or back) keeps it open. */
  onTargetFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && isInDOMSubtree(next, this.popover)) return;
    this.hide(e);
  };

  onBlurTooltipContent = (e: ReactFocusEvent) => {
    if (!this.trigger.includes('focus')) return;
    const next = e.relatedTarget as Node | null;
    if (
      next &&
      (isInDOMSubtree(next, this.popover) ||
        isInDOMSubtrees(next, this.targets))
    ) {
      return;
    }
    this.hide(e);
  };

  getRef = (el: HTMLElement | null) => {
    const { innerRef } = this.props;
    if (typeof innerRef === 'function') innerRef(el);
    else if (innerRef) (innerRef as RefObject<HTMLElement | null>).current = el;
    this.popover = el;
  };

  getDelay(key: 'show' | 'hide'): number {
    const { delay = DEFAULT_DELAYS } = this.props;
    if (typeof delay === 'object') {
      const value = delay[key];
      return value === undefined || isNaN(value) ? DEFAULT_DELAYS[key] : value;
    }
    return delay;
  }

  getCurrentTarget(target: Element | null): Element | null {
    if (!target) return null;
    if (this.targets.includes(target)) return target;
    return this.getCurrentTarget(target.parentElement);
  }

  show = (e?: AnyEvent) => {
    if (this.props.isOpen) return;
    this.clearShowTimeout();
    this.currentTargetElement = e
      ? (e.currentTarget as Element | null) ||
        this.getCurrentTarget(e.target as Element)
      : null;
    if (e && 'composedPath' in e && typeof e.composedPath === 'function') {
      this.currentTargetElement =
        (e.composedPath()[0] as Element | undefined) ||
        this.currentTargetElement;
    }
    this.toggle(e);
  };

  showWithDelay = (e?: AnyEvent) => {
    if (this.hideTimeout) this.clearHideTimeout();
    this.showTimeout = setTimeout(() => this.show(e), this.getDelay('show'));
  };

  hide = (e?: AnyEvent) => {
    if (!this.props.isOpen) return;
    this.clearHideTimeout();
    this.currentTargetElement = null;
    this.toggle(e);
  };

  hideWithDelay = (e?: AnyEvent) => {
    if (this.showTimeout) this.clearShowTimeout();
    this.hideTimeout = setTimeout(() => this.hide(e), this.getDelay('hide'));
  };

  clearShowTimeout() {
    clearTimeout(this.showTimeout);
    this.showTimeout = undefined;
  }

  clearHideTimeout() {
    clearTimeout(this.hideTimeout);
    this.hideTimeout = undefined;
  }

  addEventOnTargets(type: string, handler: EventListener) {
    this.targets.forEach((t) => t.addEventListener(type, handler, true));
  }

  removeEventOnTargets(type: string, handler: EventListener) {
    this.targets.forEach((t) => t.removeEventListener(type, handler, true));
  }

  addTargetEvents() {
    const triggers = this.trigger.split(' ');
    if (!this.trigger || triggers.includes('manual')) return;

    if (triggers.includes('click') || triggers.includes('legacy')) {
      document.addEventListener('click', this.handleDocumentClick, true);
    }

    if (this.targets.length) {
      if (triggers.includes('hover')) {
        this.addEventOnTargets('mouseover', this.showWithDelay);
        this.addEventOnTargets('mouseout', this.hideWithDelay);
      }
      if (triggers.includes('focus')) {
        this.addEventOnTargets('focusin', this.show);
        this.addEventOnTargets(
          'focusout',
          this.onTargetFocusOut as EventListener,
        );
      }
    }
  }

  removeTargetEvents() {
    this.removeEventOnTargets('mouseover', this.showWithDelay);
    this.removeEventOnTargets('mouseout', this.hideWithDelay);
    this.removeEventOnTargets('focusin', this.show);
    this.removeEventOnTargets(
      'focusout',
      this.onTargetFocusOut as EventListener,
    );
    document.removeEventListener('click', this.handleDocumentClick, true);
  }

  updateTarget() {
    this.removeTargetEvents();
    this.targets = Array.from(getTarget(this.props.target, true));
    this.currentTargetElement = this.currentTargetElement || this.targets[0];
    this.addTargetEvents();
  }

  toggle(e?: AnyEvent) {
    if (this.props.disabled || !this.mounted) {
      e?.preventDefault();
      return;
    }
    this.props.toggle?.(e as ReactMouseEvent);
  }

  override render() {
    if (this.props.isOpen) this.updateTarget();

    const target = this.currentTargetElement || this.targets[0];
    if (!target) return null;

    const {
      className,
      cssModule,
      innerClassName,
      isOpen,
      hideArrow,
      boundary,
      placement,
      placementPrefix,
      arrowClassName,
      floatingClassName,
      container,
      middleware,
      strategy,
      offset,
      flip,
      children,
    } = this.props;

    return (
      // Hovering the popup keeps it open (unless `autohide`).
      // oxlint-disable-next-line jsx-a11y/mouse-events-have-key-events -- focus trigger lives on targets
      <FloatingContent
        {...omit(this.props, ownKeys)}
        innerRef={this.getRef}
        role="tooltip"
        className={className}
        target={target}
        isOpen={isOpen}
        hideArrow={hideArrow}
        boundary={boundary}
        placement={placement}
        placementPrefix={placementPrefix}
        arrowClassName={arrowClassName}
        floatingClassName={floatingClassName}
        container={container}
        middleware={middleware}
        strategy={strategy}
        offset={offset}
        cssModule={cssModule}
        flip={flip}
        onMouseOver={this.onMouseOverTooltipContent}
        onMouseLeave={this.onMouseLeaveTooltipContent}
        onBlur={this.onBlurTooltipContent}
      >
        {({ update }) => {
          const content =
            typeof children === 'function' ? children({ update }) : children;
          return innerClassName ? (
            <div className={mapToCssModules(innerClassName, cssModule)}>
              {content}
            </div>
          ) : (
            content
          );
        }}
      </FloatingContent>
    );
  }
}

export default TooltipPopoverWrapper;

import {
  Component,
  useState,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import {
  arrow,
  autoPlacement,
  autoUpdate,
  flip as flipMiddleware,
  limitShift,
  offset as offsetMiddleware,
  shift,
  useFloating,
  type Alignment,
  type Boundary,
  type Middleware,
  type OffsetOptions,
  type Placement,
  type Strategy,
} from '@floating-ui/react-dom';
import {
  getTarget,
  mapToCssModules,
  type CSSModule,
  type PolymorphicClassExtras,
  type Target,
} from './utils';
import Fade, { type FadeProps } from './Fade';

/** Floating UI middleware; falsy entries are skipped (`[cond && hide()]`). */
export type FloatingMiddleware = Middleware | false | null | undefined;

/**
 * Default `[name, middleware]` slots in order, each replaced in place by a same-named
 * user middleware (Floating UI runs middleware in array order); other user middleware follows.
 */
export function mergeMiddleware(
  slots: [name: string, middleware: FloatingMiddleware][],
  extra: FloatingMiddleware[],
): Middleware[] {
  const user = extra.filter((m): m is Middleware => !!m);
  const byName = new Map(user.map((m) => [m.name, m]));
  const merged = slots
    .map(([name, m]) => byName.get(name) ?? m)
    .filter((m): m is Middleware => !!m);
  return [...merged, ...user.filter((m) => !merged.includes(m))];
}

/** Floating UI placement, plus `auto*` (best fitting side, via `autoPlacement`). */
export type FloatingPlacement = Placement | 'auto' | `auto-${Alignment}`;

/** Defaults applied by React. Mutable on purpose: apps may patch e.g. `FloatingContent.defaultProps.offset`. */
export interface FloatingContentDefaultProps {
  boundary: Boundary;
  placement: FloatingPlacement;
  hideArrow: boolean;
  isOpen: boolean;
  offset: OffsetOptions;
  flip: boolean;
  container: Target;
  middleware: FloatingMiddleware[];
  onClosed: () => void;
  fade: boolean;
  transition: FadeProps;
}

export interface FloatingContentOwnProps {
  readonly children: ReactNode | ((args: { update: () => void }) => ReactNode);
  /** Element the floating element is positioned against. */
  readonly target: Target;
  /** Where to portal the floating element; `'inline'` renders in place. */
  readonly container?: Target;
  readonly floatingClassName?: string;
  readonly placement?: FloatingPlacement;
  /** Adds `${placementPrefix}-auto` to the floating element. */
  readonly placementPrefix?: string;
  readonly arrowClassName?: string;
  readonly hideArrow?: boolean;
  readonly isOpen?: boolean;
  readonly cssModule?: CSSModule;
  /** Distance from the target (`offset` middleware). */
  readonly offset?: OffsetOptions;
  /** Placements to try when `flip`ping (ignored for `auto*` placements). */
  readonly fallbackPlacements?: Placement[];
  /** Flip to the opposite side when it would overflow. */
  readonly flip?: boolean;
  /**
   * Extra Floating UI middleware, run after the defaults (`offset`, `flip` or `autoPlacement`,
   * `shift`, `arrow`); a same-named one replaces that default in place.
   */
  readonly middleware?: FloatingMiddleware[];
  readonly strategy?: Strategy;
  /** Clipping boundary for `shift` (which keeps the element tethered to the target). */
  readonly boundary?: Boundary;
  readonly onClosed?: () => void;
  /** Animate with Fade. */
  readonly fade?: boolean;
  /** Props for the Fade transition. */
  readonly transition?: FadeProps;
}

/** Props of `FloatingContent`; extra props (typed by `tag`, default `div`) go to the Fade wrapper. */
export type FloatingContentProps<T extends ElementType = 'div'> =
  FloatingContentOwnProps & PolymorphicClassExtras<FloatingContentOwnProps, T>;

interface FloatingContentState {
  isOpen?: boolean;
}

type ResolvedProps = FloatingContentOwnProps &
  FloatingContentDefaultProps &
  Omit<HTMLAttributes<HTMLElement>, 'children'> & {
    readonly tag?: ElementType;
  };

type FloatingProps = Pick<
  ResolvedProps,
  | 'children'
  | 'placement'
  | 'offset'
  | 'flip'
  | 'fallbackPlacements'
  | 'boundary'
  | 'middleware'
  | 'strategy'
  | 'hideArrow'
  | 'arrowClassName'
> & { readonly reference: Element | null; readonly className: string };

function Floating({
  reference,
  placement,
  offset,
  flip,
  fallbackPlacements,
  boundary,
  middleware,
  strategy,
  hideArrow,
  className,
  arrowClassName,
  children,
}: FloatingProps) {
  const [arrowElement, setArrowElement] = useState<HTMLElement | null>(null);
  const [side, alignment] = placement.split('-') as [string, Alignment?];
  const auto = side === 'auto';

  const {
    refs,
    floatingStyles,
    isPositioned,
    middlewareData,
    update,
    placement: actualPlacement,
  } = useFloating({
    elements: { reference },
    placement: auto ? undefined : (placement as Placement),
    strategy,
    middleware: mergeMiddleware(
      [
        ['offset', offsetMiddleware(offset)],
        auto
          ? [
              'autoPlacement',
              autoPlacement(
                // Like Popper's `auto-start`: keep the requested alignment.
                alignment ? { alignment, autoAlignment: false } : undefined,
              ),
            ]
          : ['flip', flip && flipMiddleware({ fallbackPlacements })],
        // The limiter keeps it attached to the target (Popper's `tether`).
        ['shift', shift({ boundary, limiter: limitShift() })],
        ['arrow', arrowElement && arrow({ element: arrowElement })],
      ],
      middleware,
    ),
    whileElementsMounted: autoUpdate,
  });
  const { setFloating } = refs;
  const arrowData = middlewareData.arrow;

  return (
    <div
      ref={setFloating}
      style={floatingStyles}
      className={className}
      // Bootstrap 5 CSS keys arrows and spacing off this attribute.
      data-popper-placement={isPositioned ? actualPlacement : placement}
    >
      {typeof children === 'function' ? children({ update }) : children}
      {!hideArrow && (
        <span
          ref={setArrowElement}
          className={arrowClassName}
          style={{
            position: 'absolute',
            left: arrowData?.x,
            top: arrowData?.y,
          }}
        />
      )}
    </div>
  );
}

class FloatingContent<T extends ElementType = 'div'> extends Component<
  FloatingContentProps<T>,
  FloatingContentState
> {
  // Not `Readonly<P>`: lets JSX infer `T` from a string `tag` (else it widens to `ElementType`).
  declare props: FloatingContentProps<T>;
  static defaultProps: FloatingContentDefaultProps = {
    boundary: 'clippingAncestors',
    placement: 'auto',
    hideArrow: false,
    isOpen: false,
    offset: 0,
    flip: true,
    container: 'body',
    middleware: [],
    onClosed: () => {},
    fade: true,
    transition: {},
  };

  private element: HTMLDivElement | null = null;

  constructor(props: FloatingContentProps<T>) {
    super(props);
    this.state = { isOpen: props.isOpen };
  }

  static getDerivedStateFromProps(
    props: { isOpen?: boolean },
    state: FloatingContentState,
  ): FloatingContentState | null {
    return props.isOpen && !state.isOpen ? { isOpen: props.isOpen } : null;
  }

  override componentDidUpdate() {
    // May be a text node, which has no `focus`.
    const child = this.element?.childNodes[0] as
      | Partial<HTMLElement>
      | undefined;
    child?.focus?.();
  }

  onClosed = () => {
    (this.props as ResolvedProps).onClosed();
    this.setState({ isOpen: false });
  };

  getRef = (el: HTMLDivElement | null) => {
    this.element = el;
  };

  renderChildren(reference: Element | null) {
    const {
      cssModule,
      isOpen,
      target: _target,
      placementPrefix,
      arrowClassName,
      floatingClassName,
      tag,
      container: _container,
      onClosed: _onClosed,
      fade,
      transition,
      children,
      placement,
      offset,
      flip,
      fallbackPlacements,
      boundary,
      middleware,
      strategy,
      hideArrow,
      ...attrs
    } = this.props as ResolvedProps;

    return (
      <Fade
        {...transition}
        baseClass={fade ? transition.baseClass : ''}
        timeout={fade ? transition.timeout : 0}
        {...attrs}
        in={isOpen}
        onExited={this.onClosed}
        tag={tag}
      >
        <Floating
          {...{
            reference,
            children,
            placement,
            offset,
            flip,
            fallbackPlacements,
            boundary,
            middleware,
            strategy,
            hideArrow,
          }}
          className={mapToCssModules(
            classNames(
              floatingClassName,
              placementPrefix && `${placementPrefix}-auto`,
            ),
            cssModule,
          )}
          arrowClassName={mapToCssModules(
            classNames('arrow', arrowClassName),
            cssModule,
          )}
        />
      </Fade>
    );
  }

  override render() {
    if (!this.state.isOpen) return null;

    const { target, container } = this.props as ResolvedProps;
    const reference = target instanceof Element ? target : getTarget(target);

    return container === 'inline'
      ? this.renderChildren(reference)
      : createPortal(
          <div ref={this.getRef}>{this.renderChildren(reference)}</div>,
          getTarget(container) as Element,
        );
  }
}

export default FloatingContent;

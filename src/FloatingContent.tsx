import {
  Component,
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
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
import { usePresence } from './hooks';
import {
  getTarget,
  mapToCssModules,
  resolveContainer,
  type CSSModule,
  type PolymorphicClassExtras,
  type Target,
} from './utils';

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
}

export interface FloatingContentOwnProps {
  children: ReactNode | ((args: { update: () => void }) => ReactNode);
  /** Element the floating element is positioned against. */
  target: Target;
  /**
   * Where to portal the floating element; `'inline'` renders in place. `body` resolves to the
   * target's open `<dialog>` (top layer) when there is one.
   * @default 'body'
   */
  container?: Target;
  /** Class of the floating element (merged with `className`). */
  floatingClassName?: string;
  /** @default 'auto' */
  placement?: FloatingPlacement;
  /** Adds `${placementPrefix}-auto` to the floating element. */
  placementPrefix?: string;
  arrowClassName?: string;
  /** @default false */
  hideArrow?: boolean;
  /**
   * Show the floating element. It gets `.show` once positioned; on close `.show` is removed
   * and the element unmounts after its CSS transition.
   * @default false
   */
  isOpen?: boolean;
  cssModule?: CSSModule;
  /**
   * Distance from the target (`offset` middleware).
   * @default 0
   */
  offset?: OffsetOptions;
  /** Placements to try when `flip`ping (ignored for `auto*` placements). */
  fallbackPlacements?: Placement[];
  /**
   * Flip to the opposite side when it would overflow.
   * @default true
   */
  flip?: boolean;
  /**
   * Extra Floating UI middleware, run after the defaults (`offset`, `flip` or `autoPlacement`,
   * `shift`, `arrow`); a same-named one replaces that default in place.
   */
  middleware?: FloatingMiddleware[];
  strategy?: Strategy;
  /**
   * Clipping boundary for `shift` (which keeps the element tethered to the target).
   * @default 'clippingAncestors'
   */
  boundary?: Boundary;
  /** Called once the close transition ends and the element unmounted. */
  onClosed?: () => void;
  /** Ref to the floating element. */
  innerRef?: Ref<HTMLElement>;
}

/** Props of `FloatingContent`; extra props (typed by `tag`, default `div`) go to the floating element. */
export type FloatingContentProps<T extends ElementType = 'div'> =
  FloatingContentOwnProps & PolymorphicClassExtras<FloatingContentOwnProps, T>;

type ResolvedProps = FloatingContentOwnProps &
  FloatingContentDefaultProps &
  Omit<HTMLAttributes<HTMLElement>, 'children'> & { tag?: ElementType };

type FloatingProps = Omit<
  ResolvedProps,
  'target' | 'container' | 'isOpen' | 'onClosed' | 'innerRef'
> & {
  reference: Element | null;
  show: boolean;
  setNode: (el: HTMLElement | null) => void;
};

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) ref.current = value;
}

function Floating({
  reference,
  show,
  setNode,
  tag,
  placement,
  placementPrefix,
  offset,
  flip,
  fallbackPlacements,
  boundary,
  middleware,
  strategy,
  hideArrow,
  className,
  floatingClassName,
  arrowClassName,
  cssModule,
  style,
  children,
  ...attrs
}: FloatingProps) {
  const Tag: ElementType = tag ?? 'div';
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
  const ref = useCallback(
    (el: HTMLElement | null) => {
      setFloating(el);
      setNode(el);
    },
    [setFloating, setNode],
  );
  const arrowData = middlewareData.arrow;

  return (
    <Tag
      {...attrs}
      ref={ref}
      style={{ ...style, ...floatingStyles } as CSSProperties}
      className={mapToCssModules(
        classNames(
          className,
          floatingClassName,
          placementPrefix && `${placementPrefix}-auto`,
          // Only once positioned, so the CSS fade-in starts at the final position.
          show && isPositioned && 'show',
        ),
        cssModule,
      )}
      // Bootstrap 6 CSS keys arrows, spacing and transform origins off this attribute.
      data-bs-placement={isPositioned ? actualPlacement : placement}
    >
      {/* First child: `.popover-arrow:has(+ .popover-header)` relies on the order. */}
      {!hideArrow && (
        <span
          ref={setArrowElement}
          className={mapToCssModules(arrowClassName, cssModule) || undefined}
          style={{
            position: 'absolute',
            left: arrowData?.x,
            top: arrowData?.y,
          }}
        />
      )}
      {typeof children === 'function' ? children({ update }) : children}
    </Tag>
  );
}

function FloatingPresence({
  target,
  container,
  isOpen,
  onClosed,
  innerRef,
  ...props
}: ResolvedProps) {
  const nodeRef = useRef<HTMLElement | null>(null);
  const { mounted, closing } = usePresence(!!isOpen, nodeRef, {
    onExited: onClosed,
  });
  const setNode = useCallback(
    (el: HTMLElement | null) => {
      nodeRef.current = el;
      assignRef(innerRef, el);
    },
    [innerRef],
  );

  if (!mounted) return null;

  const reference = target instanceof Element ? target : getTarget(target);
  const floating = (
    <Floating
      {...props}
      reference={reference}
      show={!!isOpen && !closing}
      setNode={setNode}
    />
  );

  return container === 'inline'
    ? floating
    : createPortal(
        floating,
        resolveContainer(getTarget(container) as Element, reference),
      );
}

/**
 * Floating element (tooltip/popover body) positioned against `target` with Floating UI.
 * Transitions are CSS-driven (Bootstrap 6 `.show` + `@starting-style`).
 */
class FloatingContent<T extends ElementType = 'div'> extends Component<
  FloatingContentProps<T>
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
  };

  override render() {
    return <FloatingPresence {...(this.props as ResolvedProps)} />;
  }
}

export default FloatingContent;

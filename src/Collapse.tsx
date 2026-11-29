import {
  useLayoutEffect,
  useRef,
  type ElementType,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import { useNodeRef } from './Transition';
import {
  afterTransition,
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface CollapseOwnProps {
  /** Collapse horizontally (`collapse-horizontal`). */
  horizontal?: boolean;
  /**
   * Open and close without a transition (`.collapse-instant`); `onEntered`/`onExited` then
   * fire right away. The `transition-none` utility class has the same effect.
   */
  instant?: boolean;
  /**
   * Set if Collapse is open or closed (toggles `.show`).
   * @default false
   */
  isOpen?: boolean;
  children?: ReactNode;
  className?: string;
  cssModule?: CSSModule;
  innerRef?: Ref<HTMLElement>;
  /** Called once the open transition ends (not on mount). */
  onEntered?: (node: HTMLElement) => void;
  /** Called once the close transition ends. */
  onExited?: (node: HTMLElement) => void;
}

export type CollapseProps<T extends ElementType = 'div'> = CollapseOwnProps &
  PolymorphicExtras<CollapseOwnProps, T>;

/**
 * Bootstrap 6 collapse: the content stays mounted and CSS animates `.show`
 * (`interpolate-size`, `@starting-style`), so no `.collapsing` state or inline size.
 */
function Collapse<T extends ElementType = 'div'>({
  tag,
  horizontal = false,
  instant = false,
  isOpen = false,
  className,
  cssModule,
  children,
  innerRef,
  ref: refProp,
  onEntered,
  onExited,
  ...attributes
}: CollapseProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const [nodeRef, ref] = useNodeRef(
    innerRef ?? (refProp as Ref<HTMLElement> | undefined),
  );

  const callbacks = useRef({ onEntered, onExited });
  useLayoutEffect(() => {
    callbacks.current = { onEntered, onExited };
  });

  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const node = nodeRef.current;
    if (!node) return undefined;
    return afterTransition(node, () => {
      const cb = isOpen
        ? callbacks.current.onEntered
        : callbacks.current.onExited;
      cb?.(node);
    });
  }, [isOpen, nodeRef]);

  return (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(className, 'collapse', {
          'collapse-horizontal': horizontal,
          'collapse-instant': instant,
          show: isOpen,
        }),
        cssModule,
      )}
      ref={ref}
    >
      {children}
    </Tag>
  );
}

export default Collapse;

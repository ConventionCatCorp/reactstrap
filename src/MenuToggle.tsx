import {
  useCallback,
  useContext,
  type ElementType,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type MouseEvent,
  type MouseEventHandler,
  type Ref,
} from 'react';
import classNames from 'classnames';
import { MenuContext } from './MenuContext';
import { assignRef } from './menuUtils';
import {
  mapToCssModules,
  type CSSModule,
  type ButtonSize,
  type ButtonVariant,
  type ThemeColor,
  type PolymorphicExtras,
} from './utils';
import Button from './Button';

export interface MenuToggleOwnProps {
  /** Button color, when rendered as the default `Button`. @default 'secondary' */
  color?: ThemeColor | null;
  className?: string;
  cssModule?: CSSModule;
  disabled?: boolean;
  /** Forwarded to `Button`. */
  variant?: ButtonVariant;
  /** Forwarded to `Button`. */
  size?: ButtonSize;
  /** Overridden by the `Menu`'s `menuRole`. @default true */
  'aria-haspopup'?: boolean | 'menu' | 'listbox';
  /** Split button toggle (`.menu-toggle-split`); renders a visually hidden label without children. */
  split?: boolean;
  /** Render as `a.nav-link` (navbar / nav menus). */
  nav?: boolean;
  innerRef?: Ref<HTMLElement>;
  onClick?: MouseEventHandler<any>;
  onKeyDown?: KeyboardEventHandler<any>;
}

/** Default rendered component: `Button` (as a `button`), or `a` when `nav`. */
type DefaultTag = typeof Button<'button'>;

/** Extra props are typed by `tag` (default `Button`). */
export type MenuToggleProps<T extends ElementType = DefaultTag> =
  MenuToggleOwnProps & PolymorphicExtras<MenuToggleOwnProps, T>;

/** Opens/closes the `Menu`: gets `.show` and `aria-expanded` while open; the list floats against it. */
function MenuToggle<T extends ElementType = DefaultTag>({
  className,
  color = 'secondary',
  cssModule,
  variant,
  size,
  split,
  nav,
  tag,
  innerRef,
  ref,
  disabled,
  onClick,
  onKeyDown,
  children,
  'aria-haspopup': ariaHaspopup,
  ...props
}: MenuToggleProps<T>) {
  const context = useContext(MenuContext);
  const isDisabled = disabled || context.disabled;
  const userRef = (innerRef ?? ref) as Ref<HTMLElement> | undefined;
  const { onToggleRef } = context;

  const setRef = useCallback(
    (el: HTMLElement | null) => {
      assignRef(userRef, el);
      onToggleRef?.(el);
    },
    [userRef, onToggleRef],
  );

  const handleClick = (e: MouseEvent<HTMLElement>) => {
    if (isDisabled) {
      e.preventDefault();
      return;
    }
    if (nav && !tag) e.preventDefault();
    onClick?.(e);
    context.toggle(e);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(e);
    context.onKeyDown?.(e);
  };

  const classes = mapToCssModules(
    classNames(className, {
      'menu-toggle-split': split,
      'nav-link': nav,
      show: context.isOpen,
    }),
    cssModule,
  );

  const ariaLabel = (props as { 'aria-label'?: string })['aria-label'];
  const content =
    children !== undefined ? (
      children
    ) : (
      <span className="visually-hidden">{ariaLabel || 'Toggle Menu'}</span>
    );

  let Tag: ElementType;
  let extra: Record<string, unknown> = {};
  if (nav && !tag) {
    Tag = 'a';
    extra = { href: '#', role: 'button' };
  } else if (!tag) {
    Tag = Button;
    extra = { color, cssModule, variant, size };
  } else {
    Tag = tag;
  }

  return (
    <Tag
      {...extra}
      {...props}
      ref={setRef}
      disabled={Tag === 'a' ? undefined : isDisabled}
      aria-disabled={Tag === 'a' && isDisabled ? true : undefined}
      className={classes}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-expanded={!!context.isOpen}
      aria-haspopup={context.menuRole || (ariaHaspopup ?? true)}
    >
      {content}
    </Tag>
  );
}

export default MenuToggle;

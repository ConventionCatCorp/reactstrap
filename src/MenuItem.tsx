import {
  useContext,
  type ElementType,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import { MenuContext } from './MenuContext';
import { keepMenuOpen } from './menuUtils';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface MenuItemOwnProps {
  /** Highlight as the current item (`.active`). */
  active?: boolean;
  /** Mark as chosen (`.selected`; shows the `check`; `aria-selected` in a listbox). */
  selected?: boolean;
  className?: string;
  /** Not interactive (`.disabled`, skipped by keyboard navigation). */
  disabled?: boolean;
  /** Render as `hr.menu-divider`. */
  divider?: boolean;
  /** Render as `h6.menu-header`. */
  header?: boolean;
  /** Render as `span.menu-text` (non-interactive text). */
  text?: boolean;
  cssModule?: CSSModule;
  /** Renders an `a` when `tag` is not set. */
  href?: string;
  onClick?: MouseEventHandler<any>;
  /** Let a click close the menu (subject to the `Menu`'s `autoClose`). @default true */
  toggle?: boolean;
  /**
   * Leading icon, wrapped in `span.menu-item-icon`. (Or render your own element with
   * `className="menu-item-icon"` as a child.)
   */
  icon?: ReactNode;
  /**
   * Secondary line: wraps the children in `span.menu-item-content` with a
   * `small.menu-item-description`.
   */
  description?: ReactNode;
  /** Trailing check mark (`.menu-item-check`), visible while `selected`. */
  check?: boolean;
  innerRef?: Ref<HTMLElement>;
}

/** Extra props are typed by `tag` (default `button`; `h6`/`hr`/`a`/`span` per `header`/`divider`/`href`/`text`). */
export type MenuItemProps<T extends ElementType = 'button'> = MenuItemOwnProps &
  PolymorphicExtras<MenuItemOwnProps, T>;

const checkIcon = (
  <svg
    className="menu-item-check"
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0" />
  </svg>
);

/** `.menu-item` of a `MenuList`; or a divider, header or text line. */
function MenuItem<T extends ElementType = 'button'>({
  className,
  cssModule,
  divider,
  tag,
  header,
  active,
  selected,
  text,
  toggle = true,
  icon,
  description,
  check,
  innerRef,
  ref,
  onClick,
  children,
  ...props
}: MenuItemProps<T>) {
  const context = useContext(MenuContext);
  const { disabled, href } = props as { disabled?: boolean; href?: string };
  const inert = disabled || header || divider || text;
  const listbox = context.menuRole === 'listbox';

  const Tag: ElementType =
    tag ??
    (header ? 'h6' : divider ? 'hr' : text ? 'span' : href ? 'a' : 'button');

  const handleClick = (e: MouseEvent<HTMLElement>) => {
    if (inert) {
      e.preventDefault();
      keepMenuOpen(e);
      return;
    }
    onClick?.(e);
    if (!toggle) keepMenuOpen(e);
  };

  const classes = mapToCssModules(
    classNames(className, {
      'menu-item': !divider && !header && !text,
      'menu-divider': divider,
      'menu-header': header,
      'menu-text': text,
      active,
      selected,
      disabled,
    }),
    cssModule,
  );

  // A disabled listbox option is still an option (`aria-disabled`), just not focusable.
  const option = listbox && disabled && !header && !divider && !text;
  const itemProps =
    inert && !option
      ? { tabIndex: -1 }
      : {
          tabIndex: inert ? -1 : 0,
          role: listbox ? 'option' : 'menuitem',
          'aria-selected': listbox ? !!selected : undefined,
        };

  let content: ReactNode = children;
  if (!inert || disabled) {
    if (description !== undefined) {
      content = (
        <span className={mapToCssModules('menu-item-content', cssModule)}>
          <span>{children}</span>
          <small
            className={mapToCssModules('menu-item-description', cssModule)}
          >
            {description}
          </small>
        </span>
      );
    }
    if (icon !== undefined || check) {
      content = (
        <>
          {icon !== undefined && (
            <span
              className={mapToCssModules('menu-item-icon', cssModule)}
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          {content}
          {check && checkIcon}
        </>
      );
    }
  }

  return (
    <Tag
      type={Tag === 'button' ? 'button' : undefined}
      {...itemProps}
      {...props}
      disabled={Tag === 'button' ? disabled : undefined}
      aria-disabled={
        (Tag !== 'button' || option) && disabled ? true : undefined
      }
      ref={innerRef ?? ref}
      className={classes}
      onClick={handleClick}
    >
      {divider ? undefined : content}
    </Tag>
  );
}

export default MenuItem;

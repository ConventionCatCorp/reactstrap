import type { ElementType } from 'react';
import Menu, { type MenuProps } from './Menu';
import ButtonGroup, {
  type ButtonGroupOwnProps,
  type ButtonGroupProps,
} from './ButtonGroup';
import type { PolymorphicExtras } from './utils';

export interface ButtonMenuOwnProps extends MenuProps, ButtonGroupOwnProps {}

/** `Menu` props; the rest go to the `ButtonGroup` (typed by `tag`, default `div`). */
export type ButtonMenuProps<T extends ElementType = 'div'> =
  ButtonMenuOwnProps & PolymorphicExtras<ButtonMenuOwnProps, T>;

/** A `Menu` inside a `.btn-group` (split buttons: `Button` + `MenuToggle split` + `MenuList`). */
function ButtonMenu<T extends ElementType = 'div'>({
  children,
  isOpen,
  toggle,
  disabled,
  a11y,
  placement,
  autoClose,
  inNavbar,
  menuRole,
  backLabel,
  ...groupProps
}: ButtonMenuProps<T>) {
  return (
    <ButtonGroup {...(groupProps as ButtonGroupProps)}>
      <Menu
        isOpen={isOpen}
        toggle={toggle}
        disabled={disabled}
        a11y={a11y}
        placement={placement}
        autoClose={autoClose}
        inNavbar={inNavbar}
        menuRole={menuRole}
        backLabel={backLabel}
      >
        {children}
      </Menu>
    </ButtonGroup>
  );
}

export default ButtonMenu;

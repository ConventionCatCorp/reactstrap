import type { ElementType } from 'react';
import ButtonMenu, { type ButtonMenuProps } from './ButtonMenu';
import type { MenuProps } from './Menu';
import type { ButtonGroupOwnProps } from './ButtonGroup';
import type { PolymorphicExtras } from './utils';
import {
  useUncontrolledMenu,
  type UncontrolledMenuStateProps,
} from './useUncontrolledMenu';

export interface UncontrolledButtonMenuOwnProps
  extends
    Omit<MenuProps, 'isOpen' | 'toggle'>,
    ButtonGroupOwnProps,
    UncontrolledMenuStateProps {}

/** Extra props go to the `ButtonGroup` (typed by `tag`, default `div`). */
export type UncontrolledButtonMenuProps<T extends ElementType = 'div'> =
  UncontrolledButtonMenuOwnProps &
    PolymorphicExtras<UncontrolledButtonMenuOwnProps, T>;

/** `ButtonMenu` that keeps its own open state. */
function UncontrolledButtonMenu<T extends ElementType = 'div'>({
  defaultOpen,
  onToggle,
  ...props
}: UncontrolledButtonMenuProps<T>) {
  const state = useUncontrolledMenu({ defaultOpen, onToggle });
  return <ButtonMenu {...(props as ButtonMenuProps)} {...state} />;
}

export default UncontrolledButtonMenu;

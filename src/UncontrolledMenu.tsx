import Menu, { type MenuProps } from './Menu';
import {
  useUncontrolledMenu,
  type UncontrolledMenuStateProps,
} from './useUncontrolledMenu';

export interface UncontrolledMenuProps
  extends Omit<MenuProps, 'isOpen' | 'toggle'>, UncontrolledMenuStateProps {}

/** `Menu` that keeps its own open state. */
function UncontrolledMenu({
  defaultOpen,
  onToggle,
  ...props
}: UncontrolledMenuProps) {
  const state = useUncontrolledMenu({ defaultOpen, onToggle });
  return <Menu {...props} {...state} />;
}

export default UncontrolledMenu;

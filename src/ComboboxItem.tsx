import {
  useContext,
  useId,
  useLayoutEffect,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { ComboboxContext, nodeText } from './ComboboxContext';
import MenuItem from './MenuItem';
import type { CSSModule } from './utils';

export interface ComboboxItemOwnProps<V = string> {
  /** The value this option selects (compared with `Object.is`). */
  value: V;
  /** Label of the option; also shown in the toggle while selected. */
  children?: ReactNode;
  /**
   * Text the search query is matched against.
   * @default the text of `children` and `description`
   */
  textValue?: string;
  /** Leading icon (`.menu-item-icon`). */
  icon?: ReactNode;
  /** Secondary line (`.menu-item-description`). */
  description?: ReactNode;
  /** Not selectable (`.disabled`, `aria-disabled`); skipped by keyboard navigation. */
  disabled?: boolean;
  /** Trailing check mark (`.menu-item-check`), visible while selected. @default true */
  check?: boolean;
  className?: string;
  cssModule?: CSSModule;
  innerRef?: Ref<HTMLButtonElement>;
  ref?: Ref<HTMLButtonElement>;
}

export type ComboboxItemProps<V = string> = ComboboxItemOwnProps<V> &
  Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    keyof ComboboxItemOwnProps<V> | 'type'
  >;

/**
 * An option of a `Combobox` (`button.menu-item[role=option]`, `.selected` + `aria-selected` while
 * chosen). Hidden while it doesn't match the search query.
 */
function ComboboxItem<V = string>({
  value,
  children,
  textValue,
  icon,
  description,
  disabled,
  check = true,
  style,
  onClick,
  innerRef,
  ref,
  ...attributes
}: ComboboxItemProps<V>) {
  const id = useId();
  const { isSelected, select, matches, update, remove } =
    useContext(ComboboxContext);
  const text = textValue ?? `${nodeText(children)} ${nodeText(description)}`;

  useLayoutEffect(() => {
    update(id, { value, label: children, text });
  });
  useLayoutEffect(() => () => remove(id), [id, remove]);

  const selected = isSelected(value);
  const hidden = !matches(text);

  return (
    <MenuItem
      {...attributes}
      innerRef={innerRef ?? ref}
      toggle={false}
      selected={selected}
      disabled={disabled}
      icon={icon}
      description={description}
      check={check}
      style={hidden ? { ...style, display: 'none' } : style}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) select(value, e);
      }}
    >
      {children}
    </MenuItem>
  );
}

export default ComboboxItem;

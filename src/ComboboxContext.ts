import {
  createContext,
  isValidElement,
  type ReactNode,
  type SyntheticEvent,
} from 'react';

/** What a `ComboboxItem` reports to its `Combobox`. Internal. */
export interface ComboboxEntry {
  value: unknown;
  /** Rendered in the toggle while selected. */
  label: ReactNode;
  /** Matched against the search query. */
  text: string;
}

/** Internal: `Combobox` state for its `ComboboxItem`s. */
export interface ComboboxContextValue {
  isSelected: (value: unknown) => boolean;
  select: (value: unknown, event: SyntheticEvent) => void;
  /** Whether an item with this text passes the current search query. */
  matches: (text: string) => boolean;
  /** Adds or updates an item (called after every render of the item). */
  update: (id: string, entry: ComboboxEntry) => void;
  remove: (id: string) => void;
}

export const ComboboxContext = createContext<ComboboxContextValue>({
  isSelected: () => false,
  select: () => {},
  matches: () => true,
  update: () => {},
  remove: () => {},
});

/** Text content of a React node tree (strings and numbers, through element children). */
export function nodeText(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (
    typeof node === 'string' ||
    typeof node === 'number' ||
    typeof node === 'bigint'
  ) {
    return String(node);
  }
  if (Array.isArray(node)) return node.map(nodeText).join('');
  if (isValidElement(node)) {
    return nodeText((node.props as { children?: ReactNode }).children);
  }
  return '';
}

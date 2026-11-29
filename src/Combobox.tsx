import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type ClipboardEvent,
  type CompositionEvent,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
} from 'react';
import classNames from 'classnames';
import {
  offset as offsetMiddleware,
  type Middleware,
  type Strategy,
} from '@floating-ui/react-dom';
import Chip from './Chip';
import {
  ComboboxContext,
  type ComboboxContextValue,
  type ComboboxEntry,
} from './ComboboxContext';
import ComboboxItem from './ComboboxItem';
import type { FloatingMiddleware } from './FloatingContent';
import Menu from './Menu';
import { MenuContext, type MenuPlacement } from './MenuContext';
import MenuList, { type MenuListOwnProps } from './MenuList';
import MenuToggle from './MenuToggle';
import { useControllableState } from './hooks';
import { assignRef, menuItems } from './menuUtils';
import {
  mapToCssModules,
  type CSSModule,
  type Size,
  type Target,
} from './utils';

/** One selected option, as passed to `renderValue`. */
export interface ComboboxSelection<V = string> {
  value: V;
  /** The option's children. */
  label: ReactNode;
}

export interface ComboboxSearchOptions {
  /** Placeholder (and accessible name) of the search box. @default 'Search…' */
  placeholder?: string;
  /** Ignore diacritics when matching (`é` matches `e`). @default false */
  normalize?: boolean;
}

export interface ComboboxBaseProps<V = string> {
  /** `ComboboxItem`s, plus `MenuHeader`/`MenuDivider` groups. */
  children?: ReactNode;
  /**
   * Class of the toggle (`.form-control.combobox-toggle`), or of an editable combobox's wrapper
   * (`.combobox` / `.combobox-control`).
   */
  className?: string;
  cssModule?: CSSModule;
  /**
   * Search box at the top of the toggle's menu (`.combobox-search`) filtering the options by their
   * text; opening the menu clears and focuses it. An editable combobox always filters by its input
   * text: only `normalize` applies.
   */
  search?: boolean | ComboboxSearchOptions;
  /**
   * Submit the selection in hidden inputs with this name, inserted before the toggle or wrapper:
   * one per value when `multiple` (none while empty), otherwise one (empty while nothing is
   * selected). Values of disabled options aren't submitted.
   */
  name?: string;
  disabled?: boolean;
  /** `.form-control-sm` / `.form-control-lg` on the toggle or single editable input. */
  bsSize?: Size;
  /** `.is-valid` on the toggle or input. */
  valid?: boolean;
  /** `.is-invalid` on the toggle or input. */
  invalid?: boolean;
  /** Controlled open state. */
  isOpen?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the requested open state whenever the menu opens or closes. */
  onToggle?: (
    event: SyntheticEvent | Event | undefined,
    isOpen: boolean,
  ) => void;
  /** Where the menu floats relative to the toggle or wrapper. @default 'bottom-start' */
  placement?: MenuPlacement;
  /** Distance between toggle and menu, in px. @default 2 */
  offset?: number;
  /** Extra Floating UI middleware; a same-named one replaces the default (`offset`, `flip`, `shift`). */
  middleware?: FloatingMiddleware[];
  strategy?: Strategy;
  /** Portal the menu into this element (it then gets the 300px max-height inline). */
  container?: Target;
  /** Extra props for the `MenuList` (`.menu`). */
  menuProps?: Omit<
    MenuListOwnProps,
    'children' | 'container' | 'persist' | 'middleware' | 'strategy'
  > &
    HTMLAttributes<HTMLElement>;
  /** Called before a value is selected; return `false` to cancel. */
  onAdd?: (value: V) => boolean | void;
  /** Called before a selected value is removed; return `false` to keep it. */
  onRemove?: (value: V) => boolean | void;
}

export interface ComboboxSingleProps<V = string> extends ComboboxBaseProps<V> {
  /**
   * Select several options; the menu stays open while choosing. An editable combobox renders them
   * as chips. @default false
   */
  multiple?: false;
  /** Controlled value (`null`: nothing selected). */
  value?: V | null;
  /** Initial value when uncontrolled (also restored by a form reset). @default null */
  defaultValue?: V | null;
  /** Called with the new value when an option is chosen. */
  onChange?: (value: V | null) => void;
}

export interface ComboboxMultipleProps<
  V = string,
> extends ComboboxBaseProps<V> {
  /**
   * Select several options; the menu stays open while choosing. An editable combobox renders them
   * as chips.
   */
  multiple: true;
  /** Controlled values, in selection order. */
  value?: V[];
  /** Initial values when uncontrolled (also restored by a form reset). @default [] */
  defaultValue?: V[];
  /** Called with the new values when options are added or removed. */
  onChange?: (value: V[]) => void;
  /** Maximum number of selected values; further additions are ignored. */
  maxItems?: number;
}

/** A `button.form-control.combobox-toggle` showing the selection. */
export interface ComboboxToggleProps<V = string> {
  editable?: false;
  /** Shown (`.combobox-placeholder`) while nothing is selected. */
  placeholder?: ReactNode;
  /** Shown (`.combobox-no-results`) when the search hides every option. @default 'No results' */
  noResults?: ReactNode;
  /**
   * Content of the toggle while something is selected.
   * @default the option's label; "N selected" for more than one
   */
  renderValue?: (selected: ComboboxSelection<V>[]) => ReactNode;
  /** Ref to the toggle button. */
  innerRef?: Ref<HTMLButtonElement>;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A text input (`.combobox-input`) filtering the options as you type, in a `.combobox` wrapper; or,
 * with `multiple`, a ghost input after the selected values' chips in a `.combobox-control`.
 */
export interface ComboboxEditableProps<V = string> {
  editable: true;
  /** Placeholder of the input. */
  placeholder?: string;
  /**
   * Accept free-entry values: Enter (or `separator`, a paste, `createOnBlur`) commits the input
   * text. An existing option with that value is selected instead; created values become options.
   * Only for string values. @default false
   */
  allowCustom?: string extends V ? boolean : false;
  /** With `allowCustom`, typing or pasting this splits the text into values. @default null */
  separator?: string | null;
  /** With `allowCustom`, commit the input text when focus leaves the field. @default false */
  createOnBlur?: boolean;
  /** Class of the input. */
  inputClassName?: string;
  /** Style of the wrapper. */
  style?: CSSProperties;
  /**
   * Called when the chips highlighted for removal change (click, arrows, Ctrl/Cmd+A). Highlighting
   * doesn't change the value.
   */
  onChipSelectionChange?: (values: V[]) => void;
  /** Ref to the input. */
  innerRef?: Ref<HTMLInputElement>;
  ref?: Ref<HTMLInputElement>;
}

type ComboboxOwnKeys =
  | keyof ComboboxSingleProps
  | keyof ComboboxMultipleProps
  | 'type'
  | 'aria-haspopup';

/** Attributes for the toggle `button`. */
type ToggleAttributes = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  ComboboxOwnKeys | keyof ComboboxToggleProps
>;

/** Attributes for the editable `input`. */
type EditableAttributes = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | ComboboxOwnKeys
  | keyof ComboboxEditableProps
  | 'role'
  | 'autoComplete'
  | 'aria-autocomplete'
  | 'aria-expanded'
  | 'aria-controls'
  | 'aria-activedescendant'
>;

export type ComboboxProps<V = string> = (
  ComboboxSingleProps<V> | ComboboxMultipleProps<V>
) &
  (
    | (ComboboxToggleProps<V> & ToggleAttributes)
    | (ComboboxEditableProps<V> & EditableAttributes)
  );

/** All props of every variant, for the implementation. */
type FlatProps<V> = ComboboxBaseProps<V> &
  Omit<
    ComboboxToggleProps<V>,
    'editable' | 'placeholder' | 'innerRef' | 'ref'
  > &
  Omit<
    ComboboxEditableProps<V>,
    'editable' | 'placeholder' | 'allowCustom' | 'innerRef' | 'ref'
  > & {
    multiple?: boolean;
    value?: V | V[] | null;
    defaultValue?: V | V[] | null;
    onChange?: (value: V | V[] | null) => void;
    maxItems?: number;
    editable?: boolean;
    placeholder?: ReactNode;
    allowCustom?: boolean;
    innerRef?: Ref<HTMLElement>;
    ref?: Ref<HTMLElement>;
    form?: string;
  } & Omit<
    HTMLAttributes<HTMLElement>,
    | 'children'
    | 'className'
    | 'defaultValue'
    | 'onChange'
    | 'placeholder'
    | 'style'
    | 'aria-haspopup'
  >;

type ChipFocus<V> = { chip: V } | 'input';

const caret = (
  <svg
    className="combobox-caret"
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="m2 5 6 6 6-6" />
  </svg>
);

// `.combobox-toggle + .menu` / `.combobox + .menu` no longer match a portaled menu.
const portaledMenuStyle = {
  '--bs-menu-max-height': '300px',
  '--bs-menu-overflow-y': 'auto',
} as CSSProperties;

/** An editable combobox's menu is at least as wide as its field (Bootstrap's `comboboxSize`). */
const matchReferenceWidth: Middleware = {
  name: 'comboboxSize',
  fn: ({ elements, rects }) => {
    elements.floating.style.minWidth = `${rects.reference.width}px`;
    return {};
  },
};

function normalizeText(text: string, normalize: boolean | undefined) {
  const lower = text.toLowerCase().trim();
  return normalize ? lower.normalize('NFD').replace(/[̀-ͯ]/g, '') : lower;
}

function textMatches(
  query: string | null,
  text: string,
  normalize: boolean | undefined,
) {
  const q = normalizeText(query ?? '', normalize);
  return !q || normalizeText(text, normalize).includes(q);
}

const includes = (list: readonly unknown[], value: unknown) =>
  list.some((v) => Object.is(v, value));

const indexIn = (list: readonly unknown[], value: unknown) =>
  list.findIndex((v) => Object.is(v, value));

const sameValues = (a: readonly unknown[], b: readonly unknown[]) =>
  a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

function toArray<V>(value: V | V[] | null | undefined, multiple: boolean) {
  if (multiple) return (value as V[] | null | undefined) ?? [];
  return value == null ? [] : [value as V];
}

// The click handler owns modifier selection and focus on the chip body.
function handleChipMouseDown(e: MouseEvent<HTMLElement>) {
  if (!(e.target as Element).closest('.chip-dismiss')) e.preventDefault();
}

/** The editable field's wrapper, which the `Menu` treats as its toggle (outside clicks, positioning). */
function MenuReference({
  innerRef,
  ...props
}: HTMLAttributes<HTMLDivElement> & { innerRef: Ref<HTMLDivElement> }) {
  const { onToggleRef } = useContext(MenuContext);
  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      assignRef(innerRef, el);
      onToggleRef?.(el);
    },
    [innerRef, onToggleRef],
  );
  return <div {...props} ref={setRef} />;
}

/**
 * Select-like control built on `Menu` (Bootstrap 6 `combobox.js`) with a `listbox` menu of
 * `ComboboxItem`s, single or `multiple` selection. By default a `button.form-control
 * .combobox-toggle` shows the selection, with an optional search box in the menu. `editable`
 * renders a text input that filters the options instead (focus stays in it; ↑/↓ highlight, Enter
 * selects); with `multiple`, selected values become removable chips, navigable with ←/→,
 * Home/End, Shift for ranges, Ctrl/Cmd+A and Backspace/Delete. `allowCustom` accepts free-entry
 * values.
 */
function Combobox<V = string>(props: ComboboxProps<V>) {
  const {
    children,
    className,
    cssModule,
    placeholder,
    search,
    noResults = 'No results',
    name,
    disabled = false,
    bsSize,
    valid,
    invalid,
    renderValue,
    isOpen,
    defaultOpen = false,
    onToggle,
    placement = 'bottom-start',
    offset,
    middleware = [],
    strategy,
    container,
    menuProps,
    onAdd,
    onRemove,
    multiple = false,
    value,
    defaultValue,
    onChange,
    maxItems,
    editable = false,
    allowCustom = false,
    separator = null,
    createOnBlur = false,
    inputClassName,
    onChipSelectionChange,
    innerRef,
    ref,
    id,
    style,
    onKeyDown,
    onFocus,
    onBlur,
    onPaste,
    onMouseDown,
    onCompositionStart,
    onCompositionEnd,
    ...attributes
  } = props as FlatProps<V>;

  const [current, setCurrent] = useControllableState<V | V[] | null>(
    value,
    defaultValue ?? (multiple ? [] : null),
    onChange,
  );
  // Restored by a form reset.
  const [initial] = useState(current);
  const selectedValues = useMemo(
    () => toArray(current, multiple),
    [current, multiple],
  );

  const [open, setOpenState] = useControllableState(isOpen, defaultOpen);
  const [, forceRender] = useReducer((n: number) => n + 1, 0);

  const autoId = useId();
  const menuId = `${autoId}-menu`;
  const controlRef = useRef<HTMLElement | null>(null);
  const userRef = innerRef ?? ref;
  const setControlRef = useCallback(
    (el: HTMLElement | null) => {
      controlRef.current = el;
      assignRef(userRef, el);
    },
    [userRef],
  );
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const hiddenRef = useRef<HTMLInputElement | null>(null);
  const chipRefs = useRef(new Map<unknown, HTMLElement>());

  // Options report their label and text after each render; state changes only when an option
  // appears, disappears, or changes what it reports.
  const [registry, setRegistry] = useState<ReadonlyMap<string, ComboboxEntry>>(
    () => new Map(),
  );
  const update = useCallback((key: string, entry: ComboboxEntry) => {
    setRegistry((prev) => {
      const previous = prev.get(key);
      if (
        previous &&
        Object.is(previous.value, entry.value) &&
        Object.is(previous.label, entry.label) &&
        previous.labelText === entry.labelText &&
        previous.text === entry.text &&
        previous.disabled === entry.disabled &&
        previous.custom === entry.custom
      ) {
        return prev;
      }
      return new Map(prev).set(key, entry);
    });
  }, []);
  const remove = useCallback((key: string) => {
    setRegistry((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Map(prev);
      next.delete(key);
      return next;
    });
  }, []);
  const entries = [...registry.values()];
  const entryOf = (v: unknown) => entries.find((e) => Object.is(e.value, v));

  const searchOptions =
    search === true ? {} : search === false ? undefined : search;
  const normalize = searchOptions?.normalize;
  // Toggle: the search box text. Editable: the input text while it isn't a committed label.
  const [query, setQuery] = useState<string | null>(null);
  const matches = useCallback(
    (text: string) => textMatches(query, text, normalize),
    [query, normalize],
  );
  const hasVisibleOptions = (q: string | null) =>
    entries.some((e) => !e.disabled && textMatches(q, e.text, normalize));

  // Option highlighted from the editable input (`aria-activedescendant`).
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeEntry = activeId === null ? undefined : registry.get(activeId);
  const active =
    open && activeEntry && !activeEntry.disabled && matches(activeEntry.text)
      ? activeId
      : null;

  // Free-entry values created so far; they stay options after removal, like Bootstrap's.
  const [created, setCreated] = useState<V[]>([]);
  const optionValues = entries.filter((e) => !e.custom).map((e) => e.value);
  const customValues: V[] = [];
  if (editable && allowCustom) {
    for (const v of [...created, ...selectedValues]) {
      if (!includes(optionValues, v) && !includes(customValues, v)) {
        customValues.push(v);
      }
    }
  }

  // Chips highlighted for removal; the ref is current within one event.
  const [highlight, setHighlightState] = useState<V[]>([]);
  const highlightRef = useRef<V[]>([]);
  const anchor = useRef<{ value: V } | null>(null);
  const focusingChip = useRef(false);
  const composing = useRef(false);
  const pendingFocus = useRef<ChipFocus<V> | null>(null);
  const notifyForm = useRef(false);
  const [status, setStatus] = useState('');

  const chipEnabled = (v: V) => !disabled && !entryOf(v)?.disabled;
  const chipValues =
    editable && multiple ? selectedValues.filter(chipEnabled) : [];
  const highlighted = highlight.filter((v) => includes(chipValues, v));

  const latest = useRef({
    open,
    onToggle,
    selectItem: (_item: V, _event: SyntheticEvent) => {},
    reset: () => {},
  });

  const setOpen = useCallback(
    (next: boolean, event?: SyntheticEvent | Event) => {
      if (latest.current.open === next) return;
      latest.current.open = next;
      setOpenState(next);
      latest.current.onToggle?.(event, next);
    },
    [setOpenState],
  );

  // Opening the toggle's menu starts with an empty query and focuses the search box (unless the
  // keyboard already moved focus to an option). Closing the editable menu drops the highlight.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open && !editable) setQuery(null);
    if (!open) setActiveId(null);
  }
  useLayoutEffect(() => {
    if (!open || editable) return;
    const focused = document.activeElement;
    if (!menuRef.current?.contains(focused) || focused === menuRef.current) {
      searchRef.current?.focus();
    }
  }, [open, editable]);

  useLayoutEffect(() => {
    if (active)
      document.getElementById(active)?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  /** Commits a new selection (Bootstrap `_selectionChanged`). */
  const commit = (
    next: V[],
    event?: SyntheticEvent,
    { nextQuery = null as string | null, refocus = true } = {},
  ) => {
    setCurrent(multiple ? next : (next[0] ?? null));
    notifyForm.current = true;
    forceRender();
    if (editable) {
      setQuery(nextQuery);
      setActiveId(null);
      setStatus(`${next.length} selected`);
    }
    if (!multiple && nextQuery === null) {
      setOpen(false, event);
      if (refocus) controlRef.current?.focus();
    }
  };

  /** `base` with `item` toggled (multiple) or chosen (single), or `null` when refused. */
  const toggleIn = (base: V[], item: V): V[] | null => {
    const has = includes(base, item);
    if (!multiple && has) return null;
    if (multiple && !has && maxItems != null && base.length >= maxItems) {
      return null;
    }
    if ((has ? onRemove : onAdd)?.(item) === false) return null;
    if (!multiple) return [item];
    return has ? base.filter((v) => !Object.is(v, item)) : [...base, item];
  };

  const selectItem = (item: V, event: SyntheticEvent) => {
    if (disabled || entryOf(item)?.disabled) return;
    if (!multiple && includes(selectedValues, item)) {
      // Re-picking the current option only closes the menu.
      if (editable) setQuery(null);
      setOpen(false, event);
      controlRef.current?.focus();
      return;
    }
    const next = toggleIn(selectedValues, item);
    if (next) commit(next, event);
  };

  /** Bootstrap `add()` for each text: selects the option with that value, or creates one. */
  const addInto = (base: V[], texts: string[]) => {
    let next = base;
    const made: V[] = [];
    for (const text of texts) {
      const item = text as V;
      const entry = entryOf(item);
      if (!entry && !(allowCustom && text.trim())) continue;
      if (entry?.disabled || includes(next, item)) continue;
      const result = toggleIn(next, item);
      if (!result) continue;
      next = result;
      if (!entry && !includes(created, item) && !includes(made, item)) {
        made.push(item);
      }
    }
    return { next, made };
  };

  const addValues = (
    texts: string[],
    event: SyntheticEvent,
    options?: { refocus?: boolean },
  ) => {
    if (disabled) return;
    const { next, made } = addInto(selectedValues, texts);
    if (next === selectedValues) return;
    if (made.length) setCreated((prev) => [...prev, ...made]);
    commit(next, event, options);
  };

  /** Removes values (each may be refused by `onRemove`); returns the new selection, if changed. */
  const removeValues = (items: V[], event: SyntheticEvent) => {
    if (disabled) return null;
    const drop = items.filter(
      (v) => !entryOf(v)?.disabled && onRemove?.(v) !== false,
    );
    if (!drop.length) return null;
    const next = selectedValues.filter((v) => !includes(drop, v));
    commit(next, event);
    return next;
  };

  const setHighlight = (next: V[]) => {
    const previous = highlightRef.current.filter((v) =>
      includes(chipValues, v),
    );
    const ordered = chipValues.filter((v) => includes(next, v));
    if (sameValues(previous, ordered)) return;
    highlightRef.current = ordered;
    setHighlightState(ordered);
    setStatus(
      ordered.length
        ? `${ordered.length} chip${ordered.length === 1 ? '' : 's'} selected for removal`
        : 'Chip selection cleared',
    );
    onChipSelectionChange?.(ordered);
  };

  /** Bootstrap `selectChip()`: highlight one chip, toggle it, or extend a range from the anchor. */
  const selectChip = (
    chip: V,
    { addToSelection = false, rangeSelect = false } = {},
  ) => {
    if (!includes(chipValues, chip)) return;
    const currentHighlight = highlightRef.current.filter((v) =>
      includes(chipValues, v),
    );
    const anchorIndex = anchor.current
      ? indexIn(chipValues, anchor.current.value)
      : -1;
    if (rangeSelect && anchorIndex !== -1) {
      const target = indexIn(chipValues, chip);
      const range = chipValues.slice(
        Math.min(anchorIndex, target),
        Math.max(anchorIndex, target) + 1,
      );
      setHighlight(addToSelection ? [...currentHighlight, ...range] : range);
    } else if (addToSelection) {
      if (includes(currentHighlight, chip)) {
        setHighlight(currentHighlight.filter((v) => !Object.is(v, chip)));
      } else {
        anchor.current = { value: chip };
        setHighlight([...currentHighlight, chip]);
      }
    } else {
      anchor.current = { value: chip };
      setHighlight([chip]);
    }
  };

  const clearChipSelection = () => {
    anchor.current = null;
    setHighlight([]);
  };

  const selectAllChips = () => {
    if (!chipValues.length) return;
    anchor.current ??= { value: chipValues[0]! };
    setHighlight(chipValues);
  };

  const focusChipElement = (chip: V) => {
    focusingChip.current = true;
    try {
      chipRefs.current.get(chip)?.focus();
    } finally {
      focusingChip.current = false;
    }
  };

  const focusChip = (
    chip: V,
    event: SyntheticEvent,
    options?: { addToSelection?: boolean; rangeSelect?: boolean },
  ) => {
    selectChip(chip, options);
    setOpen(false, event);
    focusChipElement(chip);
  };

  // Focus target once chips re-rendered after a removal.
  useLayoutEffect(() => {
    const target = pendingFocus.current;
    if (target === null) return;
    pendingFocus.current = null;
    if (target === 'input') controlRef.current?.focus();
    else focusChipElement(target.chip);
  });

  /** Bootstrap `removeSelected()`, then focus the nearest remaining chip or the input. */
  const deleteChipSelection = (chip: V, event: SyntheticEvent) => {
    if (!includes(highlightRef.current, chip)) selectChip(chip);
    const items = highlightRef.current.filter((v) => includes(chipValues, v));
    const index = Math.max(0, indexIn(chipValues, chip));
    const next = removeValues(items, event);
    if (!next) return;
    const remaining = chipValues.filter((v) => includes(next, v));
    if (remaining.length) {
      const target = remaining[Math.min(index, remaining.length - 1)]!;
      anchor.current = { value: target };
      highlightRef.current = [];
      setHighlight([target]);
      setOpen(false, event);
      pendingFocus.current = { chip: target };
    } else {
      pendingFocus.current = 'input';
    }
  };

  const handleEditorInput = (
    text: string,
    event: SyntheticEvent,
    openMenu: boolean,
  ) => {
    let nextQuery = text;
    let next = selectedValues;
    let made: V[] = [];
    if (allowCustom && separator && nextQuery.includes(separator)) {
      const parts = nextQuery.split(separator);
      nextQuery = parts.pop()!;
      ({ next, made } = addInto(
        next,
        parts.map((p) => p.trim()),
      ));
    }
    if (made.length) setCreated((prev) => [...prev, ...made]);

    // A changed visible label must not submit an old single selection.
    if (!multiple && next.length) {
      const kept = entryOf(next[0])?.disabled || onRemove?.(next[0]!) === false;
      if (kept) {
        if (next === selectedValues) setQuery(null);
        else commit(next, event);
        return;
      }
      next = [];
    }

    if (next !== selectedValues) commit(next, event, { nextQuery });
    setQuery(nextQuery);
    setActiveId(null);
    if (openMenu && hasVisibleOptions(nextQuery)) setOpen(true, event);
    else setOpen(false, event);
  };

  const handleEditorChange = (e: ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    if (composing.current || (e.nativeEvent as InputEvent).isComposing) {
      setQuery(text);
      return;
    }
    if (!disabled) handleEditorInput(text, e, true);
  };

  const handleEditorKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (
      e.defaultPrevented ||
      composing.current ||
      e.nativeEvent.isComposing ||
      e.keyCode === 229 ||
      disabled
    ) {
      return;
    }
    const input = e.currentTarget;
    const { key } = e;

    if (key === 'ArrowDown' || key === 'ArrowUp') {
      e.preventDefault();
      const items = menuItems(menuRef.current);
      if (!items.length) return;
      const down = key === 'ArrowDown';
      const index = items.findIndex((item) => item.id === active);
      const target =
        index === -1
          ? down
            ? items[0]
            : items.at(-1)
          : items[(index + (down ? 1 : -1) + items.length) % items.length];
      setOpen(true, e);
      setActiveId(target?.id || null);
      return;
    }

    if (key === 'Enter') {
      const entry = active === null ? undefined : registry.get(active);
      if (entry) {
        e.preventDefault();
        selectItem(entry.value as V, e);
      } else if (allowCustom && input.value.trim()) {
        e.preventDefault();
        addValues([input.value.trim()], e);
      }
      return;
    }

    if (key === 'Escape' || key === 'Tab') {
      if (key === 'Escape' && open) {
        e.preventDefault();
        e.stopPropagation();
      }
      setOpen(false, e);
      setActiveId(null);
      return;
    }

    if (!multiple) return;
    if ((e.metaKey || e.ctrlKey) && key.toLowerCase() === 'a' && !input.value) {
      const last = chipValues.at(-1);
      if (last !== undefined) {
        e.preventDefault();
        selectAllChips();
        setOpen(false, e);
        focusChipElement(last);
      }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const rtl = getComputedStyle(input).direction === 'rtl';
    const backwardDelete =
      (key === 'Backspace' || key === 'Delete') && !input.value;
    const atStart =
      key === (rtl ? 'ArrowRight' : 'ArrowLeft') &&
      input.selectionStart === 0 &&
      input.selectionEnd === 0;
    const last = chipValues.at(-1);
    if ((backwardDelete || atStart) && last !== undefined) {
      e.preventDefault();
      focusChip(last, e, { addToSelection: e.shiftKey });
    }
  };

  const handleEditorFocus = (e: FocusEvent<HTMLInputElement>) => {
    onFocus?.(e);
    clearChipSelection();
  };

  const handleEditorBlur = (e: FocusEvent<HTMLInputElement>) => {
    onBlur?.(e);
    const related = e.relatedTarget as Element | null;
    if (
      !composing.current &&
      allowCustom &&
      createOnBlur &&
      !related?.closest('.chip, .menu')
    ) {
      addValues([e.currentTarget.value.trim()], e, { refocus: false });
    }
  };

  const handleEditorPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(e);
    if (e.defaultPrevented || !allowCustom || !separator || disabled) return;
    const text = e.clipboardData.getData('text');
    if (!text.includes(separator)) return;
    e.preventDefault();
    addValues(
      text.split(separator).map((t) => t.trim()),
      e,
    );
  };

  const handleCompositionStart = (e: CompositionEvent<HTMLInputElement>) => {
    onCompositionStart?.(e);
    composing.current = true;
  };

  const handleCompositionEnd = (e: CompositionEvent<HTMLInputElement>) => {
    onCompositionEnd?.(e);
    composing.current = false;
    if (!disabled) {
      handleEditorInput(
        e.currentTarget.value,
        e,
        document.activeElement === e.currentTarget,
      );
    }
  };

  // A click on the field (not on a chip) focuses the input and opens the menu.
  const handleFieldClick = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled || (e.target as Element).closest('.chip')) return;
    controlRef.current?.focus();
    if (hasVisibleOptions(query)) setOpen(true, e);
  };

  const handleChipClick = (e: MouseEvent<HTMLElement>, chip: V) => {
    if ((e.target as Element).closest('.chip-dismiss') || disabled) return;
    e.preventDefault();
    e.stopPropagation();
    focusChip(chip, e, {
      addToSelection: e.metaKey || e.ctrlKey,
      rangeSelect: e.shiftKey,
    });
  };

  // Focusing a chip or its remove button highlights the chip.
  const handleChipFocus = (e: FocusEvent<HTMLElement>, chip: V) => {
    if (focusingChip.current || disabled) return;
    if (!includes(highlightRef.current, chip)) selectChip(chip);
    setOpen(false, e);
  };

  const handleChipKeyDown = (e: KeyboardEvent<HTMLElement>, chip: V) => {
    if (
      composing.current ||
      e.nativeEvent.isComposing ||
      e.keyCode === 229 ||
      disabled
    ) {
      return;
    }
    const index = indexIn(chipValues, chip);
    if (index === -1) return;
    const { key } = e;
    if ((e.metaKey || e.ctrlKey) && key.toLowerCase() === 'a') {
      e.preventDefault();
      selectAllChips();
      return;
    }
    if (key === 'Backspace' || key === 'Delete') {
      e.preventDefault();
      deleteChipSelection(chip, e);
      return;
    }
    const input = controlRef.current;
    const rtl = !!input && getComputedStyle(input).direction === 'rtl';
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      e.preventDefault();
      const next = index + ((key === 'ArrowRight') === rtl ? -1 : 1);
      if (next >= chipValues.length) {
        clearChipSelection();
        input?.focus();
      } else {
        focusChip(chipValues[Math.max(0, next)]!, e, {
          rangeSelect: e.shiftKey,
        });
      }
    } else if (key === 'Home' || (key === 'End' && e.shiftKey)) {
      e.preventDefault();
      focusChip(key === 'Home' ? chipValues[0]! : chipValues.at(-1)!, e, {
        rangeSelect: e.shiftKey,
      });
    } else if (key === 'End' || key === 'Escape') {
      e.preventDefault();
      clearChipSelection();
      input?.focus();
    }
  };

  const handleChipDismiss = (e: MouseEvent<HTMLButtonElement>, chip: V) => {
    e.preventDefault();
    e.stopPropagation();
    removeValues([chip], e);
    controlRef.current?.focus();
  };

  const reset = () => {
    if (!sameValues(toArray(initial, multiple), selectedValues)) {
      setCurrent(initial);
    }
    setQuery(null);
    setActiveId(null);
    anchor.current = null;
    highlightRef.current = [];
    setHighlightState([]);
  };

  useLayoutEffect(() => {
    latest.current = { open, onToggle, selectItem, reset };
  });

  // Selection changes dispatch bubbling `input` and `change` events from the first hidden field.
  useLayoutEffect(() => {
    if (!notifyForm.current) return;
    notifyForm.current = false;
    const field = hiddenRef.current;
    if (!field) return;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  });

  // A form reset restores the initial selection (unless the reset event is cancelled).
  const formAttribute = attributes.form;
  useEffect(() => {
    const control = controlRef.current as HTMLInputElement | null;
    const form = hiddenRef.current?.form ?? control?.form ?? null;
    if (!form) return undefined;
    const timers = new Set<number>();
    const handleReset = (event: Event) => {
      // Runs after the native reset and any listener that might cancel it.
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        if (!event.defaultPrevented) latest.current.reset();
      });
      timers.add(timer);
    };
    form.addEventListener('reset', handleReset);
    return () => {
      form.removeEventListener('reset', handleReset);
      for (const timer of timers) clearTimeout(timer);
    };
  }, [formAttribute, name]);

  const select = useCallback(
    (item: unknown, event: SyntheticEvent) =>
      latest.current.selectItem(item as V, event),
    [],
  );
  const isSelected = useCallback(
    (item: unknown) => includes(selectedValues, item),
    [selectedValues],
  );
  const context = useMemo<ComboboxContextValue>(
    () => ({
      isSelected,
      select,
      matches,
      update,
      remove,
      editable,
      activeId: active,
      custom: false,
    }),
    [isSelected, select, matches, update, remove, editable, active],
  );
  const customContext = useMemo(
    () => ({ ...context, custom: true }),
    [context],
  );

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    menuProps?.onKeyDown?.(e);
    if (e.key === 'Tab') {
      setOpen(false, e);
      controlRef.current?.focus();
    }
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowDown' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    menuItems(menuRef.current)[0]?.focus();
  };

  const handleToggleMouseDown = (e: MouseEvent<HTMLElement>) => {
    onMouseDown?.(e);
    // The search box receives focus when the menu opens on click.
    if (searchOptions && e.button === 0 && !open && !disabled) {
      e.preventDefault();
    }
  };

  const listMiddleware =
    offset === undefined
      ? middleware
      : [offsetMiddleware(offset), ...middleware];

  // Hidden fields: disabled options' values aren't submitted.
  const submitted = selectedValues
    .filter((v) => !entryOf(v)?.disabled)
    .map((v) => String(v));
  const fields = multiple ? submitted : [submitted[0] ?? ''];
  const fieldsDisabled =
    disabled || (selectedValues.length > 0 && submitted.length === 0);
  const hiddenFields = name ? (
    <>
      <input
        ref={hiddenRef}
        type="hidden"
        name={name}
        value={fields[0] ?? ''}
        form={formAttribute}
        disabled={fieldsDisabled || fields.length === 0}
      />
      {fields.slice(1).map((field, index) => (
        <input
          // oxlint-disable-next-line react/no-array-index-key
          key={index}
          type="hidden"
          name={name}
          value={field}
          form={formAttribute}
          disabled={fieldsDisabled}
        />
      ))}
    </>
  ) : null;

  const list = (
    <MenuList
      {...menuProps}
      id={menuId}
      persist
      innerRef={menuRef}
      container={container}
      strategy={strategy}
      middleware={
        editable ? [...listMiddleware, matchReferenceWidth] : listMiddleware
      }
      aria-multiselectable={multiple || undefined}
      style={
        container
          ? { ...portaledMenuStyle, ...menuProps?.style }
          : menuProps?.style
      }
      onKeyDown={handleMenuKeyDown}
    >
      {!editable && searchOptions && (
        <div className={mapToCssModules('combobox-search', cssModule)}>
          <input
            ref={searchRef}
            type="text"
            className={mapToCssModules(
              'form-control combobox-search-input',
              cssModule,
            )}
            value={query ?? ''}
            placeholder={searchOptions.placeholder ?? 'Search…'}
            aria-label={searchOptions.placeholder ?? 'Search'}
            aria-controls={menuId}
            autoComplete="off"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
        </div>
      )}
      {!editable && searchOptions && !entries.some((e) => matches(e.text)) && (
        <div className={mapToCssModules('combobox-no-results', cssModule)}>
          {noResults}
        </div>
      )}
      {children}
      {customValues.length > 0 && (
        <ComboboxContext.Provider value={customContext}>
          {customValues.map((v) => (
            <ComboboxItem<V> key={String(v)} value={v}>
              {String(v)}
            </ComboboxItem>
          ))}
        </ComboboxContext.Provider>
      )}
    </MenuList>
  );

  if (editable) {
    const selectedLabel =
      selectedValues.length > 0
        ? (entryOf(selectedValues[0])?.labelText ?? String(selectedValues[0]))
        : '';
    return (
      <ComboboxContext.Provider value={context}>
        <Menu
          isOpen={open}
          toggle={(e) => setOpen(!latest.current.open, e)}
          disabled={disabled}
          placement={placement}
          autoClose={multiple ? 'outside' : true}
          menuRole="listbox"
        >
          {hiddenFields}
          <MenuReference
            innerRef={fieldRef}
            className={mapToCssModules(
              classNames(
                className,
                multiple ? 'combobox-control' : 'combobox',
                multiple && disabled && 'disabled',
              ),
              cssModule,
            )}
            style={style}
            onClick={handleFieldClick}
          >
            {multiple &&
              selectedValues.map((v) => {
                const entry = entryOf(v);
                const labelText = entry?.labelText ?? String(v);
                const enabled = chipEnabled(v);
                const isHighlighted = enabled && includes(highlighted, v);
                return (
                  <Chip
                    key={String(v)}
                    innerRef={(el: HTMLElement | null) => {
                      if (el) chipRefs.current.set(v, el);
                      else chipRefs.current.delete(v);
                    }}
                    cssModule={cssModule}
                    tabIndex={-1}
                    // Bootstrap's chip markup: a named group of label and remove button.
                    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
                    role="group"
                    aria-label={labelText}
                    // aria-description is a global ARIA attribute.
                    // oxlint-disable-next-line jsx-a11y/role-supports-aria-props
                    aria-description={
                      isHighlighted ? 'Selected for removal' : undefined
                    }
                    active={isHighlighted}
                    disabled={!enabled}
                    onMouseDown={handleChipMouseDown}
                    onClick={(e: MouseEvent<HTMLElement>) =>
                      handleChipClick(e, v)
                    }
                    onFocus={(e: FocusEvent<HTMLElement>) =>
                      handleChipFocus(e, v)
                    }
                    onKeyDown={(e: KeyboardEvent<HTMLElement>) =>
                      handleChipKeyDown(e, v)
                    }
                    onDismiss={(e) => handleChipDismiss(e, v)}
                    dismissLabel={`Remove ${labelText}`}
                  >
                    <span>{entry ? entry.label : String(v)}</span>
                  </Chip>
                );
              })}
            <input
              {...attributes}
              ref={setControlRef}
              id={id}
              type="text"
              className={mapToCssModules(
                classNames(
                  inputClassName,
                  multiple ? 'form-ghost' : 'form-control',
                  !multiple && bsSize && `form-control-${bsSize}`,
                  'combobox-input',
                  valid && 'is-valid',
                  invalid && 'is-invalid',
                ),
                cssModule,
              )}
              role="combobox"
              aria-autocomplete="list"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={menuId}
              aria-activedescendant={active ?? undefined}
              aria-invalid={invalid || undefined}
              autoComplete="off"
              placeholder={placeholder as string | undefined}
              disabled={disabled}
              value={multiple ? (query ?? '') : (query ?? selectedLabel)}
              onChange={handleEditorChange}
              onKeyDown={handleEditorKeyDown}
              onFocus={handleEditorFocus}
              onBlur={handleEditorBlur}
              onPaste={handleEditorPaste}
              onMouseDown={onMouseDown}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
            />
          </MenuReference>
          {list}
          <span
            className={mapToCssModules('visually-hidden', cssModule)}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="status"
          >
            {status}
          </span>
        </Menu>
      </ComboboxContext.Provider>
    );
  }

  const selection: ComboboxSelection<V>[] = [];
  for (const v of selectedValues) {
    const entry = entryOf(v);
    if (entry) selection.push({ value: v, label: entry.label });
  }
  const hasPlaceholder =
    placeholder !== undefined && placeholder !== null && placeholder !== '';

  let display: ReactNode;
  if (selection.length === 0) display = placeholder;
  else if (renderValue) display = renderValue(selection);
  else if (selection.length > 1) display = `${selection.length} selected`;
  else display = selection[0]!.label;

  return (
    <ComboboxContext.Provider value={context}>
      <Menu
        isOpen={open}
        toggle={(e) => setOpen(!latest.current.open, e)}
        disabled={disabled}
        placement={placement}
        autoClose={multiple ? 'outside' : true}
        menuRole="listbox"
      >
        {hiddenFields}
        <MenuToggle
          tag="button"
          type="button"
          {...attributes}
          id={id ?? `${autoId}-toggle`}
          style={style}
          innerRef={setControlRef}
          cssModule={cssModule}
          disabled={disabled}
          aria-controls={menuId}
          className={classNames(
            className,
            'form-control',
            bsSize && `form-control-${bsSize}`,
            'combobox-toggle',
            valid && 'is-valid',
            invalid && 'is-invalid',
          )}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          onPaste={onPaste}
          onMouseDown={handleToggleMouseDown}
          onCompositionStart={onCompositionStart}
          onCompositionEnd={onCompositionEnd}
        >
          <span
            className={mapToCssModules(
              classNames('combobox-value', {
                'combobox-placeholder':
                  selection.length === 0 && hasPlaceholder,
              }),
              cssModule,
            )}
          >
            {display}
          </span>
          {caret}
        </MenuToggle>
        {list}
      </Menu>
    </ComboboxContext.Provider>
  );
}

export default Combobox;

import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
} from 'react';
import classNames from 'classnames';
import {
  offset as offsetMiddleware,
  type Strategy,
} from '@floating-ui/react-dom';
import {
  ComboboxContext,
  type ComboboxContextValue,
  type ComboboxEntry,
} from './ComboboxContext';
import type { FloatingMiddleware } from './FloatingContent';
import Menu from './Menu';
import type { MenuPlacement } from './MenuContext';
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
  /** Class of the toggle (`.form-control.combobox-toggle`). */
  className?: string;
  cssModule?: CSSModule;
  /** Shown (`.combobox-placeholder`) while nothing is selected. */
  placeholder?: ReactNode;
  /**
   * Search box at the top of the menu (`.combobox-search`) filtering the options by their text.
   * Opening the menu clears and focuses it.
   */
  search?: boolean | ComboboxSearchOptions;
  /** Shown (`.combobox-no-results`) when the search hides every option. @default 'No results' */
  noResults?: ReactNode;
  /** Submit the value in a hidden input with this name (multiple values comma-joined). */
  name?: string;
  disabled?: boolean;
  /** `.form-control-sm` / `.form-control-lg`. */
  bsSize?: Size;
  /** `.is-valid` on the toggle. */
  valid?: boolean;
  /** `.is-invalid` on the toggle. */
  invalid?: boolean;
  /**
   * Content of the toggle while something is selected.
   * @default the option's label; "N selected" for more than one
   */
  renderValue?: (selected: ComboboxSelection<V>[]) => ReactNode;
  /** Controlled open state. */
  isOpen?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the requested open state whenever the menu opens or closes. */
  onToggle?: (
    event: SyntheticEvent | Event | undefined,
    isOpen: boolean,
  ) => void;
  /** Where the menu floats relative to the toggle. @default 'bottom-start' */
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
  /** Ref to the toggle button. */
  innerRef?: Ref<HTMLButtonElement>;
  ref?: Ref<HTMLButtonElement>;
}

/** Attributes for the toggle `button`. */
type ToggleAttributes<V> = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | keyof ComboboxBaseProps<V>
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'type'
  | 'aria-haspopup'
>;

export interface ComboboxSingleProps<V = string> extends ComboboxBaseProps<V> {
  /** Select several options; the menu stays open while choosing. @default false */
  multiple?: false;
  /** Controlled value (`null`: nothing selected). */
  value?: V | null;
  /** Initial value when uncontrolled. @default null */
  defaultValue?: V | null;
  /** Called with the new value when an option is chosen. */
  onChange?: (value: V | null) => void;
}

export interface ComboboxMultipleProps<
  V = string,
> extends ComboboxBaseProps<V> {
  /** Select several options; the menu stays open while choosing. */
  multiple: true;
  /** Controlled values. */
  value?: V[];
  /** Initial values when uncontrolled. @default [] */
  defaultValue?: V[];
  /** Called with the new values when an option is toggled. */
  onChange?: (value: V[]) => void;
}

export type ComboboxProps<V = string> = (
  ComboboxSingleProps<V> | ComboboxMultipleProps<V>
) &
  ToggleAttributes<V>;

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

// `.combobox-toggle + .menu` no longer matches a portaled menu.
const portaledMenuStyle = {
  '--bs-menu-max-height': '300px',
  '--bs-menu-overflow-y': 'auto',
} as CSSProperties;

function normalizeText(text: string, normalize: boolean | undefined) {
  const lower = text.toLowerCase().trim();
  return normalize ? lower.normalize('NFD').replace(/[̀-ͯ]/g, '') : lower;
}

/**
 * Select-like control built on `Menu` (Bootstrap 6 `combobox.js`): a `button.form-control
 * .combobox-toggle` showing the selection and a `listbox` menu of `ComboboxItem`s, with optional
 * search and multiple selection.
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
    disabled,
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
    innerRef,
    ref,
    multiple = false,
    value,
    defaultValue,
    onChange,
    id,
    ...attributes
  } = props;

  const [current, setCurrent] = useControllableState<V | null | V[]>(
    value,
    defaultValue ?? (multiple ? [] : null),
    onChange as ((next: V | null | V[]) => void) | undefined,
  );
  const selectedValues = useMemo<V[]>(
    () =>
      multiple
        ? ((current as V[] | null) ?? [])
        : current == null
          ? []
          : [current as V],
    [multiple, current],
  );

  const [open, setOpenState] = useControllableState(isOpen, defaultOpen);
  const latest = useRef({ open, onToggle, selectedValues, setCurrent });
  useLayoutEffect(() => {
    latest.current = { open, onToggle, selectedValues, setCurrent };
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

  const autoId = useId();
  const toggleId = id ?? `${autoId}-toggle`;
  const menuId = `${autoId}-menu`;
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const userRef = innerRef ?? ref;
  const setToggleRef = useCallback(
    (el: HTMLButtonElement | null) => {
      toggleRef.current = el;
      assignRef(userRef, el);
    },
    [userRef],
  );
  const menuRef = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  // Options report their label and text after each render; state changes only when an option
  // appears, disappears, or changes its value or text.
  const [registry, setRegistry] = useState<ReadonlyMap<string, ComboboxEntry>>(
    () => new Map(),
  );
  const update = useCallback((key: string, entry: ComboboxEntry) => {
    setRegistry((prev) => {
      const previous = prev.get(key);
      if (
        previous &&
        Object.is(previous.value, entry.value) &&
        previous.text === entry.text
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

  const searchOptions =
    search === true ? {} : search === false ? undefined : search;
  const [query, setQuery] = useState('');
  const normalizedQuery = normalizeText(query, searchOptions?.normalize);
  const matches = useCallback(
    (text: string) =>
      !normalizedQuery ||
      normalizeText(text, searchOptions?.normalize).includes(normalizedQuery),
    [normalizedQuery, searchOptions?.normalize],
  );

  // Opening starts with an empty query and focuses the search box (unless the keyboard already
  // moved focus to an option).
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) setQuery('');
  }
  useLayoutEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    if (!menuRef.current?.contains(active) || active === menuRef.current) {
      searchRef.current?.focus();
    }
  }, [open]);

  const select = useCallback(
    (item: unknown, event: SyntheticEvent) => {
      const { selectedValues: selected, setCurrent: set } = latest.current;
      if (multiple) {
        const next = selected.some((v) => Object.is(v, item))
          ? selected.filter((v) => !Object.is(v, item))
          : [...selected, item as V];
        set(next);
        return;
      }
      if (!Object.is(selected[0], item)) set(item as V);
      setOpen(false, event);
      toggleRef.current?.focus();
    },
    [multiple, setOpen],
  );

  const isSelected = useCallback(
    (item: unknown) => selectedValues.some((v) => Object.is(v, item)),
    [selectedValues],
  );

  const context = useMemo<ComboboxContextValue>(
    () => ({ isSelected, select, matches, update, remove }),
    [isSelected, select, matches, update, remove],
  );

  const entries = [...registry.values()];
  const selection: ComboboxSelection<V>[] = [];
  for (const v of selectedValues) {
    const entry = entries.find((e) => Object.is(e.value, v));
    if (entry) selection.push({ value: v, label: entry.label });
  }
  const visibleCount = entries.filter((e) => matches(e.text)).length;

  let display: ReactNode;
  if (selection.length === 0) display = placeholder;
  else if (renderValue) display = renderValue(selection);
  else if (selection.length > 1) display = `${selection.length} selected`;
  else display = selection[0].label;

  const hiddenValue = selectedValues.map((v) => String(v)).join(',');

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    menuProps?.onKeyDown?.(e);
    if (e.key === 'Tab') {
      setOpen(false, e);
      toggleRef.current?.focus();
    }
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowDown') return;
    e.preventDefault();
    menuItems(menuRef.current)[0]?.focus();
  };

  const listMiddleware =
    offset === undefined
      ? middleware
      : [offsetMiddleware(offset), ...middleware];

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
        {name && (
          <input
            type="hidden"
            name={name}
            value={hiddenValue}
            form={attributes.form}
            disabled={disabled}
          />
        )}
        <MenuToggle
          tag="button"
          type="button"
          {...attributes}
          id={toggleId}
          innerRef={setToggleRef}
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
        >
          <span
            className={mapToCssModules(
              classNames('combobox-value', {
                'combobox-placeholder':
                  selection.length === 0 && placeholder !== undefined,
              }),
              cssModule,
            )}
          >
            {display}
          </span>
          {caret}
        </MenuToggle>
        <MenuList
          {...menuProps}
          id={menuId}
          persist
          innerRef={menuRef}
          container={container}
          strategy={strategy}
          middleware={listMiddleware}
          aria-multiselectable={multiple || undefined}
          style={
            container
              ? { ...portaledMenuStyle, ...menuProps?.style }
              : menuProps?.style
          }
          onKeyDown={handleMenuKeyDown}
        >
          {searchOptions && (
            <div className={mapToCssModules('combobox-search', cssModule)}>
              <input
                ref={searchRef}
                type="text"
                className={mapToCssModules(
                  'form-control combobox-search-input',
                  cssModule,
                )}
                value={query}
                placeholder={searchOptions.placeholder ?? 'Search…'}
                aria-label={searchOptions.placeholder ?? 'Search'}
                aria-controls={menuId}
                autoComplete="off"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
          )}
          {searchOptions && visibleCount === 0 && (
            <div className={mapToCssModules('combobox-no-results', cssModule)}>
              {noResults}
            </div>
          )}
          {children}
        </MenuList>
      </Menu>
    </ComboboxContext.Provider>
  );
}

export default Combobox;

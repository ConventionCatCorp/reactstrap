import {
  Fragment,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CSSProperties,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import Chip, { type ChipProps } from './Chip';
import Input from './Input';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type ThemeColor,
} from './utils';
import { useControllableState, useMergedRef } from './hooks';

/** What `renderChip` gets for one chip. */
export interface ChipInputChipState {
  /** The chip's value */
  value: string;
  /** Its index in `value` */
  index: number;
  /** Part of the chip selection */
  selected: boolean;
}

export interface ChipInputOwnProps {
  /** Class of the `.chip-input` wrapper */
  className?: string;
  /** Style of the `.chip-input` wrapper */
  style?: CSSProperties;
  /** Class of the ghost text input (`.form-ghost`) */
  inputClassName?: string;
  /** Controlled chip values */
  value?: string[];
  /** Initial chip values when uncontrolled */
  defaultValue?: string[];
  /** Called with the new values after chips are added or removed */
  onChange?: (values: string[]) => void;
  /** Called before a chip is added (value is trimmed); return `false` to reject it */
  onAdd?: (value: string) => boolean | void;
  /** Called before a chip is removed; return `false` to keep it */
  onRemove?: (value: string, index: number) => boolean | void;
  /** Controlled selection (chip indices) */
  selected?: number[];
  /** Called when the chip selection changes */
  onSelectionChange?: (selected: number[]) => void;
  /**
   * Typing or pasting this splits the text into chips; `null` disables splitting
   * @default ','
   */
  separator?: string | null;
  /** Allow the same value more than once */
  allowDuplicates?: boolean;
  /** Maximum number of chips; further adds are ignored */
  maxChips?: number;
  /**
   * Turn pending text into a chip when the input loses focus (unless focus moves to a chip)
   * @default true
   */
  createOnBlur?: boolean;
  /**
   * Render a dismiss button on each chip
   * @default true
   */
  dismissible?: boolean;
  /**
   * Content of the dismiss buttons
   * @default an X icon
   */
  dismissIcon?: ReactNode;
  /**
   * Accessible label of a chip's dismiss button
   * @default (value) => `Remove ${value}`
   */
  dismissLabel?: (value: string) => string;
  /**
   * Text announced (visually hidden, `aria-live="polite"`) after chips are added or removed
   * @default (action, values) => `Added x` / `Removed x, y`
   */
  announce?: (action: 'added' | 'removed', values: string[]) => string;
  /** Disable the input and the chips (`.disabled`) */
  disabled?: boolean;
  /** Theme color (`.theme-*`) */
  color?: ThemeColor;
  /** Adds `.is-valid` to the input */
  valid?: boolean;
  /** Adds `.is-invalid` and `aria-invalid` to the input */
  invalid?: boolean;
  /** Form field name: one `<input type="hidden">` per value */
  name?: string;
  /** Custom chip rendering; spread `props` onto a `Chip` to keep keyboard/mouse handling */
  renderChip?: (props: ChipProps, state: ChipInputChipState) => ReactNode;
  /** Ref to the ghost text input */
  innerRef?: Ref<HTMLInputElement>;
  cssModule?: CSSModule;
}

export type ChipInputProps = ChipInputOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof ChipInputOwnProps | 'type'
  > & { ref?: Ref<HTMLInputElement> };

type Focus = { chip: number } | 'input';

const NO_VALUES: string[] = [];
const NO_SELECTION: number[] = [];

const defaultDismissLabel = (value: string) => `Remove ${value}`;
const defaultAnnounce = (action: 'added' | 'removed', values: string[]) =>
  `${action === 'added' ? 'Added' : 'Removed'} ${values.join(', ')}`;

/**
 * Tag/token input (`.chip-input`): chips followed by a ghost text input, mirroring Bootstrap 6's
 * `chips` plugin. Enter, the separator, paste and blur add chips; chips are selectable with the
 * mouse (Ctrl/Cmd toggles, Shift extends) and keyboard (arrows, Home/End, Ctrl/Cmd+A,
 * Backspace/Delete removes). `className`/`style` go on the wrapper; other input attributes and the
 * ref go on the text input.
 */
function ChipInput({
  className,
  style,
  inputClassName,
  value: valueProp,
  defaultValue = NO_VALUES,
  onChange,
  onAdd,
  onRemove,
  selected: selectedProp,
  onSelectionChange,
  separator = ',',
  allowDuplicates = false,
  maxChips,
  createOnBlur = true,
  dismissible = true,
  dismissIcon,
  dismissLabel = defaultDismissLabel,
  announce = defaultAnnounce,
  disabled = false,
  color,
  valid,
  invalid,
  name,
  renderChip,
  innerRef,
  ref,
  cssModule,
  onKeyDown,
  onFocus,
  onBlur,
  onPaste,
  ...attributes
}: ChipInputProps) {
  const [values, setValues] = useControllableState(
    valueProp,
    defaultValue,
    onChange,
  );
  const [selected, setSelected] = useControllableState(
    selectedProp,
    NO_SELECTION,
    onSelectionChange,
  );
  const [text, setText] = useState('');
  const [announcement, setAnnouncement] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const setInputRef = useMergedRef(inputRef, innerRef ?? ref);
  const chipRefs = useRef<(HTMLElement | null)[]>([]);
  const anchor = useRef<number | null>(null);

  // Focus target for after the next commit: chip indices shift when chips are removed.
  const pendingFocus = useRef<Focus | null>(null);
  const [, forceRender] = useReducer((n: number) => n + 1, 0);
  useLayoutEffect(() => {
    const focus = pendingFocus.current;
    if (focus === null) return;
    pendingFocus.current = null;
    if (focus === 'input') inputRef.current?.focus();
    else chipRefs.current[focus.chip]?.focus();
  });
  const setPendingFocus = (focus: Focus) => {
    pendingFocus.current = focus;
    forceRender();
  };

  const select = (next: number[]) => {
    const same =
      next.length === selected.length &&
      next.every((i, k) => selected[k] === i);
    if (!same) setSelected(next);
  };

  const clearSelection = () => {
    anchor.current = null;
    select([]);
  };

  /** `selectChip` of chips.ts: single, toggle (`addToSelection`) or range from the anchor. */
  const selectChip = (
    index: number,
    { addToSelection = false, rangeSelect = false } = {},
  ) => {
    if (index < 0 || index >= values.length) return;
    if (rangeSelect && anchor.current !== null) {
      const start = Math.min(anchor.current, index);
      const end = Math.max(anchor.current, index);
      const next = new Set(addToSelection ? selected : []);
      for (let i = start; i <= end; i++) next.add(i);
      select([...next].toSorted((a, b) => a - b));
    } else if (addToSelection) {
      if (selected.includes(index)) {
        select(selected.filter((i) => i !== index));
      } else {
        anchor.current = index;
        select([...selected, index].toSorted((a, b) => a - b));
      }
    } else {
      anchor.current = index;
      select([index]);
    }
  };

  /** Adds each candidate (trimmed) that passes the duplicate/max/`onAdd` checks. */
  const add = (candidates: string[]) => {
    const next = [...values];
    const added: string[] = [];
    for (const candidate of candidates) {
      const trimmed = String(candidate).trim();
      if (!trimmed) continue;
      if (!allowDuplicates && next.includes(trimmed)) continue;
      if (maxChips !== undefined && next.length >= maxChips) continue;
      if (onAdd?.(trimmed) === false) continue;
      next.push(trimmed);
      added.push(trimmed);
    }
    if (added.length === 0) return;
    setValues(next);
    setAnnouncement(announce('added', added));
  };

  /** Removes chips by index (each may be vetoed by `onRemove`); returns the remaining count. */
  const remove = (indices: number[]) => {
    const drop = new Set(
      indices.filter((i) => onRemove?.(values[i]!, i) !== false),
    );
    anchor.current = null;
    select([]);
    if (drop.size === 0) return values.length;
    const next = values.filter((_, i) => !drop.has(i));
    setValues(next);
    setAnnouncement(
      announce(
        'removed',
        values.filter((_, i) => drop.has(i)),
      ),
    );
    return next.length;
  };

  const createFromInput = () => {
    if (text.trim()) {
      add([text]);
      setText('');
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    const input = event.currentTarget;
    const last = values.length - 1;
    switch (event.key) {
      case 'Enter':
        event.preventDefault();
        createFromInput();
        break;
      case 'Backspace':
      case 'Delete':
        if (input.value === '') {
          event.preventDefault();
          if (last >= 0) {
            selectChip(last);
            setPendingFocus({ chip: last });
          }
        }
        break;
      case 'ArrowLeft':
        if (input.selectionStart === 0 && input.selectionEnd === 0) {
          event.preventDefault();
          if (last >= 0) {
            selectChip(last, { addToSelection: event.shiftKey });
            setPendingFocus({ chip: last });
          }
        }
        break;
      case 'Escape':
        setText('');
        clearSelection();
        input.blur();
        break;
      default:
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.currentTarget.value;
    if (separator && next.includes(separator)) {
      const parts = next.split(separator);
      add(parts.slice(0, -1));
      setText(parts.at(-1)!);
    } else {
      setText(next);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented || !separator) return;
    const pasted = event.clipboardData.getData('text');
    if (pasted.includes(separator)) {
      event.preventDefault();
      add(pasted.split(separator));
    }
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    onFocus?.(event);
    clearSelection();
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event);
    const related = event.relatedTarget as Element | null;
    if (createOnBlur && !related?.closest('.chip')) createFromInput();
  };

  /** `_handleChipDelete`: remove the selection, then select+focus the nearest remaining chip. */
  const deleteSelected = (current: number) => {
    if (selected.length === 0) return;
    const nextIndex = Math.min(current, values.length - selected.length - 1);
    const remaining = remove(selected);
    if (remaining > 0) {
      const focus = Math.max(0, Math.min(nextIndex, remaining - 1));
      anchor.current = focus;
      select([focus]);
      setPendingFocus({ chip: focus });
    } else {
      setPendingFocus('input');
    }
  };

  const navigate = (target: number, shiftKey: boolean) => {
    selectChip(
      target,
      shiftKey ? { addToSelection: true, rangeSelect: true } : {},
    );
    setPendingFocus({ chip: target });
  };

  const handleChipKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    index: number,
  ) => {
    if (disabled || event.target !== event.currentTarget) return;
    switch (event.key) {
      case 'Backspace':
      case 'Delete':
        event.preventDefault();
        deleteSelected(index);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (index > 0) navigate(index - 1, event.shiftKey);
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (index < values.length - 1) {
          navigate(index + 1, event.shiftKey);
        } else {
          clearSelection();
          setPendingFocus('input');
        }
        break;
      case 'Home':
        event.preventDefault();
        if (values.length > 0) {
          selectChip(0, event.shiftKey ? { rangeSelect: true } : {});
          setPendingFocus({ chip: 0 });
        }
        break;
      case 'End':
        event.preventDefault();
        clearSelection();
        setPendingFocus('input');
        break;
      case 'a':
        if (event.metaKey || event.ctrlKey) {
          event.preventDefault();
          select(values.map((_, i) => i));
        }
        break;
      case 'Escape':
        event.preventDefault();
        clearSelection();
        setPendingFocus('input');
        break;
      default:
    }
  };

  const handleChipClick = (event: MouseEvent<HTMLElement>, index: number) => {
    if (disabled) return;
    if ((event.target as Element).closest('.chip-dismiss')) return;
    event.preventDefault();
    selectChip(index, {
      addToSelection: event.metaKey || event.ctrlKey,
      rangeSelect: event.shiftKey,
    });
    event.currentTarget.focus();
  };

  const handleRootClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !disabled) {
      clearSelection();
      inputRef.current?.focus();
    }
  };

  return (
    // The container click only forwards focus to the input, which is keyboard-reachable itself.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className={mapToCssModules(
        classNames(
          className,
          'chip-input',
          themeClass(color),
          disabled && 'disabled',
        ),
        cssModule,
      )}
      style={style}
      onClick={handleRootClick}
    >
      {values.map((value, index) => {
        const isSelected = selected.includes(index);
        const props: ChipProps = {
          active: isSelected,
          disabled,
          tabIndex: disabled ? -1 : 0,
          'data-bs-chip-value': value,
          cssModule,
          innerRef: (el: HTMLElement | null) => {
            chipRefs.current[index] = el;
          },
          onClick: (event: MouseEvent<HTMLElement>) =>
            handleChipClick(event, index),
          onKeyDown: (event: KeyboardEvent<HTMLElement>) =>
            handleChipKeyDown(event, index),
          onDismiss: dismissible
            ? () => {
                if (disabled) return;
                remove([index]);
                setPendingFocus('input');
              }
            : undefined,
          dismissLabel: dismissLabel(value),
          dismissIcon,
          dismissProps: {
            tabIndex: -1,
            onClick: (event) => event.stopPropagation(),
          },
          children: value,
        } as ChipProps;
        const state = { value, index, selected: isSelected };
        return (
          <Fragment key={`${index}-${value}`}>
            {renderChip ? renderChip(props, state) : <Chip {...props} />}
          </Fragment>
        );
      })}
      <Input
        {...attributes}
        ghost
        type="text"
        innerRef={setInputRef}
        className={inputClassName}
        cssModule={cssModule}
        value={text}
        disabled={disabled}
        valid={valid}
        invalid={invalid}
        onChange={handleInputChange}
        onKeyDown={handleInputKeyDown}
        onPaste={handlePaste}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      {name !== undefined &&
        values.map((value, index) => (
          <input
            key={`${index}-${value}`}
            type="hidden"
            name={name}
            value={value}
          />
        ))}
      <span
        className={mapToCssModules('visually-hidden', cssModule)}
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </span>
    </div>
  );
}

export default ChipInput;

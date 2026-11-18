import {
  useEffect,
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
  type PointerEvent,
  type Ref,
  type SyntheticEvent,
} from 'react';
import classNames from 'classnames';
import { mapToCssModules, type CSSModule, type Size } from './utils';
import { useControllableState, useMergedRef } from './hooks';

/** Accepted characters: digits, letters and digits, or letters. */
export type OtpInputType = 'numeric' | 'alphanumeric' | 'alpha';

const TYPES: Record<
  OtpInputType,
  { inputMode: 'numeric' | 'text'; pattern: string; filter: RegExp }
> = {
  numeric: { inputMode: 'numeric', pattern: '[0-9]*', filter: /[^0-9]/g },
  alphanumeric: {
    inputMode: 'text',
    pattern: '[A-Za-z0-9]*',
    filter: /[^A-Za-z0-9]/g,
  },
  alpha: { inputMode: 'text', pattern: '[A-Za-z]*', filter: /[^A-Za-z]/g },
};

const MASK_CHARACTER = '•';

export interface OtpInputOwnProps {
  /** Class of the `.otp` wrapper */
  className?: string;
  /** Style of the `.otp` wrapper */
  style?: CSSProperties;
  /** Class of the native input (`.otp-input`) */
  inputClassName?: string;
  /** Number of slots; falls back to `maxLength`, then 6 */
  length?: number;
  /** Native `maxlength`, used as the length when `length` is unset */
  maxLength?: number;
  /**
   * Accepted characters; sets `inputmode` and `pattern` and filters input
   * @default 'numeric'
   */
  type?: OtpInputType;
  /** Show `•` in filled slots instead of the characters */
  mask?: boolean;
  /** Slot group sizes, e.g. `[3, 3]`; a separator is drawn between groups */
  groups?: number[];
  /**
   * Text of the separator between groups (`.otp-separator`)
   * @default '·'
   */
  separator?: string;
  /** Join the slots into one field (`.otp-connected`) */
  connected?: boolean;
  /** Size (`.otp-sm` / `.otp-lg`) */
  bsSize?: Size;
  /** Adds `.is-valid` */
  valid?: boolean;
  /** Adds `.is-invalid` and `aria-invalid` */
  invalid?: boolean;
  /** Controlled value */
  value?: string;
  /** Initial value when uncontrolled */
  defaultValue?: string;
  /** Called with the sanitized value on every change */
  onChange?: (value: string) => void;
  /** Called when an edit fills every slot */
  onComplete?: (value: string) => void;
  /** Ref to the native input */
  innerRef?: Ref<HTMLInputElement>;
  cssModule?: CSSModule;
}

export type OtpInputProps = OtpInputOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof OtpInputOwnProps> & {
    ref?: Ref<HTMLInputElement>;
  };

/** Caret placement applied after the next commit: a slot (`_selectSlot`) or a raw collapsed caret. */
type PendingSelection = { slot: number } | { caret: number };

/**
 * One-time code field (`.otp`): a single native `<input>` (so autofill, password managers and
 * screen readers see one field) drawn as `aria-hidden` slots, mirroring Bootstrap 6's `otp-input`
 * plugin. Typing overwrites the slot at the caret; Backspace clears it and steps back; pastes and
 * SMS autofill are sanitized. `className`/`style` go on the wrapper; other input attributes and the
 * ref go on the input.
 */
function OtpInput({
  className,
  style,
  inputClassName,
  length: lengthProp,
  maxLength,
  type = 'numeric',
  mask = false,
  groups,
  separator = '·',
  connected = false,
  bsSize,
  valid,
  invalid,
  value: valueProp,
  defaultValue = '',
  onChange,
  onComplete,
  innerRef,
  ref,
  cssModule,
  onFocus,
  onBlur,
  onKeyUp,
  onSelect,
  onPaste,
  onPointerDown,
  ...attributes
}: OtpInputProps) {
  const length =
    lengthProp ?? (maxLength && maxLength >= 1 ? maxLength : undefined) ?? 6;
  const { inputMode, pattern, filter } = TYPES[type] ?? TYPES.numeric;
  const sanitize = (raw: string) => raw.replace(filter, '').slice(0, length);

  const [rawValue, setValue] = useControllableState(
    valueProp,
    defaultValue,
    onChange,
  );
  const value = sanitize(rawValue);

  const inputRef = useRef<HTMLInputElement>(null);
  const setRef = useMergedRef(inputRef, innerRef ?? ref);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointer = useRef<{ active: boolean; index: number }>({
    active: false,
    index: 0,
  });

  // What the slots draw: caret position and focus, re-read from the input (`_render`).
  const [view, setView] = useState({ caret: 0, focused: false });
  const sync = () => {
    const input = inputRef.current;
    if (!input) return;
    const caret = input.selectionStart ?? input.value.length;
    const focused = input.ownerDocument.activeElement === input;
    setView((prev) =>
      prev.caret === caret && prev.focused === focused
        ? prev
        : { caret, focused },
    );
  };
  const syncRef = useRef(sync);
  useLayoutEffect(() => {
    syncRef.current = sync;
  });

  /** Select slot `index`: a filled slot as a 1-char selection (so typing overwrites), else a caret. */
  const selectSlot = (index: number) => {
    const input = inputRef.current;
    if (!input) return;
    const clamped = Math.max(0, Math.min(index, length - 1));
    const end = clamped < input.value.length ? clamped + 1 : clamped;
    input.setSelectionRange(clamped, end);
  };
  const firstEmptyIndex = (current: string) =>
    Math.min(current.length, length - 1);

  // Caret placement for after the next commit, once React has written the new value to the input
  // (`forceRender` guarantees that commit even when the value didn't change).
  const pending = useRef<PendingSelection | null>(null);
  const [, forceRender] = useReducer((n: number) => n + 1, 0);
  useLayoutEffect(() => {
    const selection = pending.current;
    const input = inputRef.current;
    if (!selection || !input) return;
    pending.current = null;
    if (input.ownerDocument.activeElement === input) {
      if ('slot' in selection) selectSlot(selection.slot);
      else input.setSelectionRange(selection.caret, selection.caret);
    }
    syncRef.current();
  });

  const commit = (next: string, selection: PendingSelection | null) => {
    if (next !== value) setValue(next);
    pending.current = selection ?? {
      caret: inputRef.current?.selectionStart ?? 0,
    };
    forceRender();
    if (next.length === length) onComplete?.(next);
  };

  // Latest handler for the native `beforeinput` listener (React's `onBeforeInput` has no `inputType`).
  const handleBeforeInput = (event: InputEvent) => {
    const input = inputRef.current;
    if (!input) return;
    const { inputType, data } = event;

    if (inputType === 'insertText' && data && data.length === 1) {
      event.preventDefault();
      const char = sanitize(data);
      if (!char) return;
      const index = Math.min(input.selectionStart ?? 0, length - 1);
      const chars = [...value];
      chars[index] = char;
      commit(chars.join('').slice(0, length), { slot: index + 1 });
      return;
    }

    if (inputType === 'deleteContentBackward') {
      event.preventDefault();
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? start;
      const chars = [...value];
      if (end > start) {
        // A filled slot is selected: clear it and keep the caret in place
        chars.splice(start, end - start);
        commit(chars.join(''), { slot: start });
      } else if (start > 0) {
        // Collapsed caret: remove the previous character and step back
        chars.splice(start - 1, 1);
        commit(chars.join(''), { slot: start - 1 });
      }
    }
  };
  const beforeInputRef = useRef(handleBeforeInput);
  useLayoutEffect(() => {
    beforeInputRef.current = handleBeforeInput;
  });

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return undefined;
    const doc = input.ownerDocument;
    const onBeforeInput = (event: Event) =>
      beforeInputRef.current(event as InputEvent);
    const onSelectionChange = () => {
      if (doc.activeElement === input) syncRef.current();
    };
    input.addEventListener('beforeinput', onBeforeInput);
    doc.addEventListener('selectionchange', onSelectionChange);
    return () => {
      input.removeEventListener('beforeinput', onBeforeInput);
      doc.removeEventListener('selectionchange', onSelectionChange);
    };
  }, []);

  // Bulk path: autofill, IME, or anything `beforeinput` didn't take over.
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = sanitize(event.currentTarget.value);
    const focused =
      event.currentTarget.ownerDocument.activeElement === event.currentTarget;
    commit(next, focused ? { slot: firstEmptyIndex(next) } : null);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    const input = event.currentTarget;
    const pasted = event.clipboardData?.getData('text');
    if (!pasted || input.readOnly) return;

    // Sanitize before capping: the browser applies maxlength to the raw clipboard text, which
    // would drop valid characters after separators or whitespace.
    const sanitized = sanitize(pasted);
    let start = input.selectionStart ?? value.length;
    let end = input.selectionEnd ?? start;
    if (sanitized.length === length) {
      // A full code replaces the whole value wherever the caret is
      start = 0;
      end = value.length;
    }
    const inserted = sanitized.slice(0, length - value.length + end - start);

    event.preventDefault();
    if (!inserted) return;
    const next = value.slice(0, start) + inserted + value.slice(end);
    commit(next, { caret: start + inserted.length });
  };

  const handlePointerDown = (event: PointerEvent<HTMLInputElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented) return;
    const slots = slotRefs.current.slice(0, length);
    let index: number | null = null;
    for (const [i, slot] of slots.entries()) {
      if (
        i === slots.length - 1 ||
        (slot && event.clientX <= slot.getBoundingClientRect().right)
      ) {
        index = i;
        break;
      }
    }
    if (index === null) return;

    // Don't let the caret land past the first empty slot
    const target = Math.min(index, firstEmptyIndex(value));
    const input = event.currentTarget;
    if (input.ownerDocument.activeElement === input) {
      event.preventDefault();
      selectSlot(target);
      sync();
      return;
    }
    // Not focused yet: let the browser focus natively (raises mobile keyboards), place the caret
    // once focus settles.
    pointer.current = { active: true, index: target };
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    onFocus?.(event);
    if (pointer.current.active) {
      pointer.current.active = false;
      selectSlot(pointer.current.index);
    } else {
      selectSlot(firstEmptyIndex(value));
    }
    sync();
  };

  const withSync =
    <E extends SyntheticEvent<HTMLInputElement>>(handler?: (e: E) => void) =>
    (event: E) => {
      handler?.(event);
      sync();
    };

  const activeSlot = Math.min(view.caret, length - 1);
  // Slot indices, with `-1 - i` marking a group separator after slot `i`.
  const layout: number[] = [];
  let groupIndex = 0;
  let inGroup = 0;
  for (let i = 0; i < length; i++) {
    layout.push(i);
    if (groups && groups.length > 0) {
      inGroup++;
      if (inGroup === groups[groupIndex] && i < length - 1) {
        layout.push(-1 - i);
        groupIndex = Math.min(groupIndex + 1, groups.length - 1);
        inGroup = 0;
      }
    }
  }

  return (
    <div
      className={mapToCssModules(
        classNames(
          className,
          'otp',
          connected && 'otp-connected',
          bsSize && `otp-${bsSize}`,
          valid && 'is-valid',
          invalid && 'is-invalid',
          'otp-rendered',
        ),
        cssModule,
      )}
      style={style}
    >
      <input
        autoComplete="one-time-code"
        aria-invalid={invalid || undefined}
        {...attributes}
        ref={setRef}
        type="text"
        className={mapToCssModules(
          classNames(inputClassName, 'otp-input'),
          cssModule,
        )}
        maxLength={length}
        inputMode={inputMode}
        pattern={pattern}
        value={value}
        onChange={handleChange}
        onPaste={handlePaste}
        onPointerDown={handlePointerDown}
        onFocus={handleFocus}
        onBlur={withSync(onBlur)}
        onKeyUp={withSync<KeyboardEvent<HTMLInputElement>>(onKeyUp)}
        onSelect={withSync(onSelect)}
      />
      <div
        className={mapToCssModules('otp-slots', cssModule)}
        aria-hidden="true"
      >
        {layout.map((i) => {
          if (i < 0) {
            return (
              <div
                key={`separator${i}`}
                className={mapToCssModules('otp-separator', cssModule)}
              >
                {separator}
              </div>
            );
          }
          const char = value[i] ?? '';
          return (
            <div
              key={`slot-${i}`}
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
              className={mapToCssModules(
                classNames(
                  'otp-slot',
                  char && 'otp-slot-filled',
                  view.focused && i === activeSlot && 'otp-slot-active',
                ),
                cssModule,
              )}
            >
              {char && mask ? MASK_CHARACTER : char}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OtpInput;

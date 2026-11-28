import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CompositionEvent,
  type CSSProperties,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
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
   * Accepted characters; sets the default `inputmode` and `pattern` and filters input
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
  /** Leave room at the inline end for a password manager badge (`.otp-badge-space`) */
  badgeSpace?: boolean;
  /** Size (`.otp-sm` / `.otp-lg`) */
  bsSize?: Size;
  /** Adds `.is-valid` */
  valid?: boolean;
  /** Adds `.is-invalid` and `aria-invalid` */
  invalid?: boolean;
  /** Controlled value */
  value?: string;
  /** Initial value when uncontrolled; native form reset restores it */
  defaultValue?: string;
  /** Called with the sanitized value on every change */
  onChange?: (value: string) => void;
  /** Called when an edit fills every slot with a value that differs from the last complete one */
  onComplete?: (value: string) => void;
  /** Rewrites pasted text before it is filtered, e.g. to map look-alike characters */
  pasteTransformer?: (text: string) => string;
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

/** `:disabled` also matches an input inside `<fieldset disabled>`, which `disabled` doesn't. */
const isEditable = (input: HTMLInputElement) =>
  !input.readOnly && !input.matches(':disabled');

/**
 * One-time code field (`.otp`): a single native `<input>` (so autofill, password managers and
 * screen readers see one field) drawn as `aria-hidden` slots, mirroring Bootstrap 6's `otp-input`
 * plugin. A filled slot at the caret is selected, so the browser's own editing overwrites it
 * (keeping native undo); Backspace and Delete remove it; pastes and SMS autofill are sanitized.
 * `className`/`style` go on the wrapper; other input attributes and the ref go on the input.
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
  badgeSpace = false,
  bsSize,
  valid,
  invalid,
  value: valueProp,
  defaultValue = '',
  onChange,
  onComplete,
  pasteTransformer,
  innerRef,
  ref,
  cssModule,
  inputMode: inputModeProp,
  pattern: patternProp,
  spellCheck = false,
  onFocus,
  onBlur,
  onKeyDown,
  onKeyUp,
  onSelect,
  onPaste,
  onPointerDown,
  onPointerCancel,
  onClick,
  onCompositionEnd,
  ...attributes
}: OtpInputProps) {
  const length =
    lengthProp ?? (maxLength && maxLength >= 1 ? maxLength : undefined) ?? 6;
  const { inputMode, pattern, filter } = TYPES[type] ?? TYPES.numeric;
  const sanitize = (raw: string) => raw.replace(filter, '').slice(0, length);
  const { minLength, placeholder = '' } = attributes;

  const [rawValue, setValue] = useControllableState(
    valueProp,
    defaultValue,
    onChange,
  );
  const value = sanitize(rawValue);

  const inputRef = useRef<HTMLInputElement>(null);
  const setRef = useMergedRef(inputRef, innerRef ?? ref);
  const slotsRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointer = useRef<{ active: boolean; index: number }>({
    active: false,
    index: 0,
  });
  // The last pointer was a touch: a tap on the focused input lets the browser place the caret
  // (a long press opens its menu), then the click moves it to the tapped slot.
  const touchPointer = useRef(false);
  // `onComplete` fires once per distinct complete value.
  const lastComplete = useRef<string | null>(null);

  // What the slots draw: selection and focus, re-read from the input (`_render`).
  const [view, setView] = useState({ start: 0, end: 0, focused: false });
  // Last view handed to `setView`, so late `selectionchange` events that change nothing don't
  // schedule renders.
  const viewRef = useRef(view);
  const sync = () => {
    const input = inputRef.current;
    if (!input) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    const focused = input.ownerDocument.activeElement === input;
    const prev = viewRef.current;
    if (prev.start === start && prev.end === end && prev.focused === focused) {
      return;
    }
    viewRef.current = { start, end, focused };
    setView(viewRef.current);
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

  const isRtl = () => {
    const slots = slotsRef.current;
    return (
      !!slots &&
      slots.ownerDocument.defaultView?.getComputedStyle(slots).direction ===
        'rtl'
    );
  };

  /** The slot under viewport x-coordinate `x`, clamped to the last slot. */
  const slotIndexFromPoint = (x: number) => {
    const rtl = isRtl();
    const slots = slotRefs.current.slice(0, length);
    for (const [i, slot] of slots.entries()) {
      if (i === slots.length - 1) return i;
      if (!slot) continue;
      const { left, right } = slot.getBoundingClientRect();
      if (rtl ? x >= left : x <= right) return i;
    }
    return null;
  };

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
    const complete = next.length === length ? next : null;
    if (complete !== lastComplete.current) {
      lastComplete.current = complete;
      if (complete !== null) onComplete?.(complete);
    }
  };

  // Native `beforeinput` (React's `onBeforeInput` has no `inputType`). The browser does the edit
  // itself, which keeps its undo history; this only rejects filtered characters and turns a
  // collapsed caret on a filled slot into a selection, so the keystroke overwrites that slot.
  const handleBeforeInput = (event: InputEvent) => {
    const input = inputRef.current;
    const { inputType, data, isComposing } = event;
    if (
      !input ||
      inputType !== 'insertText' ||
      isComposing ||
      data?.length !== 1 ||
      !isEditable(input)
    ) {
      return;
    }
    if (!sanitize(data)) {
      event.preventDefault();
      return;
    }
    if (input.selectionStart === input.selectionEnd) {
      selectSlot(input.selectionStart ?? 0);
    }
  };

  const reset = () => {
    lastComplete.current = null;
    pending.current = null;
    const next = sanitize(defaultValue);
    if (next !== value) setValue(next);
    forceRender();
  };

  const listeners = useRef({ beforeInput: handleBeforeInput, reset });
  useLayoutEffect(() => {
    listeners.current = { beforeInput: handleBeforeInput, reset };
  });

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return undefined;
    const doc = input.ownerDocument;
    let resetTimer: ReturnType<typeof setTimeout> | undefined;
    const onBeforeInput = (event: Event) =>
      listeners.current.beforeInput(event as InputEvent);
    const onSelectionChange = () => {
      if (doc.activeElement === input) syncRef.current();
    };
    // Capture, so a handler that stops propagation doesn't hide the reset; wait a task to see
    // whether it was canceled.
    const onReset = (event: Event) => {
      if (!input.form || event.target !== input.form) return;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (!event.defaultPrevented && event.target === input.form) {
          listeners.current.reset();
        }
      });
    };
    input.addEventListener('beforeinput', onBeforeInput);
    doc.addEventListener('selectionchange', onSelectionChange);
    doc.addEventListener('reset', onReset, true);
    return () => {
      clearTimeout(resetTimer);
      input.removeEventListener('beforeinput', onBeforeInput);
      doc.removeEventListener('selectionchange', onSelectionChange);
      doc.removeEventListener('reset', onReset, true);
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const { inputType, isComposing } = event.nativeEvent as Partial<InputEvent>;
    const raw = input.value;
    const next = sanitize(raw);
    let selection: PendingSelection | null = null;
    if (input.ownerDocument.activeElement === input && !isComposing) {
      if (inputType === 'insertText' || inputType?.startsWith('delete')) {
        // Typing or deleting: the slot at the (sanitized) caret
        const caret = input.selectionStart ?? raw.length;
        selection = { slot: sanitize(raw.slice(0, caret)).length };
      } else if (!inputType || inputType === 'insertReplacementText') {
        // Autofill or a programmatic change: the first empty slot
        selection = { slot: firstEmptyIndex(next) };
      }
    }
    commit(next, selection);
  };

  const handleCompositionEnd = (event: CompositionEvent<HTMLInputElement>) => {
    onCompositionEnd?.(event);
    const input = event.currentTarget;
    const next = sanitize(input.value);
    const focused = input.ownerDocument.activeElement === input;
    commit(next, focused ? { slot: firstEmptyIndex(next) } : null);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    const input = event.currentTarget;
    const pasted = event.clipboardData?.getData('text');
    if (!pasted || !isEditable(input)) return;

    // Sanitize before capping: the browser applies maxlength to the raw clipboard text, which
    // would drop valid characters after separators or whitespace.
    const sanitized = sanitize(pasteTransformer?.(pasted) ?? pasted);
    let start = input.selectionStart ?? value.length;
    let end = input.selectionEnd ?? start;
    if (sanitized.length === length) {
      // A full code replaces the whole value wherever the caret is
      start = 0;
      end = value.length;
    }
    const inserted = sanitized.slice(0, length - value.length + end - start);

    // Nothing to rewrite: leave the paste to the browser
    if (
      start === input.selectionStart &&
      end === input.selectionEnd &&
      inserted === pasted
    ) {
      return;
    }

    event.preventDefault();
    if (!inserted) return;
    const doc = input.ownerDocument;
    if (doc.activeElement === input && typeof doc.execCommand === 'function') {
      input.setSelectionRange(start, end);
      // The browser's editing command keeps the rewritten paste in its undo history
      if (doc.execCommand('insertText', false, inserted)) return;
    }
    const next = value.slice(0, start) + inserted + value.slice(end);
    commit(next, { caret: start + inserted.length });
  };

  const handlePointerDown = (event: PointerEvent<HTMLInputElement>) => {
    onPointerDown?.(event);
    const input = event.currentTarget;
    // A disabled input still gets `pointerdown`, but never the focus that would consume the tap
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      input.matches(':disabled')
    ) {
      return;
    }
    touchPointer.current = event.pointerType === 'touch';
    const index = slotIndexFromPoint(event.clientX);
    if (index === null) return;

    // Don't let the caret land past the first empty slot
    const target = Math.min(index, firstEmptyIndex(value));
    if (input.ownerDocument.activeElement === input) {
      if (!touchPointer.current) {
        event.preventDefault();
        selectSlot(target);
        sync();
      }
      return;
    }
    // Not focused yet: let the browser focus natively (raises mobile keyboards), place the caret
    // once focus settles.
    pointer.current = { active: true, index: target };
  };

  const handlePointerCancel = (event: PointerEvent<HTMLInputElement>) => {
    onPointerCancel?.(event);
    touchPointer.current = false;
  };

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event);
    if (!touchPointer.current) return;
    touchPointer.current = false;
    const index = slotIndexFromPoint(event.clientX);
    const input = event.currentTarget;
    const win = input.ownerDocument.defaultView;
    if (index === null || !win) return;
    // WebKit reports a click after a tap and moves the caret after it
    win.requestAnimationFrame(() => {
      if (input.ownerDocument.activeElement !== input) return;
      selectSlot(Math.min(index, firstEmptyIndex(input.value)));
      syncRef.current();
    });
  };

  // In RTL the slots run right to left, even when the code reads left to right: map the arrow
  // keys to the visual direction.
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
    if (
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      altKey ||
      ctrlKey ||
      metaKey ||
      shiftKey ||
      (key !== 'ArrowLeft' && key !== 'ArrowRight') ||
      !isRtl()
    ) {
      return;
    }
    const input = event.currentTarget;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? start;
    const right = key === 'ArrowRight';
    const index =
      end - start > 1 ? (right ? start : end) : start + (right ? -1 : 1);
    event.preventDefault();
    selectSlot(Math.min(index, firstEmptyIndex(value)));
    sync();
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

  const activeSlot = Math.min(view.start, length - 1);
  const hasRange = view.focused && view.end - view.start > 1;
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
          badgeSpace && 'otp-badge-space',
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
        inputMode={inputModeProp ?? inputMode}
        // Chromium applies the pattern after a formatted paste even when it skips minlength
        pattern={
          patternProp ??
          (minLength && minLength > 0
            ? `${pattern.slice(0, -1)}{${minLength},}`
            : pattern)
        }
        spellCheck={spellCheck}
        value={value}
        onChange={handleChange}
        onCompositionEnd={handleCompositionEnd}
        onPaste={handlePaste}
        onPointerDown={handlePointerDown}
        onPointerCancel={handlePointerCancel}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={withSync(onBlur)}
        onKeyUp={withSync<KeyboardEvent<HTMLInputElement>>(onKeyUp)}
        onSelect={withSync(onSelect)}
      />
      <div
        ref={slotsRef}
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
                  hasRange &&
                    i >= view.start &&
                    i < view.end &&
                    'otp-slot-selected',
                ),
                cssModule,
              )}
            >
              {char
                ? mask
                  ? MASK_CHARACTER
                  : char
                : value
                  ? ''
                  : (placeholder[i] ?? '')}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OtpInput;

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import {
  autoUpdate,
  flip as flipMiddleware,
  offset as offsetMiddleware,
  shift,
  size,
  useFloating,
  type OffsetOptions,
  type Placement,
  type Strategy,
} from '@floating-ui/react-dom';
import { mergeMiddleware, type FloatingMiddleware } from '../FloatingContent';
import { useControllableState, useMergedRef, usePresence } from '../hooks';
import {
  getTarget,
  mapToCssModules,
  resolveContainer,
  type CSSModule,
  type Target,
} from '../utils';
import {
  calendarControls,
  focusCalendarDate,
  formatDates,
  isDateSelectable,
  isSelectionComplete,
  parseInputDate,
  sameDates,
  useFormReset,
  useInheritedTheme,
  useVanillaCalendar,
  type CalendarConfig,
  type DatepickerCalendarOptions,
  type DatepickerDateFormat,
} from './calendar';

export interface DatepickerOwnProps extends DatepickerCalendarOptions {
  /**
   * The trigger element: a text `<input>` (opens on focus/click; in `single` mode typed dates are
   * parsed), or a `<button>` that toggles on click and shows the selection (or
   * `children`/`placeholder` when empty).
   * @default 'input'
   */
  trigger?: 'input' | 'button';
  /** How selected dates are shown: `Intl.DateTimeFormat` options or a formatter. Default: `toLocaleDateString`. */
  dateFormat?: DatepickerDateFormat;
  /** Popup open (controlled). */
  isOpen?: boolean;
  /** Popup initially open (uncontrolled). */
  defaultOpen?: boolean;
  /** Called when the popup opens or closes. */
  onToggle?: (isOpen: boolean) => void;
  /**
   * Open when the input trigger gets focus or a click. `false` keeps typing separate from opening:
   * open with `toggleButton` or ArrowDown.
   * @default true
   */
  showOnFocus?: boolean;
  /**
   * Content (an icon) of a separate calendar button rendered after an `input` trigger, e.g. inside
   * a `FormAdorn`. It toggles the popup, which then focuses the selected date or today; closing
   * returns focus to it.
   */
  toggleButton?: ReactNode;
  /** Props of the `toggleButton` (class `btn-icon` plus `className`; `aria-label` defaults to `'Choose date'`). */
  toggleButtonProps?: ButtonHTMLAttributes<HTMLButtonElement> & {
    ref?: Ref<HTMLButtonElement>;
  };
  /** Content before the selection in a `button` trigger (an icon). */
  icon?: ReactNode;
  /**
   * `button` trigger in `multiple-ranged` mode: shown as the end (`start – rangeEndPlaceholder`)
   * while only the range start is chosen.
   */
  rangeEndPlaceholder?: string;
  /**
   * Message for typed text that isn't a valid, selectable date: the input's validity message
   * (blocks form submission) and, after blur or failed validation, a `.form-text` after the field.
   * @default 'Enter a valid date available in the calendar.'
   */
  invalidDateMessage?: string;
  /** Popup placement against the reference element. @default 'bottom-start' */
  placement?: Placement;
  /** Distance from the reference element (`offset` middleware). @default 4 */
  offset?: OffsetOptions;
  /** Flip to the opposite side when there isn't enough space. @default true */
  flip?: boolean;
  /**
   * Extra Floating UI middleware, run after the defaults (`offset`, `flip`, `shift`, `size`); a
   * same-named one replaces that default in place.
   */
  middleware?: FloatingMiddleware[];
  /** @default 'fixed' */
  strategy?: Strategy;
  /**
   * Portal the popup into this element (`body` inside an open `<dialog>` uses the dialog). Rarely
   * needed: where supported the popup is in the top layer (`popover`).
   */
  container?: Target;
  /** Element the popup is positioned against. Default: the enclosing `.form-adorn`, else the trigger. */
  positionElement?: Target;
  /**
   * Accessible name of the popup dialog. Default: the trigger's label (`aria-labelledby`,
   * `aria-label` or `<label>`), else `'Choose date'`.
   */
  calendarLabel?: string;
  /** Class of the popup (the `role="dialog"` calendar element). */
  popupClassName?: string;
  /** Content of a `button` trigger while nothing is selected. */
  children?: ReactNode;
  /** Trigger class; an `input` trigger also gets `.form-control` (`.form-ghost` with `ghost`). */
  className?: string;
  /** Borderless input trigger for `FormAdorn` (`.form-ghost` instead of `.form-control`). */
  ghost?: boolean;
  cssModule?: CSSModule;
  /** Ref to the trigger element. */
  innerRef?: Ref<HTMLInputElement | HTMLButtonElement>;
}

export type DatepickerProps = DatepickerOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof DatepickerOwnProps | 'type'
  > & { ref?: Ref<HTMLInputElement | HTMLButtonElement> };

const noDates: string[] = [];

// Bootstrap shows one month in popups below 576px.
const NARROW = '(width < 576px)';
const hasMatchMedia = () => typeof window.matchMedia === 'function';
const subscribeNarrow = (onChange: () => void) => {
  if (!hasMatchMedia()) return () => {};
  const query = window.matchMedia(NARROW);
  query.addEventListener?.('change', onChange);
  return () => query.removeEventListener?.('change', onChange);
};
const getNarrow = () => hasMatchMedia() && window.matchMedia(NARROW).matches;
const getServerNarrow = () => false;

const joinText = (nodes: (Element | null | undefined)[]) =>
  nodes
    .map((n) => n?.textContent?.trim())
    .filter(Boolean)
    .join(' ');

/** The trigger's label, as Bootstrap names the popup: `aria-labelledby`, `aria-label`, `<label>`s. */
function fieldLabel(
  el: HTMLInputElement | HTMLButtonElement | null,
): string | undefined {
  if (!el) return undefined;
  const root = el.getRootNode() as Document | ShadowRoot;
  const labelledBy = joinText(
    (el.getAttribute('aria-labelledby') ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((labelId) => root.getElementById?.(labelId))
      .filter((n) => !n?.hasAttribute('data-bs-datepicker-display')),
  );
  return (
    labelledBy ||
    el.getAttribute('aria-label') ||
    joinText([...(el.labels ?? [])]) ||
    undefined
  );
}

interface PopupCalendarProps extends CalendarConfig {
  id: string;
  popupRef: Ref<HTMLDivElement>;
  style: CSSProperties;
  placement: Placement;
  closing: boolean;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * The popup is the Vanilla Calendar Pro element itself (Bootstrap's `[data-vc="calendar"]
 * [data-vc-input]` CSS: card, motion, max sizes), shown in the top layer. Mounted with the popup,
 * so the VCP instance lives exactly as long as it's open (or closing).
 */
function PopupCalendar({
  id,
  popupRef,
  style,
  placement,
  closing,
  onKeyDown,
  ...config
}: PopupCalendarProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, popupRef);
  const { cancelPending } = useVanillaCalendar(ref, {
    ...config,
    role: 'dialog',
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (
      el?.isConnected &&
      typeof el.showPopover === 'function' &&
      !el.matches(':popover-open')
    )
      el.showPopover();
  }, []);

  // Closing restores the committed range, like Bootstrap's hide().
  useEffect(() => {
    if (closing) cancelPending();
  }, [closing, cancelPending]);

  return (
    // Empty: Vanilla Calendar Pro renders into it. Escape/Tab are handled here like on the trigger.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={mergedRef}
      id={id}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a non-modal popover, not a `<dialog>`
      role="dialog"
      aria-label={config.label}
      popover="manual"
      data-vc-input=""
      data-vc-position={placement.startsWith('top') ? 'top' : 'bottom'}
      data-bs-placement={placement}
      data-vc-calendar-hidden={closing ? '' : undefined}
      data-vc-calendar-closing={closing ? '' : undefined}
      data-bs-theme={config.theme}
      inert={closing}
      style={style}
      onKeyDown={onKeyDown}
    />
  );
}

/**
 * Date picker: an input (or button) with a Vanilla Calendar Pro popup, styled by Bootstrap's
 * `[data-vc]` CSS and positioned with Floating UI. Values are ISO `YYYY-MM-DD` strings; the input
 * shows them in the `locale`, and `name` submits them as ISO.
 * Import from `@conventioncatcorp/reactstrap/datepicker` (needs the `vanilla-calendar-pro` peer).
 */
function Datepicker({
  value: valueProp,
  defaultValue = noDates,
  onChange,
  selectionMode = 'single',
  min,
  max,
  firstWeekday = 1,
  locale = 'default',
  displayMonthsCount = 1,
  theme,
  name,
  rangeEndMessage = 'Choose an end date.',
  vcpOptions,
  trigger = 'input',
  dateFormat,
  isOpen: isOpenProp,
  defaultOpen = false,
  onToggle,
  showOnFocus = true,
  toggleButton,
  toggleButtonProps,
  icon,
  rangeEndPlaceholder,
  invalidDateMessage = 'Enter a valid date available in the calendar.',
  placement = 'bottom-start',
  offset = 4,
  flip = true,
  middleware = [],
  strategy = 'fixed',
  container,
  positionElement,
  calendarLabel,
  popupClassName,
  children,
  className,
  ghost,
  cssModule,
  innerRef,
  ref,
  id,
  disabled,
  readOnly,
  form,
  placeholder,
  onFocus,
  onBlur,
  onClick,
  onKeyDown,
  onInvalid,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ...attrs
}: DatepickerProps) {
  const [value, setValue] = useControllableState(
    valueProp,
    defaultValue,
    onChange,
  );
  const [initialValue] = useState(value);
  const [isOpen, setOpen] = useControllableState(
    isOpenProp,
    defaultOpen,
    onToggle,
  );
  const baseId = useId();
  const popupId = `${baseId}-calendar`;
  const errorId = `${baseId}-error`;

  const triggerRef = useRef<HTMLInputElement | HTMLButtonElement | null>(null);
  const mergedRef = useMergedRef(triggerRef, innerRef ?? ref);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const toggleMergedRef = useMergedRef(toggleRef, toggleButtonProps?.ref);
  const hiddenRef = useRef<HTMLInputElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  // Focus moved back to an input trigger by us must not reopen the popup.
  const suppressFocusOpen = useRef(false);
  // Where closing returns focus: the trigger, or the toggle button that opened the popup.
  const returnFocusRef = useRef<HTMLElement | null>(null);
  // Opened from a button: focus the selected date (or today) once the calendar exists.
  const focusOnOpen = useRef(false);

  const { mounted, closing } = usePresence(isOpen, popupRef);
  const calendarTheme = useInheritedTheme(triggerRef, theme, mounted);
  const narrow = useSyncExternalStore(
    subscribeNarrow,
    getNarrow,
    getServerNarrow,
  );

  // Typed text, shown while it still describes the value (`forValue`).
  const [typed, setTyped] = useState<{
    text: string;
    forValue: string[];
  } | null>(null);
  const [showError, setShowError] = useState(false);
  const [pendingDates, setPendingDates] = useState<string[] | null>(null);
  const [autoLabel, setAutoLabel] = useState<string>();

  const [reference, setReference] = useState<Element | null>(null);
  // The reference isn't the trigger (e.g. a `.form-adorn`): the error goes after it.
  const [errorOutside, setErrorOutside] = useState(false);
  useLayoutEffect(() => {
    const el = triggerRef.current;
    const next =
      (positionElement && getTarget(positionElement)) ||
      el?.closest('.form-adorn') ||
      el;
    setReference(next);
    setErrorOutside(!!next && next !== el);
  }, [positionElement]);

  useLayoutEffect(() => {
    if (isOpen) setAutoLabel(fieldLabel(triggerRef.current));
  }, [isOpen]);

  const floating = useFloating({
    elements: { reference: mounted ? reference : null },
    placement,
    strategy,
    // `left`/`top`: the CSS motion owns `transform`.
    transform: false,
    middleware: mergeMiddleware(
      [
        ['offset', offsetMiddleware(offset)],
        ['flip', flip && flipMiddleware({ padding: 8 })],
        ['shift', shift({ padding: 8, crossAxis: true })],
        [
          'size',
          size({
            padding: 8,
            apply({ availableWidth, availableHeight, elements }) {
              Object.assign(elements.floating.style, {
                maxInlineSize: `${Math.max(0, availableWidth)}px`,
                maxBlockSize: `${Math.max(0, availableHeight)}px`,
              });
            },
          }),
        ],
      ],
      middleware,
    ),
    whileElementsMounted: autoUpdate,
  });
  const { setFloating } = floating.refs;
  const popupMergedRef = useMergedRef(popupRef, setFloating);

  const open = (source: 'input' | 'button' | 'toggle') => {
    if (disabled || isOpen) return;
    returnFocusRef.current =
      source === 'toggle' ? toggleRef.current : triggerRef.current;
    focusOnOpen.current = source !== 'input';
    setOpen(true);
  };
  const close = useCallback(
    (returnFocus: boolean) => {
      if (returnFocus) {
        const target = returnFocusRef.current?.isConnected
          ? returnFocusRef.current
          : triggerRef.current;
        suppressFocusOpen.current = true;
        target?.focus();
        suppressFocusOpen.current = false;
      }
      setOpen(false);
    },
    [setOpen],
  );

  useEffect(() => {
    if (isOpen && focusOnOpen.current) {
      focusOnOpen.current = false;
      focusCalendarDate(popupRef.current);
    }
  }, [isOpen]);

  // Close on presses/focus outside the trigger, toggle, popup and reference element, and with an
  // enclosing `<dialog>`.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onOutside = ({ target }: Event) => {
      const inside =
        target instanceof Node &&
        [
          triggerRef.current,
          toggleRef.current,
          popupRef.current,
          reference,
        ].some((el) => el?.contains(target));
      if (!inside) close(false);
    };
    const onDialogClose = () => close(false);
    const dialog = triggerRef.current?.closest('dialog');
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    dialog?.addEventListener('close', onDialogClose);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
      dialog?.removeEventListener('close', onDialogClose);
    };
  }, [isOpen, reference, close]);

  const onSelect = (dates: string[]) => {
    setTyped(null);
    setShowError(false);
    setValue(dates);
    if (isSelectionComplete(dates, selectionMode))
      close(!!popupRef.current?.contains(document.activeElement));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const fromPopup = e.currentTarget === popupRef.current;
    if (!isOpen) {
      if (
        e.key === 'ArrowDown' &&
        trigger === 'input' &&
        e.currentTarget === triggerRef.current
      ) {
        e.preventDefault();
        open('input');
      }
      return;
    }
    if (e.key === 'Escape') {
      // Don't let an enclosing `<dialog>` close too.
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }
    const popup = popupRef.current;
    if (e.key !== 'Tab' || !popup) return;
    const controls = calendarControls(popup);
    if (!fromPopup) {
      // Tab enters the calendar wherever it is in the DOM.
      if (!e.shiftKey && controls[0]) {
        e.preventDefault();
        controls[0].focus();
      } else close(false);
      return;
    }
    // Leaving the calendar: back to the opening control, then on past it (Shift: stay on it).
    if (e.target === (e.shiftKey ? controls[0] : controls.at(-1))) {
      close(true);
      if (e.shiftKey) e.preventDefault();
    }
  };

  // Typed input (single mode): ISO or the numeric locale format, if selectable.
  const editable = trigger === 'input' && selectionMode === 'single';
  const formatted = formatDates(value, selectionMode, dateFormat, locale);
  const text =
    editable && typed && sameDates(typed.forValue, value)
      ? typed.text
      : formatted;
  const invalid = editable && text.trim() !== '' && value.length === 0;
  const errorVisible = showError && invalid;

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const iso = parseInputDate(raw, dateFormat, locale);
    const dates =
      iso &&
      isDateSelectable(iso, {
        selectionMode,
        min,
        max,
        firstWeekday,
        locale,
        displayMonthsCount: 1,
        vcpOptions,
      })
        ? [iso]
        : [];
    setTyped({ text: raw, forValue: dates });
    if (!raw.trim() || dates.length) setShowError(false);
    if (!sameDates(dates, value)) setValue(dates);
  };

  // The validity message blocks submission; an application's own custom error is kept.
  const validityMessage = useRef('');
  useLayoutEffect(() => {
    const input = triggerRef.current;
    if (!(input instanceof HTMLInputElement)) return;
    const message = invalid ? invalidDateMessage : '';
    if (
      !input.validity.customError ||
      input.validationMessage === validityMessage.current
    )
      input.setCustomValidity(message);
    validityMessage.current = message;
  }, [invalid, invalidDateMessage]);

  useFormReset(
    () =>
      trigger === 'input' || name
        ? (hiddenRef.current ?? triggerRef.current)?.form
        : null,
    () => {
      setTyped(null);
      setShowError(false);
      if (!sameDates(value, initialValue)) setValue(initialValue);
    },
    [trigger, name, form],
  );

  // The error goes after the reference element (e.g. after a `.form-adorn`, not inside it), in a
  // `display: contents` host.
  const [errorHost] = useState(() => {
    if (typeof document === 'undefined') return null;
    const host = document.createElement('div');
    host.style.display = 'contents';
    return host;
  });
  useLayoutEffect(() => {
    if (!errorVisible || !errorOutside || !reference || !errorHost)
      return undefined;
    reference.after(errorHost);
    return () => errorHost.remove();
  }, [errorVisible, errorOutside, reference, errorHost]);

  const triggerProps = {
    ...attrs,
    id,
    ref: mergedRef,
    disabled,
    'data-bs-toggle': 'datepicker',
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? popupId : undefined,
    'aria-invalid': errorVisible || ariaInvalid,
    'aria-describedby':
      classNames(ariaDescribedBy, errorVisible && errorId) || undefined,
    onBlur: (e: FocusEvent<HTMLInputElement & HTMLButtonElement>) => {
      onBlur?.(e);
      if (invalid) setShowError(true);
    },
    onKeyDown: (e: KeyboardEvent<HTMLInputElement & HTMLButtonElement>) => {
      onKeyDown?.(e);
      if (!e.defaultPrevented) handleKeyDown(e);
    },
  };

  const shownPending = isOpen ? pendingDates : null;
  let display = shownPending
    ? formatDates(shownPending, selectionMode, dateFormat, locale)
    : formatted;
  if (shownPending && rangeEndPlaceholder)
    display = `${display} – ${rangeEndPlaceholder}`;

  const triggerEl =
    trigger === 'button' ? (
      <button
        {...(triggerProps as ButtonHTMLAttributes<HTMLButtonElement>)}
        type="button"
        ref={mergedRef}
        form={form}
        data-bs-selection-mode={selectionMode}
        className={mapToCssModules(className, cssModule) || undefined}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e as unknown as MouseEvent<HTMLInputElement>);
          if (e.defaultPrevented) return;
          if (isOpen) close(false);
          else open('button');
        }}
      >
        {icon}
        <span data-bs-datepicker-display="">
          {display || children || placeholder}
        </span>
      </button>
    ) : (
      <input
        type="text"
        autoComplete="off"
        {...triggerProps}
        ref={mergedRef}
        form={form}
        readOnly={readOnly || !editable}
        placeholder={placeholder}
        value={text}
        onChange={handleInput}
        className={mapToCssModules(
          classNames(className, ghost ? 'form-ghost' : 'form-control'),
          cssModule,
        )}
        onFocus={(e: FocusEvent<HTMLInputElement>) => {
          onFocus?.(e);
          if (!suppressFocusOpen.current && showOnFocus) open('input');
        }}
        onClick={(e: MouseEvent<HTMLInputElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented && showOnFocus) open('input');
        }}
        onInvalid={(e: FormEvent<HTMLInputElement>) => {
          onInvalid?.(e);
          if (invalid) setShowError(true);
        }}
      />
    );

  const hasToggle =
    trigger === 'input' &&
    toggleButton !== undefined &&
    toggleButton !== null &&
    toggleButton !== false;
  const toggleEl = hasToggle && (
    <button
      type="button"
      aria-label="Choose date"
      {...toggleButtonProps}
      ref={toggleMergedRef}
      className={mapToCssModules(
        classNames('btn-icon', toggleButtonProps?.className),
        cssModule,
      )}
      disabled={disabled || toggleButtonProps?.disabled}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={isOpen ? popupId : undefined}
      onClick={(e) => {
        toggleButtonProps?.onClick?.(e);
        if (e.defaultPrevented) return;
        if (isOpen) close(false);
        else open('toggle');
      }}
      onKeyDown={(e) => {
        toggleButtonProps?.onKeyDown?.(e);
        if (!e.defaultPrevented) handleKeyDown(e);
      }}
    >
      {toggleButton}
    </button>
  );

  const errorEl = errorVisible && (
    <div
      id={errorId}
      className={mapToCssModules('form-text fg-danger', cssModule)}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a block `.form-text`, as Bootstrap renders it
      role="status"
    >
      {invalidDateMessage}
    </div>
  );

  let popup: ReactNode = null;
  if (mounted) {
    popup = (
      <PopupCalendar
        id={popupId}
        popupRef={popupMergedRef}
        style={floating.floatingStyles}
        placement={floating.placement}
        closing={closing}
        onKeyDown={handleKeyDown}
        label={calendarLabel ?? autoLabel ?? 'Choose date'}
        className={mapToCssModules(popupClassName, cssModule) || undefined}
        value={value}
        onSelect={onSelect}
        onPendingChange={setPendingDates}
        selectionMode={selectionMode}
        min={min}
        max={max}
        firstWeekday={firstWeekday}
        locale={locale}
        displayMonthsCount={narrow ? 1 : displayMonthsCount}
        theme={calendarTheme}
        vcpOptions={vcpOptions}
      />
    );
    const target = container ? getTarget(container) : null;
    if (target)
      popup = createPortal(popup, resolveContainer(target, reference));
  }

  let errorNode: ReactNode = errorEl;
  if (errorEl && errorOutside)
    errorNode = errorHost ? createPortal(errorEl, errorHost) : null;

  return (
    <>
      {triggerEl}
      {toggleEl}
      {name && (
        <input
          ref={hiddenRef}
          type="hidden"
          name={name}
          form={form}
          value={value.join(',')}
          disabled={disabled}
        />
      )}
      {selectionMode === 'multiple-ranged' && (
        <output className={mapToCssModules('visually-hidden', cssModule)}>
          {shownPending ? rangeEndMessage : ''}
        </output>
      )}
      {popup}
      {errorNode}
    </>
  );
}

export default Datepicker;

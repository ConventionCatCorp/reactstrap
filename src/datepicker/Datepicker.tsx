import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type FocusEvent,
  type ButtonHTMLAttributes,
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
  useFloating,
  type OffsetOptions,
  type Placement,
  type Strategy,
} from '@floating-ui/react-dom';
import { mergeMiddleware, type FloatingMiddleware } from '../FloatingContent';
import { useControllableState, useMergedRef } from '../hooks';
import {
  getTarget,
  mapToCssModules,
  resolveContainer,
  type CSSModule,
  type Target,
} from '../utils';
import {
  formatDates,
  isSelectionComplete,
  useInheritedTheme,
  useVanillaCalendar,
  type CalendarConfig,
  type DatepickerCalendarOptions,
  type DatepickerDateFormat,
} from './calendar';

/** Delay between a completed selection and closing, as in Bootstrap's plugin. */
const HIDE_DELAY = 100;

export interface DatepickerOwnProps extends DatepickerCalendarOptions {
  /**
   * The trigger element: an `<input>` that opens on focus/click, or a `<button>` that toggles on
   * click and shows the selection (or `children`/`placeholder` when empty).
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
  /** Popup placement against the reference element. @default 'bottom-start' */
  placement?: Placement;
  /** Distance from the reference element (`offset` middleware). @default 4 */
  offset?: OffsetOptions;
  /** Flip to the opposite side when there isn't enough space. @default true */
  flip?: boolean;
  /**
   * Extra Floating UI middleware, run after the defaults (`offset`, `flip`, `shift`); a same-named
   * one replaces that default in place.
   */
  middleware?: FloatingMiddleware[];
  strategy?: Strategy;
  /** Portal the popup into this element (`body` inside an open `<dialog>` uses the dialog). */
  container?: Target;
  /** Element the popup is positioned against. Default: the enclosing `.form-adorn`, else the trigger. */
  positionElement?: Target;
  /** Accessible name of the popup dialog. @default 'Choose date' */
  calendarLabel?: string;
  /** Class of the popup wrapper (the `role="dialog"` element around the calendar). */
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

type PopupCalendarProps = Omit<CalendarConfig, 'theme'> & {
  theme: string | undefined;
};

/** Mounted with the popup, so the VCP instance lives exactly as long as it's open. */
function PopupCalendar({ theme, ...config }: PopupCalendarProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  useVanillaCalendar(ref, { ...config, theme });
  // `data-vc-input` gives the popup card styling; `position` overrides its `absolute`, which the
  // floating wrapper took over. Empty: Vanilla Calendar Pro renders into it.
  return (
    <div
      ref={ref}
      data-vc-input=""
      data-bs-theme={theme}
      style={{ position: 'relative' }}
    />
  );
}

/**
 * Date picker: an input (or button) with a Vanilla Calendar Pro popup, styled by Bootstrap's
 * `[data-vc]` CSS and positioned with Floating UI. Values are ISO `YYYY-MM-DD` strings.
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
  vcpOptions,
  trigger = 'input',
  dateFormat,
  isOpen: isOpenProp,
  defaultOpen = false,
  onToggle,
  placement = 'bottom-start',
  offset = 4,
  flip = true,
  middleware = [],
  strategy,
  container,
  positionElement,
  calendarLabel = 'Choose date',
  popupClassName,
  children,
  className,
  ghost,
  cssModule,
  innerRef,
  ref,
  id,
  disabled,
  placeholder,
  onFocus,
  onClick,
  onKeyDown,
  ...attrs
}: DatepickerProps) {
  const [value, setValue] = useControllableState(
    valueProp,
    defaultValue,
    onChange,
  );
  const [isOpen, setOpen] = useControllableState(
    isOpenProp,
    defaultOpen,
    onToggle,
  );
  const popupId = `${useId()}-calendar`;

  const triggerRef = useRef<HTMLInputElement | HTMLButtonElement | null>(null);
  const mergedRef = useMergedRef(triggerRef, innerRef ?? ref);
  const popupRef = useRef<HTMLDivElement | null>(null);
  // Focus moved back to an input trigger by us must not reopen the popup.
  const suppressFocusOpen = useRef(false);
  const calendarTheme = useInheritedTheme(triggerRef, theme, isOpen);

  const [reference, setReference] = useState<Element | null>(null);
  useLayoutEffect(() => {
    const el = triggerRef.current;
    setReference(
      (positionElement && getTarget(positionElement)) ||
        el?.closest('.form-adorn') ||
        el,
    );
  }, [positionElement]);

  const floating = useFloating({
    elements: { reference: isOpen ? reference : null },
    placement,
    strategy,
    middleware: mergeMiddleware(
      [
        ['offset', offsetMiddleware(offset)],
        ['flip', flip && flipMiddleware()],
        ['shift', shift()],
      ],
      middleware,
    ),
    whileElementsMounted: autoUpdate,
  });
  const { setFloating } = floating.refs;
  const popupMergedRef = useMergedRef(popupRef, setFloating);

  const open = () => {
    if (!disabled && !isOpen) setOpen(true);
  };
  const close = useCallback(
    (returnFocus: boolean) => {
      if (returnFocus) {
        suppressFocusOpen.current = true;
        triggerRef.current?.focus();
        suppressFocusOpen.current = false;
      }
      setOpen(false);
    },
    [setOpen],
  );

  // Close on presses/focus outside the trigger, the popup and the reference element.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onOutside = ({ target }: Event) => {
      const inside =
        target instanceof Node &&
        [triggerRef.current, popupRef.current, reference].some((el) =>
          el?.contains(target),
        );
      if (!inside) close(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [isOpen, reference, close]);

  // Auto-close after a completed selection.
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(hideTimer.current), []);
  useEffect(() => {
    if (!isOpen) clearTimeout(hideTimer.current);
  }, [isOpen]);

  const onSelect = (dates: string[]) => {
    setValue(dates);
    if (!isSelectionComplete(dates, selectionMode)) return;
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      const focusInside = popupRef.current?.contains(document.activeElement);
      close(!!focusInside);
    }, HIDE_DELAY);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape' && isOpen) {
      // Don't let an enclosing `<dialog>` close too.
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === 'ArrowDown' && trigger === 'input' && !isOpen) {
      e.preventDefault();
      open();
    }
  };

  const formatted = formatDates(value, selectionMode, dateFormat, locale);
  const triggerProps = {
    ...attrs,
    id,
    ref: mergedRef,
    disabled,
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? popupId : undefined,
    onKeyDown: (e: KeyboardEvent<HTMLInputElement & HTMLButtonElement>) => {
      onKeyDown?.(e);
      if (!e.defaultPrevented) handleKeyDown(e);
    },
  };

  const triggerEl =
    trigger === 'button' ? (
      <button
        {...(triggerProps as ButtonHTMLAttributes<HTMLButtonElement>)}
        type="button"
        ref={mergedRef}
        className={mapToCssModules(className, cssModule) || undefined}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e as unknown as MouseEvent<HTMLInputElement>);
          if (e.defaultPrevented) return;
          if (isOpen) close(false);
          else open();
        }}
      >
        {formatted || children || placeholder}
      </button>
    ) : (
      <input
        type="text"
        autoComplete="off"
        {...triggerProps}
        ref={mergedRef}
        readOnly
        placeholder={placeholder}
        value={formatted}
        className={mapToCssModules(
          classNames(className, ghost ? 'form-ghost' : 'form-control'),
          cssModule,
        )}
        onFocus={(e: FocusEvent<HTMLInputElement>) => {
          onFocus?.(e);
          if (!suppressFocusOpen.current) open();
        }}
        onClick={(e: MouseEvent<HTMLInputElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) open();
        }}
      />
    );

  let popup: ReactNode = null;
  if (isOpen) {
    popup = (
      // A non-modal popup, not a `<dialog>`: UA dialog styles and top-layer semantics don't fit a
      // floating calendar. Escape is handled on it like on the trigger.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
      <div
        id={popupId}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        role="dialog"
        aria-label={calendarLabel}
        ref={popupMergedRef}
        className={mapToCssModules(popupClassName, cssModule) || undefined}
        style={{ ...floating.floatingStyles, zIndex: 'var(--bs-z-menu)' }}
        data-bs-placement={floating.placement}
        onKeyDown={handleKeyDown}
      >
        <PopupCalendar
          value={value}
          onSelect={onSelect}
          selectionMode={selectionMode}
          min={min}
          max={max}
          firstWeekday={firstWeekday}
          locale={locale}
          displayMonthsCount={displayMonthsCount}
          theme={calendarTheme}
          vcpOptions={vcpOptions}
        />
      </div>
    );
    const target = container ? getTarget(container) : null;
    if (target)
      popup = createPortal(popup, resolveContainer(target, reference));
  }

  return (
    <>
      {triggerEl}
      {name && (
        <input
          type="hidden"
          name={name}
          value={value.join(',')}
          disabled={disabled}
        />
      )}
      {popup}
    </>
  );
}

export default Datepicker;

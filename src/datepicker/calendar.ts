import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type RefObject,
} from 'react';
import classNames from 'classnames';
import {
  Calendar,
  months,
  type DateAny,
  type DateMode,
  type MonthsCount,
  type Options,
  type Range,
  type Reset,
  type WeekDayID,
} from 'vanilla-calendar-pro';

/** `single` date, `multiple` dates, or a `multiple-ranged` start/end pair. */
export type DatepickerSelectionMode = DateMode;

/** `data-bs-theme` for the calendar; `auto` follows the OS. */
export type DatepickerTheme = 'light' | 'dark' | 'auto' | (string & {});

/** `Intl.DateTimeFormat` options, or a formatter receiving the local date and the `locale` prop. */
export type DatepickerDateFormat =
  | Intl.DateTimeFormatOptions
  | ((date: Date, locale: string | undefined) => string);

/** Calendar props shared by `Datepicker` and `DatepickerCalendar`. */
export interface DatepickerCalendarOptions {
  /** Selected dates as ISO `YYYY-MM-DD` strings (controlled). A range is its `[start, end]`. */
  value?: string[];
  /** Initially selected dates (uncontrolled). */
  defaultValue?: string[];
  /**
   * Called with the new selection (ISO `YYYY-MM-DD` strings) on every change. A range reports
   * completed (or cleared) ranges only, not its start alone.
   */
  onChange?: (dates: string[]) => void;
  /** @default 'single' */
  selectionMode?: DatepickerSelectionMode;
  /** Earliest selectable date (`YYYY-MM-DD`, `Date`, timestamp or `'today'`). */
  min?: DateAny;
  /** Latest selectable date (`YYYY-MM-DD`, `Date`, timestamp or `'today'`). */
  max?: DateAny;
  /** First day of the week, 0 = Sunday. @default 1 */
  firstWeekday?: WeekDayID;
  /**
   * BCP 47 locale for formatting dates and, unless `vcpOptions.locale` is set, the calendar's
   * month/weekday names; `'default'` uses the browser's. @default 'default'
   */
  locale?: string;
  /** Months shown side by side. @default 1 */
  displayMonthsCount?: MonthsCount;
  /**
   * `data-bs-theme` of the calendar. Defaults to the nearest ancestor's `data-bs-theme` (needed even
   * when not portaled: the calendar's own `color-scheme` would otherwise follow the OS).
   */
  theme?: DatepickerTheme;
  /**
   * Renders a hidden input with this name, holding the comma-joined ISO dates. A native reset of
   * its form restores the initial selection.
   */
  name?: string;
  /**
   * Screen reader announcement (a `role="status"` region) after choosing a range start.
   * @default 'Choose an end date.'
   */
  rangeEndMessage?: string;
  /**
   * Passed through to Vanilla Calendar Pro (`new Calendar(el, options)`); the props above win,
   * except `locale`, which sets the calendar labels (a locale string or VCP's
   * `{ months, weekdays }` object) while the `locale` prop keeps formatting dates.
   * Memoize it: a new object re-applies the options. `extensions` are read once, on creation.
   */
  vcpOptions?: Options;
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Local `Date` of a `YYYY-MM-DD` string (not UTC, unlike `new Date(iso)`); `null` unless a real date. */
export function parseIsoDate(iso: string): Date | null {
  const m = ISO_DATE.exec(iso);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month, day);
  return date.getFullYear() === year &&
    date.getMonth() === month &&
    date.getDate() === day
    ? date
    : null;
}

export function toIso(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** `Date`s and timestamps as `YYYY-MM-DD`, so a fresh `new Date()` each render isn't a change. */
function normalizeDate(date: DateAny | undefined): DateAny | undefined {
  if (date instanceof Date) return toIso(date) as DateAny;
  if (typeof date === 'number') return toIso(new Date(date)) as DateAny;
  return date;
}

const localeArg = (locale: string | undefined) =>
  !locale || locale === 'default' ? undefined : locale;

export function formatDate(
  iso: string,
  dateFormat: DatepickerDateFormat | undefined,
  locale: string | undefined,
): string {
  const date = parseIsoDate(iso) ?? new Date(Number.NaN);
  const loc = localeArg(locale);
  if (typeof dateFormat === 'function') return dateFormat(date, loc);
  if (dateFormat) return new Intl.DateTimeFormat(loc, dateFormat).format(date);
  return date.toLocaleDateString(loc);
}

/** Dates for display: multiple joined with `, `, a range as `start – end`. */
export function formatDates(
  dates: readonly string[],
  mode: DatepickerSelectionMode,
  dateFormat: DatepickerDateFormat | undefined,
  locale: string | undefined,
): string {
  const parts = dates.map((d) => formatDate(d, dateFormat, locale));
  return parts.join(mode === 'multiple-ranged' ? ' – ' : ', ');
}

/**
 * ISO date of typed text: an ISO date, or three numbers in the order of the `dateFormat`/`locale`
 * format, with a four-digit year, that format back to the same text (Intl isn't a parser).
 * With a formatter function only ISO input is accepted.
 */
export function parseInputDate(
  text: string,
  dateFormat: DatepickerDateFormat | undefined,
  locale: string | undefined,
): string | null {
  const value = text.trim();
  const iso = parseIsoDate(value);
  if (iso) return toIso(iso);
  if (/^\d{4}-/.test(value) || typeof dateFormat === 'function') return null;
  const numbers = value.match(/\d+/g);
  const order = new Intl.DateTimeFormat(localeArg(locale), dateFormat)
    .formatToParts(new Date(2000, 0, 1))
    .map((p) => p.type)
    .filter((t) => t === 'year' || t === 'month' || t === 'day');
  if (numbers?.length !== 3 || order.length !== 3) return null;
  const parts: Record<string, string> = {};
  order.forEach((type, i) => {
    parts[type] = numbers[i] ?? '';
  });
  const { year = '', month = '', day = '' } = parts;
  if (year.length !== 4) return null;
  const candidate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  return parseIsoDate(candidate) &&
    formatDate(candidate, dateFormat, locale) === value
    ? candidate
    : null;
}

/** The selection is done: one date (`single`) or both range ends (`multiple-ranged`). */
export function isSelectionComplete(
  dates: readonly string[],
  mode: DatepickerSelectionMode,
): boolean {
  if (mode === 'single') return dates.length > 0;
  if (mode === 'multiple-ranged') return dates.length >= 2;
  return false;
}

export const sameDates = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((d, i) => d === b[i]);

/** Theme attribute value for VCP's `selectedTheme`. */
const vcpTheme = (theme: string | null | undefined) =>
  !theme || theme === 'auto' ? 'system' : theme;

/**
 * `theme`, else the `data-bs-theme` of the nearest ancestor of `anchor` (kept current with a
 * MutationObserver, like Bootstrap's plugin).
 */
export function useInheritedTheme(
  anchor: RefObject<Element | null>,
  theme: string | undefined,
  active = true,
): string | undefined {
  const [inherited, setInherited] = useState<string | undefined>();
  useLayoutEffect(() => {
    if (theme || !active) return undefined;
    const ancestor = anchor.current?.closest('[data-bs-theme]');
    const read = () =>
      setInherited(ancestor?.getAttribute('data-bs-theme') ?? undefined);
    read();
    if (!ancestor) return undefined;
    const observer = new MutationObserver(read);
    observer.observe(ancestor, {
      attributes: true,
      attributeFilter: ['data-bs-theme'],
    });
    return () => observer.disconnect();
  }, [anchor, theme, active]);
  return theme ?? inherited;
}

/**
 * Calls `onReset` after a native reset of `getForm()`'s form. Checked a tick later, so a canceled
 * (`preventDefault`) reset changes nothing, without canceling an earlier completed one.
 */
export function useFormReset(
  getForm: () => HTMLFormElement | null | undefined,
  onReset: () => void,
  deps: readonly unknown[],
): void {
  const latest = useRef({ getForm, onReset });
  useLayoutEffect(() => {
    latest.current = { getForm, onReset };
  });
  useEffect(() => {
    const form = latest.current.getForm();
    if (!form) return undefined;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const handle = (event: Event) => {
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!event.defaultPrevented && event.target === form)
          latest.current.onReset();
      }, 0);
      timers.add(timer);
    };
    form.addEventListener('reset', handle);
    return () => {
      form.removeEventListener('reset', handle);
      for (const t of timers) clearTimeout(t);
    };
    // oxlint-disable-next-line react/exhaustive-deps -- the caller's form-affecting props
  }, deps);
}

/** Inputs of the Vanilla Calendar Pro options (shared by the rendered calendar and the probe). */
export interface CalendarOptionsInput {
  selectionMode: DatepickerSelectionMode;
  min?: DateAny;
  max?: DateAny;
  firstWeekday: WeekDayID;
  locale: string;
  displayMonthsCount: MonthsCount;
  theme?: string;
  vcpOptions?: Options;
}

function calendarOptions(input: CalendarOptionsInput): Options {
  const {
    selectionMode,
    firstWeekday,
    locale,
    displayMonthsCount,
    theme,
    vcpOptions,
  } = input;
  return {
    ...vcpOptions,
    firstWeekday,
    locale: vcpOptions?.locale ?? locale,
    selectionDatesMode: selectionMode,
    displayMonthsCount,
    type: displayMonthsCount > 1 ? 'multiple' : 'default',
    selectedTheme: vcpTheme(theme),
    themeAttrDetect: '[data-bs-theme]',
    // VCP keeps old values for `undefined`; restore its defaults explicitly.
    dateMin: normalizeDate(input.min) ?? vcpOptions?.dateMin ?? '1970-01-01',
    dateMax: normalizeDate(input.max) ?? vcpOptions?.dateMax ?? '2470-12-31',
  };
}

/** Bootstrap's set: `months` powers `displayMonthsCount` and the month/year views. */
const withMonths = (options: Options) => [
  months,
  ...(options.extensions ?? []).filter((x) => x.name !== 'months'),
];

/** The enabled date button of `iso` in its own month, if rendered. */
const findDay = (root: ParentNode | null | undefined, iso: string) =>
  root?.querySelector<HTMLButtonElement>(
    `[data-vc-date="${iso}"][data-vc-date-month="current"] [data-vc-date-btn]:not(:disabled)`,
  ) ?? null;

/**
 * Whether the calendar lets the user pick `iso` (`min`/`max`, and `vcpOptions` such as
 * `disableDates` or `disableWeekdays`): renders a detached calendar on its month and asks it.
 */
export function isDateSelectable(
  iso: string,
  input: CalendarOptionsInput,
): boolean {
  const date = parseIsoDate(iso);
  if (!date) return false;
  const {
    onClickDate: _,
    onInit: __,
    onUpdate: ___,
    onDestroy: ____,
    ...options
  } = calendarOptions({ ...input, displayMonthsCount: 1, theme: 'light' });
  const cal = new Calendar(document.createElement('div'), {
    ...options,
    extensions: withMonths(options),
    selectedDates: [],
    selectedMonth: date.getMonth() as Range<12>,
    selectedYear: date.getFullYear(),
  });
  cal.init();
  const ok = !!findDay(cal.context.mainElement, iso);
  cal.destroy();
  return ok;
}

const isShown = (el: Element) =>
  !el.closest('[data-vc-ghost]') && (el.checkVisibility?.() ?? true);

/** Focus the selected date, else today, else the focusable date, else any button (Bootstrap's order). */
export function focusCalendarDate(root: HTMLElement | null): void {
  for (const selector of [
    '[data-vc-date-selected] [data-vc-date-btn]',
    '[data-vc-date-today] [data-vc-date-btn]',
    '[data-vc-date-btn][tabindex="0"]',
    'button',
  ]) {
    const control = [
      ...(root?.querySelectorAll<HTMLButtonElement>(selector) ?? []),
    ].find((el) => !el.disabled && isShown(el));
    if (control) {
      control.focus();
      return;
    }
  }
}

/** Keyboard-focusable controls of the calendar, in order. */
export function calendarControls(root: HTMLElement): HTMLElement[] {
  return [
    ...root.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]',
    ),
  ].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && isShown(el));
}

/** Make `day` the grid's roving tab stop and focus it. */
function focusDay(day: HTMLElement) {
  day
    .closest('[role="grid"]')
    ?.querySelectorAll<HTMLElement>('[data-vc-date-btn][tabindex="0"]')
    .forEach((el) => {
      el.tabIndex = -1;
    });
  day.tabIndex = 0;
  day.focus();
}

/**
 * Bootstrap's date grid keys on top of VCP's in-month arrows: arrows cross month edges, Home/End
 * go to the start/end of the week, PageUp/PageDown move by month (with Shift by year). Disabled
 * days are skipped. `true` when handled.
 */
function navigateDates(
  cal: Calendar,
  event: KeyboardEvent,
  firstWeekday: number,
): boolean {
  const { target, key } = event;
  if (
    !(target instanceof HTMLElement) ||
    !target.matches('[data-vc-date-btn]') ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return false;
  const day = target.closest<HTMLElement>('[data-vc-date]');
  const date = parseIsoDate(day?.dataset.vcDate ?? '');
  if (!date) return false;
  const page = key === 'PageUp' || key === 'PageDown';
  const week = key === 'Home' || key === 'End';
  if (!page && !week && !key.startsWith('Arrow')) return false;

  const currentMonth = date.getMonth();
  let direction: number;
  if (page) {
    direction = key === 'PageUp' ? -1 : 1;
    const dayOfMonth = date.getDate();
    date.setDate(1);
    date.setMonth(currentMonth + (event.shiftKey ? 12 : 1) * direction);
    const monthEnd = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0,
    ).getDate();
    date.setDate(Math.min(dayOfMonth, monthEnd));
  } else if (week) {
    const weekday = (date.getDay() - firstWeekday + 7) % 7;
    date.setDate(date.getDate() + (key === 'Home' ? -weekday : 6 - weekday));
    direction = key === 'Home' ? 1 : -1;
  } else {
    const rtl = getComputedStyle(cal.context.mainElement).direction === 'rtl';
    const steps: Record<string, number> = {
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const step = steps[key];
    if (!step) return false;
    date.setDate(date.getDate() + step);
    // Within the month: VCP's own arrows handle it.
    if (
      date.getMonth() === currentMonth &&
      day?.dataset.vcDateMonth === 'current'
    )
      return false;
    direction = Math.sign(step);
  }

  const root = cal.context.mainElement;
  const { displayDateMin, displayDateMax } = cal.context;
  let iso = toIso(date);
  if (iso < displayDateMin) iso = displayDateMin;
  else if (iso > displayDateMax) iso = displayDateMax;
  const dest = parseIsoDate(iso) ?? date;
  const month = dest.getMonth();
  if (
    !findDay(root, iso) &&
    (month !== cal.context.selectedMonth ||
      dest.getFullYear() !== cal.context.selectedYear)
  ) {
    cal.set({
      selectedMonth: month as Range<12>,
      selectedYear: dest.getFullYear(),
      selectedDates: [...cal.context.selectedDates],
    });
  }
  let control = findDay(root, iso);
  while (!control && dest.getMonth() === month) {
    dest.setDate(dest.getDate() + direction);
    if (dest.getMonth() === month) control = findDay(root, toIso(dest));
  }
  if (control) focusDay(control);
  else if (!target.isConnected) focusCalendarDate(root);
  return true;
}

export interface CalendarConfig extends CalendarOptionsInput {
  value: string[];
  /** A changed selection; for ranges completed or cleared ones only. */
  onSelect: (dates: string[]) => void;
  /** The start of an unfinished range (`null` once completed or canceled). */
  onPendingChange?: (dates: string[] | null) => void;
  /** Inline calendar: Escape cancels an unfinished range. */
  inline?: boolean;
  /** `role` of the calendar root (VCP renders `group`). */
  role?: string;
  /** `aria-label` of the calendar root (VCP renders `labels.application`). */
  label?: string;
  /** Extra classes of the calendar root (VCP owns its `class`; passed as `styles.calendar`). */
  className?: string;
}

export interface VanillaCalendar {
  calendar: RefObject<Calendar | null>;
  /** Start of an unfinished range, else `null`. */
  pending: string[] | null;
  /** Drop an unfinished range and show the committed value again. */
  cancelPending: () => void;
}

interface Pending {
  dates: string[];
  /** The value when the range started; a different value prop cancels it. */
  base: string[];
}

const keepView: Partial<Reset> = {
  year: false,
  month: false,
  dates: true,
  time: false,
  locale: true,
};

/**
 * Vanilla Calendar Pro (inline mode) on `ref`'s element, which React must render empty: VCP owns
 * its subtree, `class`, `role` and `aria-label` (`role`/`label` are re-applied after VCP renders).
 * Created in an effect, destroyed on unmount; prop changes go through `set()`, which keeps the
 * root's other attributes (`data-vc-input`, `data-bs-theme`, `style`, `popover`).
 */
export function useVanillaCalendar(
  ref: RefObject<HTMLElement | null>,
  config: CalendarConfig,
): VanillaCalendar {
  const calendar = useRef<Calendar | null>(null);
  // Re-render after a click, so the value sync below runs even when a controlling parent ignored it.
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [pending, setPendingState] = useState<string[] | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const latest = useRef(config);
  useLayoutEffect(() => {
    latest.current = config;
  });

  const setPending = useCallback((next: Pending | null) => {
    if (!next && !pendingRef.current) return;
    pendingRef.current = next;
    setPendingState(next?.dates ?? null);
    latest.current.onPendingChange?.(next?.dates ?? null);
  }, []);

  const cancelPending = useCallback(() => {
    if (!pendingRef.current) return;
    setPending(null);
    calendar.current?.set(
      { selectedDates: latest.current.value },
      { ...keepView, locale: false },
    );
  }, [setPending]);

  const {
    value,
    selectionMode,
    firstWeekday,
    locale,
    displayMonthsCount,
    theme,
    vcpOptions,
    className,
    role,
    label,
  } = config;
  const min = normalizeDate(config.min);
  const max = normalizeDate(config.max);

  const options: Options = {
    ...calendarOptions(config),
    styles: {
      ...vcpOptions?.styles,
      calendar: classNames(vcpOptions?.styles?.calendar ?? 'vc', className),
    },
    selectedDates: value,
  };
  const optionsRef = useRef(options);
  useLayoutEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const initial = optionsRef.current;
    const first = parseIsoDate(latest.current.value[0] ?? '');
    const {
      onClickDate: userClick,
      onInit: userInit,
      onUpdate: userUpdate,
    } = initial;
    const applyAttrs = () => {
      const { role: r, label: l } = latest.current;
      if (r && el.getAttribute('role') !== r) el.setAttribute('role', r);
      if (l && el.getAttribute('aria-label') !== l)
        el.setAttribute('aria-label', l);
    };
    const cal = new Calendar(el, {
      ...initial,
      ...(first && {
        selectedMonth: first.getMonth() as Range<12>,
        selectedYear: first.getFullYear(),
      }),
      extensions: withMonths(initial),
      onInit(self) {
        applyAttrs();
        userInit?.(self);
      },
      onUpdate(self) {
        applyAttrs();
        userUpdate?.(self);
      },
      onClickDate(self, event) {
        userClick?.(self, event);
        const cfg = latest.current;
        // VCP can represent a cleared range as two `undefined` entries.
        const dates = [...self.context.selectedDates].filter(Boolean);
        if (cfg.selectionMode === 'multiple-ranged') {
          if (dates.length === 1) {
            setPending({ dates, base: cfg.value });
            return;
          }
          if (pendingRef.current && dates.length === 0) {
            cancelPending();
            return;
          }
        }
        setPending(null);
        cfg.onSelect(dates);
        rerender();
      },
    });
    // Month/year views re-render the root without `onUpdate`.
    const observer = new MutationObserver(applyAttrs);
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['role', 'aria-label'],
    });
    const onKeyDown = (event: KeyboardEvent) => {
      const cfg = latest.current;
      if (navigateDates(cal, event, cfg.firstWeekday)) {
        event.preventDefault();
        event.stopPropagation();
      } else if (
        cfg.inline &&
        event.key === 'Escape' &&
        pendingRef.current &&
        event.target instanceof HTMLElement
      ) {
        event.preventDefault();
        event.stopPropagation();
        const date =
          event.target.closest<HTMLElement>('[data-vc-date]')?.dataset.vcDate;
        cancelPending();
        const control = date ? findDay(el, date) : null;
        if (control) focusDay(control);
        else focusCalendarDate(el);
      }
    };
    // Capture: runs before VCP's own (bubbling) arrow handling on the root.
    el.addEventListener('keydown', onKeyDown, true);
    cal.init();
    calendar.current = cal;
    return () => {
      el.removeEventListener('keydown', onKeyDown, true);
      observer.disconnect();
      calendar.current = null;
      cal.destroy();
      if (pendingRef.current) {
        pendingRef.current = null;
        latest.current.onPendingChange?.(null);
      }
    };
  }, [ref, setPending, cancelPending]);

  // `role`/`label` changes without a VCP render.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!calendar.current || !el) return;
    if (role) el.setAttribute('role', role);
    if (label) el.setAttribute('aria-label', label);
  }, [ref, role, label]);

  // Option changes (not the first render: the constructor got them). They reset the selection
  // to `value`, which ends an unfinished range.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const {
      onClickDate: _,
      onInit: __,
      onUpdate: ___,
      extensions: ____,
      ...next
    } = optionsRef.current;
    setPending(null);
    calendar.current?.set(next, keepView);
  }, [
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- the options read through optionsRef
    selectionMode,
    min,
    max,
    firstWeekday,
    locale,
    displayMonthsCount,
    theme,
    className,
    vcpOptions,
    setPending,
  ]);

  // Value sync, every render: also reverts a click a controlling parent didn't accept. An
  // unfinished range stays until the value prop changes.
  useEffect(() => {
    const cal = calendar.current;
    if (!cal) return;
    const p = pendingRef.current;
    if (p) {
      if (sameDates(p.base, value)) return;
      setPending(null);
    }
    if (sameDates(cal.context.selectedDates, value)) return;
    const first = parseIsoDate(value[0] ?? '');
    cal.set(
      first
        ? {
            selectedDates: value,
            selectedMonth: first.getMonth() as Range<12>,
            selectedYear: first.getFullYear(),
          }
        : { selectedDates: value },
      { ...keepView, year: !!first, month: !!first, locale: false },
    );
  });

  return { calendar, pending, cancelPending };
}

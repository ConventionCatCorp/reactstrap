import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type RefObject,
} from 'react';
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
  /** Called with the new selection (ISO `YYYY-MM-DD` strings) on every change. */
  onChange?: (dates: string[]) => void;
  /** @default 'single' */
  selectionMode?: DatepickerSelectionMode;
  /** Earliest selectable date (`YYYY-MM-DD`, `Date`, timestamp or `'today'`). */
  min?: DateAny;
  /** Latest selectable date (`YYYY-MM-DD`, `Date`, timestamp or `'today'`). */
  max?: DateAny;
  /** First day of the week, 0 = Sunday. @default 1 */
  firstWeekday?: WeekDayID;
  /** BCP 47 locale for month/weekday names and formatting; `'default'` uses the browser's. @default 'default' */
  locale?: string;
  /** Months shown side by side. @default 1 */
  displayMonthsCount?: MonthsCount;
  /**
   * `data-bs-theme` of the calendar. Defaults to the nearest ancestor's `data-bs-theme` (needed even
   * when not portaled: the calendar's own `color-scheme` would otherwise follow the OS).
   */
  theme?: DatepickerTheme;
  /** Renders a hidden input with this name, holding the comma-joined ISO dates. */
  name?: string;
  /**
   * Passed through to Vanilla Calendar Pro (`new Calendar(el, options)`); the props above win.
   * Memoize it: a new object re-applies the options. `extensions` are read once, on creation.
   */
  vcpOptions?: Options;
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Local `Date` of a `YYYY-MM-DD` string (not UTC, unlike `new Date(iso)`). */
export function parseIsoDate(iso: string): Date {
  const m = ISO_DATE.exec(iso);
  return m
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date(iso);
}

function toIso(date: Date): string {
  const y = date.getFullYear();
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
  const date = parseIsoDate(iso);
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

/** The selection is done: one date (`single`) or both range ends (`multiple-ranged`). */
export function isSelectionComplete(
  dates: readonly string[],
  mode: DatepickerSelectionMode,
): boolean {
  if (mode === 'single') return dates.length > 0;
  if (mode === 'multiple-ranged') return dates.length >= 2;
  return false;
}

const sameDates = (a: readonly string[], b: readonly string[]) =>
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

export interface CalendarConfig {
  value: string[];
  onSelect: (dates: string[]) => void;
  selectionMode: DatepickerSelectionMode;
  min?: DateAny;
  max?: DateAny;
  firstWeekday: WeekDayID;
  locale: string;
  displayMonthsCount: MonthsCount;
  theme?: string;
  vcpOptions?: Options;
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
 * its subtree and `class`. Created in an effect, destroyed on unmount; prop changes go through
 * `set()`, which keeps the root's other attributes (`data-vc-input`, `data-bs-theme`, `style`).
 */
export function useVanillaCalendar(
  ref: RefObject<HTMLElement | null>,
  config: CalendarConfig,
): RefObject<Calendar | null> {
  const calendar = useRef<Calendar | null>(null);
  // Re-render after a click, so the value sync below runs even when a controlling parent ignored it.
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const latest = useRef(config);
  useLayoutEffect(() => {
    latest.current = config;
  });

  const {
    value,
    selectionMode,
    firstWeekday,
    locale,
    displayMonthsCount,
    theme,
    vcpOptions,
  } = config;
  const min = normalizeDate(config.min);
  const max = normalizeDate(config.max);

  const options: Options = {
    ...vcpOptions,
    firstWeekday,
    locale,
    selectionDatesMode: selectionMode,
    displayMonthsCount,
    type: displayMonthsCount > 1 ? 'multiple' : 'default',
    selectedTheme: vcpTheme(theme),
    themeAttrDetect: '[data-bs-theme]',
    // VCP keeps old values for `undefined`; restore its defaults explicitly.
    dateMin: min ?? vcpOptions?.dateMin ?? '1970-01-01',
    dateMax: max ?? vcpOptions?.dateMax ?? '2470-12-31',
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
    const first = latest.current.value[0];
    const user = initial.onClickDate;
    const cal = new Calendar(el, {
      ...initial,
      ...(first && {
        selectedMonth: parseIsoDate(first).getMonth() as Range<12>,
        selectedYear: parseIsoDate(first).getFullYear(),
      }),
      // Bootstrap's set: `months` powers `displayMonthsCount` and the month/year views.
      extensions: [
        months,
        ...(initial.extensions ?? []).filter((x) => x.name !== 'months'),
      ],
      onClickDate(self, event) {
        user?.(self, event);
        latest.current.onSelect([...self.context.selectedDates]);
        rerender();
      },
    });
    cal.init();
    calendar.current = cal;
    return () => {
      calendar.current = null;
      cal.destroy();
    };
  }, [ref]);

  // Option changes (not the first render: the constructor got them).
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const { onClickDate: _, extensions: __, ...next } = optionsRef.current;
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
    vcpOptions,
  ]);

  // Value sync, every render: also reverts a click a controlling parent didn't accept.
  useEffect(() => {
    const cal = calendar.current;
    if (!cal || sameDates(cal.context.selectedDates, value)) return;
    const first = value[0];
    cal.set(
      first
        ? {
            selectedDates: value,
            selectedMonth: parseIsoDate(first).getMonth() as Range<12>,
            selectedYear: parseIsoDate(first).getFullYear(),
          }
        : { selectedDates: value },
      { ...keepView, year: !!first, month: !!first, locale: false },
    );
  });

  return calendar;
}

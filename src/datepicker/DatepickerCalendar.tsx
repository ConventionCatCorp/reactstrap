import { useRef, type HTMLAttributes, type Ref } from 'react';
import { useControllableState, useMergedRef } from '../hooks';
import { mapToCssModules, type CSSModule } from '../utils';
import {
  useInheritedTheme,
  useVanillaCalendar,
  type DatepickerCalendarOptions,
} from './calendar';

export interface DatepickerCalendarOwnProps extends DatepickerCalendarOptions {
  /** Class of the wrapper `div` (VCP owns the calendar element's `class`). */
  className?: string;
  cssModule?: CSSModule;
  /** Ref to the wrapper `div`. */
  innerRef?: Ref<HTMLDivElement>;
}

export type DatepickerCalendarProps = DatepickerCalendarOwnProps &
  Omit<
    HTMLAttributes<HTMLDivElement>,
    keyof DatepickerCalendarOwnProps | 'children'
  > & { ref?: Ref<HTMLDivElement> };

const noDates: string[] = [];

/**
 * Always-visible calendar (Vanilla Calendar Pro, styled by Bootstrap's `[data-vc]` CSS), for
 * forms that don't need an input. Import from `@conventioncatcorp/reactstrap/datepicker`.
 */
function DatepickerCalendar({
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
  className,
  cssModule,
  innerRef,
  ref,
  ...attrs
}: DatepickerCalendarProps) {
  const [value, setValue] = useControllableState(
    valueProp,
    defaultValue,
    onChange,
  );
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const calendarRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(wrapperRef, innerRef ?? ref);
  const effectiveTheme = useInheritedTheme(wrapperRef, theme);

  useVanillaCalendar(calendarRef, {
    value,
    onSelect: setValue,
    selectionMode,
    min,
    max,
    firstWeekday,
    locale,
    displayMonthsCount,
    theme: effectiveTheme,
    vcpOptions,
  });

  return (
    <div
      {...attrs}
      ref={mergedRef}
      className={mapToCssModules(className, cssModule) || undefined}
    >
      {name && <input type="hidden" name={name} value={value.join(',')} />}
      {/* Empty on purpose: Vanilla Calendar Pro renders into it. */}
      <div ref={calendarRef} data-bs-theme={effectiveTheme} />
    </div>
  );
}

export default DatepickerCalendar;

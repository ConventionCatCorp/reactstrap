// Compile-only type tests for the `datepicker` entry (checked by `npm run typecheck`).
import { createRef } from 'react';
import {
  Datepicker,
  DatepickerCalendar,
  type DatepickerProps,
} from '../datepicker';

export const ok = (
  <>
    <Datepicker
      value={['2024-03-05']}
      onChange={(dates: string[]) => dates}
      selectionMode="multiple-ranged"
      min="today"
      max={new Date()}
      firstWeekday={0}
      displayMonthsCount={2}
      dateFormat={{ dateStyle: 'medium' }}
      placement="top-end"
      offset={{ mainAxis: 8 }}
      container="body"
      positionElement={createRef<HTMLDivElement>()}
      theme="dark"
      name="d"
      vcpOptions={{ disableWeekdays: [0, 6] }}
      ref={createRef<HTMLInputElement>()}
      onBlur={() => {}}
      required
    />
    <Datepicker
      showOnFocus={false}
      toggleButton={<svg />}
      toggleButtonProps={{
        'aria-label': 'Choose departure',
        ref: createRef<HTMLButtonElement>(),
      }}
      invalidDateMessage="Invalid"
      readOnly
      form="f"
    />
    <Datepicker
      trigger="button"
      icon={<svg />}
      selectionMode="multiple-ranged"
      rangeEndPlaceholder="MM/DD/YYYY"
      rangeEndMessage="Pick the end"
      vcpOptions={{ locale: 'de-DE' }}
      dateFormat={(d, locale) => d.toString() + locale}
    >
      Pick
    </Datepicker>
    <DatepickerCalendar
      defaultValue={[]}
      selectionMode="multiple"
      ref={createRef<HTMLDivElement>()}
      id="cal"
    />
  </>
);

export const errors = (
  <>
    {/* @ts-expect-error not a selection mode */}
    <Datepicker selectionMode="range" />
    {/* @ts-expect-error value is an ISO string array */}
    <Datepicker value="2024-03-05" />
    {/* @ts-expect-error 0–6 only */}
    <Datepicker firstWeekday={7} />
    {/* @ts-expect-error input type is fixed */}
    <Datepicker type="date" />
    {/* @ts-expect-error no such trigger */}
    <Datepicker trigger="link" />
    {/* @ts-expect-error boolean */}
    <Datepicker showOnFocus="no" />
    {/* @ts-expect-error button props only */}
    <Datepicker toggleButtonProps={{ href: '#' }} />
    {/* @ts-expect-error DatepickerCalendar has no children */}
    <DatepickerCalendar>x</DatepickerCalendar>
  </>
);

export const props: DatepickerProps = { isOpen: true, onToggle: () => {} };

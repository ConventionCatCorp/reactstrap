// Separate entry (`@conventioncatcorp/reactstrap/datepicker`): needs the optional
// `vanilla-calendar-pro` peer, so it stays out of the main barrel.
export { default as Datepicker } from './datepicker/Datepicker';
export type {
  DatepickerOwnProps,
  DatepickerProps,
} from './datepicker/Datepicker';
export { default as DatepickerCalendar } from './datepicker/DatepickerCalendar';
export type {
  DatepickerCalendarOwnProps,
  DatepickerCalendarProps,
} from './datepicker/DatepickerCalendar';
export type {
  DatepickerCalendarOptions,
  DatepickerDateFormat,
  DatepickerSelectionMode,
  DatepickerTheme,
} from './datepicker/calendar';

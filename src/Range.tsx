import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type Ref,
} from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type ThemeColor,
} from './utils';
import { useMergedRef } from './hooks';

/** A tick mark: a value, or a value with a label rendered under it. */
export type RangeTick = number | { value: number; label?: string };

export interface RangeOwnProps {
  /** Class of the `.form-range` wrapper */
  className?: string;
  /** Style of the `.form-range` wrapper (`--bs-range-fill` is merged in) */
  style?: CSSProperties;
  /** Class of the native `<input type="range">` (`.form-range-input`) */
  inputClassName?: string;
  /** Controlled value */
  value?: number | string;
  /** Initial value when uncontrolled */
  defaultValue?: number | string;
  /** Native change event, fired on every input */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Called with the numeric value on every input */
  onValueChange?: (value: number) => void;
  /**
   * Minimum value
   * @default 0
   */
  min?: number;
  /**
   * Maximum value
   * @default 100
   */
  max?: number;
  /** Step between values (`'any'` for continuous) */
  step?: number | 'any';
  /** Show a tooltip-style value bubble above the thumb (`.form-range-bubble`) */
  bubble?: boolean;
  /** Formats the value shown in the bubble */
  formatter?: (value: number) => string;
  /** Tick marks, rendered as a `<datalist>` and a `.form-range-ticks` row */
  ticks?: RangeTick[];
  /** Theme color of the track fill and thumb (`.theme-*`) */
  color?: ThemeColor;
  /** Adds `.is-valid` to the input */
  valid?: boolean;
  /** Adds `.is-invalid` and `aria-invalid` to the input */
  invalid?: boolean;
  /** Ref to the native input */
  innerRef?: Ref<HTMLInputElement>;
  cssModule?: CSSModule;
}

export type RangeProps = RangeOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof RangeOwnProps | 'type' | 'list'
  > & { ref?: Ref<HTMLInputElement> };

function toNumber(value: number | string | undefined): number | undefined {
  if (value === undefined || value === '') return undefined;
  const n = typeof value === 'number' ? value : Number.parseFloat(value);
  return Number.isNaN(n) ? undefined : n;
}

/** Fill ratio of `value` in `[min, max]`; 0 for an empty span. */
function ratio(value: number, min: number, max: number) {
  const span = max - min;
  return span > 0 ? (value - min) / span : 0;
}

/**
 * Bootstrap 6 range (`.form-range`): a native `<input type="range">` with the track fill driven by
 * `--bs-range-fill`, an optional value bubble and tick marks. `className`/`style` go on the wrapper;
 * other input attributes and the ref go on the input.
 */
function Range({
  className,
  style,
  inputClassName,
  value,
  defaultValue,
  onChange,
  onValueChange,
  min = 0,
  max = 100,
  step,
  bubble,
  formatter,
  ticks,
  color,
  valid,
  invalid,
  innerRef,
  ref,
  cssModule,
  ...attributes
}: RangeProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const setRef = useMergedRef(inputRef, innerRef ?? ref);
  const listId = useId();
  const [current, setCurrent] = useState(
    () => toNumber(value) ?? toNumber(defaultValue) ?? (min + max) / 2,
  );

  // The browser clamps and snaps the value to min/max/step; read back what it settled on (also
  // after React restored a controlled value the parent didn't update).
  useLayoutEffect(() => {
    const n = inputRef.current?.valueAsNumber;
    if (n !== undefined && !Number.isNaN(n) && n !== current) setCurrent(n);
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- value/min/max/step change what the input settles on
  }, [current, value, min, max, step]);

  // Native form reset restores the input's default value without an `input` event: read it back
  // once the browser has applied it (the reset event fires first, and may be canceled).
  const latest = useRef({ current, onValueChange });
  useLayoutEffect(() => {
    latest.current = { current, onValueChange };
  });
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return undefined;
    const doc = input.ownerDocument;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onReset = (event: Event) => {
      if (!input.form || event.target !== input.form) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const n = input.valueAsNumber;
        if (event.defaultPrevented || Number.isNaN(n)) return;
        if (n === latest.current.current) return;
        setCurrent(n);
        latest.current.onValueChange?.(n);
      });
    };
    doc.addEventListener('reset', onReset, true);
    return () => {
      clearTimeout(timer);
      doc.removeEventListener('reset', onReset, true);
    };
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const n = e.currentTarget.valueAsNumber;
    if (!Number.isNaN(n)) {
      setCurrent(n);
      onValueChange?.(n);
    }
    onChange?.(e);
  };

  const points = (ticks ?? [])
    .map((tick) => (typeof tick === 'number' ? { value: tick } : tick))
    .filter((tick) => !Number.isNaN(tick.value));
  const sorted = points
    .map((tick) => ({
      ...tick,
      ratio: Math.min(Math.max(ratio(tick.value, min, max), 0), 1),
    }))
    .toSorted((a, b) => a.ratio - b.ratio);
  const stops = [0, ...sorted.map((tick) => tick.ratio), 1];

  return (
    <div
      className={mapToCssModules(
        classNames(className, 'form-range', themeClass(color)),
        cssModule,
      )}
      style={
        {
          ...style,
          '--bs-range-fill': `${ratio(current, min, max)}`,
        } as CSSProperties
      }
    >
      <input
        {...attributes}
        type="range"
        ref={setRef}
        min={min}
        max={max}
        step={step}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        list={points.length ? listId : undefined}
        className={mapToCssModules(
          classNames(
            inputClassName,
            'form-range-input',
            invalid && 'is-invalid',
            valid && 'is-valid',
          ),
          cssModule,
        )}
        aria-invalid={invalid}
      />
      {bubble && (
        <div
          className={mapToCssModules(
            'form-range-bubble tooltip bs-tooltip-top show',
            cssModule,
          )}
          aria-hidden="true"
        >
          <div className={mapToCssModules('tooltip-arrow', cssModule)} />
          <div className={mapToCssModules('tooltip-inner', cssModule)}>
            {formatter ? formatter(current) : String(current)}
          </div>
        </div>
      )}
      {points.length > 0 && (
        <>
          <datalist id={listId}>
            {points.map((tick, i) => (
              // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- datalist option
              <option key={i} value={tick.value} label={tick.label} />
            ))}
          </datalist>
          <div
            className={mapToCssModules('form-range-ticks', cssModule)}
            aria-hidden="true"
            style={{
              gridTemplateColumns: stops
                .slice(1)
                .map((stop, i) => `${stop - stops[i]!}fr`)
                .join(' '),
            }}
          >
            {sorted.map((tick, i) => (
              <span
                key={i}
                className={mapToCssModules('form-range-tick', cssModule)}
                style={{ gridColumnStart: i + 2 }}
              >
                {tick.label && (
                  <span
                    className={mapToCssModules(
                      'form-range-tick-label',
                      cssModule,
                    )}
                  >
                    {tick.label}
                  </span>
                )}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Range;

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type Ref,
} from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

/** Strength level (`data-bs-strength`); `null` for an empty password. */
export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

/** Points per criterion met (Bootstrap's defaults are all `1`). */
export interface PasswordStrengthWeights {
  /** Length ≥ `minLength` */
  minLength: number;
  /** Length ≥ `minLength + 4` */
  extraLength: number;
  /** Contains `a-z` */
  lowercase: number;
  /** Contains `A-Z` */
  uppercase: number;
  /** Contains a digit */
  numbers: number;
  /** Contains one of `!@#$%^&*(),.?":{}|<>` */
  special: number;
  /** Contains two of those */
  multipleSpecial: number;
  /** Length ≥ 16 */
  longPassword: number;
}

export interface PasswordScoreOptions {
  /**
   * Length that earns the `minLength` point (and `minLength + 4` the `extraLength` point)
   * @default 8
   */
  minLength?: number;
  /** Points per criterion; missing keys keep their default of `1` */
  weights?: Partial<PasswordStrengthWeights>;
  /** Custom scoring function, replacing the built-in criteria (not called for `''`) */
  scorer?: ((password: string) => number) | null;
}

export interface PasswordStrengthOptions extends PasswordScoreOptions {
  /**
   * Upper score bounds of `weak`, `fair` and `good`; anything above is `strong`
   * @default [2, 4, 6]
   */
  thresholds?: readonly [number, number, number];
}

export interface PasswordStrengthResult {
  score: number;
  strength: PasswordStrengthLevel | null;
}

const LEVELS: readonly PasswordStrengthLevel[] = [
  'weak',
  'fair',
  'good',
  'strong',
];

const COLORS: Record<PasswordStrengthLevel, string> = {
  weak: 'danger',
  fair: 'warning',
  good: 'info',
  strong: 'success',
};

const DEFAULT_WEIGHTS: PasswordStrengthWeights = {
  minLength: 1,
  extraLength: 1,
  lowercase: 1,
  uppercase: 1,
  numbers: 1,
  special: 1,
  multipleSpecial: 1,
  longPassword: 1,
};

const DEFAULT_THRESHOLDS = [2, 4, 6] as const;

const DEFAULT_MESSAGES: Record<PasswordStrengthLevel, string> = {
  weak: 'Weak',
  fair: 'Fair',
  good: 'Good',
  strong: 'Strong',
};

const SPECIAL = /[!@#$%^&*(),.?":{}|<>]/;
const MULTIPLE_SPECIAL = /[!@#$%^&*(),.?":{}|<>].*[!@#$%^&*(),.?":{}|<>]/;

/** Bootstrap 6's password score (`strength.ts`): `0` for `''`, else the sum of met criteria. */
export function scorePassword(
  password: string,
  { minLength = 8, weights, scorer }: PasswordScoreOptions = {},
): number {
  if (!password) return 0;
  if (typeof scorer === 'function') return scorer(password);

  const w = { ...DEFAULT_WEIGHTS, ...weights };
  let score = 0;
  if (password.length >= minLength) score += w.minLength;
  if (password.length >= minLength + 4) score += w.extraLength;
  if (/[a-z]/.test(password)) score += w.lowercase;
  if (/[A-Z]/.test(password)) score += w.uppercase;
  if (/\d/.test(password)) score += w.numbers;
  if (SPECIAL.test(password)) score += w.special;
  if (MULTIPLE_SPECIAL.test(password)) score += w.multipleSpecial;
  if (password.length >= 16) score += w.longPassword;
  return score;
}

function scoreToStrength(
  score: number,
  [weak, fair, good]: readonly [number, number, number],
): PasswordStrengthLevel | null {
  if (score === 0) return null;
  if (score <= weak) return 'weak';
  if (score <= fair) return 'fair';
  if (score <= good) return 'good';
  return 'strong';
}

/** Score and strength level of `password` (`scorePassword` + `thresholds`). */
export function usePasswordStrength(
  password: string,
  {
    minLength = 8,
    weights,
    scorer,
    thresholds = DEFAULT_THRESHOLDS,
  }: PasswordStrengthOptions = {},
): PasswordStrengthResult {
  const score = scorePassword(password, { minLength, weights, scorer });
  return { score, strength: scoreToStrength(score, thresholds) };
}

export interface PasswordStrengthOwnProps extends PasswordStrengthOptions {
  /** Add custom class (on the meter) */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /** The password to rate */
  value?: string;
  /**
   * Four segments (`.strength`) or one bar (`.strength-bar`)
   * @default 'segments'
   */
  variant?: 'segments' | 'bar';
  /** Labels per level, shown in `span.strength-text` */
  messages?: Partial<Record<PasswordStrengthLevel, string>>;
  /**
   * Render the `span.strength-text` label (an `aria-live` region) after the meter
   * @default true
   */
  showText?: boolean;
  /** Extra attributes for the `span.strength-text` */
  textProps?: HTMLAttributes<HTMLSpanElement>;
  /** Use this level instead of scoring `value` (e.g. from a server-side or zxcvbn check) */
  strength?: PasswordStrengthLevel | null;
  /** Called when the level changes, with the score that produced it */
  onStrengthChange?: (
    strength: PasswordStrengthLevel | null,
    score: number,
  ) => void;
}

export type PasswordStrengthProps<T extends ElementType = 'div'> =
  PasswordStrengthOwnProps & PolymorphicExtras<PasswordStrengthOwnProps, T>;

/** Password strength meter (`.strength` / `.strength-bar`) with an optional live text label. */
function PasswordStrength<T extends ElementType = 'div'>({
  className,
  cssModule,
  innerRef,
  ref,
  value = '',
  variant = 'segments',
  minLength,
  weights,
  thresholds,
  scorer,
  messages,
  showText = true,
  textProps,
  strength: strengthOverride,
  onStrengthChange,
  tag,
  ...attributes
}: PasswordStrengthProps<T>) {
  const computed = usePasswordStrength(value, {
    minLength,
    weights,
    scorer,
    thresholds,
  });
  const strength =
    strengthOverride !== undefined ? strengthOverride : computed.strength;
  const { score } = computed;

  const reported = useRef<PasswordStrengthLevel | null>(null);
  const onChangeRef = useRef(onStrengthChange);
  useEffect(() => {
    onChangeRef.current = onStrengthChange;
  });
  useEffect(() => {
    if (strength === reported.current) return;
    reported.current = strength;
    onChangeRef.current?.(strength, score);
  }, [strength, score]);

  const level = strength ? LEVELS.indexOf(strength) : -1;
  const Tag: ElementType = tag ?? 'div';
  const meter = (
    <Tag
      {...attributes}
      className={mapToCssModules(
        classNames(className, variant === 'bar' ? 'strength-bar' : 'strength'),
        cssModule,
      )}
      data-bs-strength={strength ?? undefined}
      ref={innerRef ?? ref}
    >
      {variant === 'segments' &&
        LEVELS.map((name, index) => (
          <div
            key={name}
            className={mapToCssModules(
              classNames('strength-segment', index <= level && 'active'),
              cssModule,
            )}
          />
        ))}
    </Tag>
  );

  if (!showText) return meter;

  // Bootstrap's plugin sets an unprefixed `--strength-color` (alpha.1 bug); the CSS reads `--bs-`.
  const textStyle = strength
    ? ({
        '--bs-strength-color': `var(--bs-${COLORS[strength]}-fg)`,
        ...textProps?.style,
      } as CSSProperties)
    : textProps?.style;

  return (
    <>
      {meter}
      <span
        aria-live="polite"
        {...textProps}
        className={mapToCssModules(
          classNames(textProps?.className, 'strength-text'),
          cssModule,
        )}
        data-bs-strength={strength ?? undefined}
        style={textStyle}
      >
        {strength ? (messages?.[strength] ?? DEFAULT_MESSAGES[strength]) : ''}
      </span>
    </>
  );
}

export default PasswordStrength;

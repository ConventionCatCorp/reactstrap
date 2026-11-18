// Compile-only: typing of the Bootstrap 6 additions (Avatar, Chip, Stepper, Prose, PasswordStrength,
// OtpInput, ChipInput).
import type { ReactNode } from 'react';
import {
  Avatar,
  AvatarStack,
  Chip,
  ChipInput,
  OtpInput,
  PasswordStrength,
  Prose,
  Stepper,
  StepperItem,
  scorePassword,
  usePasswordStrength,
  type PasswordStrengthLevel,
} from '..';

const Link = (props: {
  to: string;
  replace?: boolean;
  children?: ReactNode;
}) => <a href={props.to}>{props.children}</a>;

export const ok = (
  <>
    <Avatar size="xl" color="primary" subtle status="away" statusLabel="Away">
      AB
    </Avatar>
    <Avatar src="/a.png" alt="A" imgProps={{ loading: 'lazy' }} />
    <Avatar tag={Link} to="/" replace />
    <Avatar tag="a" href="/" ref={(el: HTMLAnchorElement | null) => void el} />
    <AvatarStack size="sm" tag="ul" />
    <Chip color="success" active icon={<svg />} onDismiss={(e) => e.button}>
      x
    </Chip>
    <Chip tag="button" type="button" disabled dismissLabel="x" />
    <Chip tag={Link} to="/" />
    <Stepper horizontal />
    <Stepper horizontal="md" overflow overflowProps={{ id: 'x' }} />
    <Stepper horizontal="2xl" />
    <Stepper horizontal="xxl" tag="ul" />
    <StepperItem current color="danger" />
    <StepperItem tag={Link} to="/" active />
    <Prose not />
    <Prose tag="article" />
    <PasswordStrength
      value="x"
      variant="bar"
      minLength={10}
      weights={{ special: 2 }}
      thresholds={[1, 2, 3]}
      scorer={(p) => p.length}
      messages={{ weak: 'Nope' }}
      showText={false}
      textProps={{ id: 't' }}
      strength="good"
      onStrengthChange={(s: PasswordStrengthLevel | null, n: number) => [s, n]}
    />
    <PasswordStrength tag="section" strength={null} />
    <OtpInput
      length={4}
      type="alphanumeric"
      mask
      groups={[2, 2]}
      separator="-"
      connected
      bsSize="sm"
      valid
      value="12"
      onChange={(v: string) => v}
      onComplete={(v: string) => v}
      name="code"
      aria-label="Code"
      inputClassName="x"
      ref={(el: HTMLInputElement | null) => void el}
    />
    <OtpInput defaultValue="1" maxLength={6} disabled />
    <ChipInput
      value={['a']}
      onChange={(v: string[]) => v}
      onAdd={(v) => v !== 'x'}
      onRemove={(v, i) => {
        void [v, i];
      }}
      selected={[0]}
      onSelectionChange={(s: number[]) => s}
      separator={null}
      allowDuplicates
      maxChips={3}
      createOnBlur={false}
      dismissible={false}
      dismissIcon="×"
      dismissLabel={(v) => v}
      announce={(action, vs) => `${action} ${vs.length}`}
      color="primary"
      invalid
      name="tags"
      placeholder="Add"
      renderChip={(props, { value }) => <Chip {...props}>{value}</Chip>}
      innerRef={(el: HTMLInputElement | null) => void el}
    />
  </>
);

export const score: number = scorePassword('x', { minLength: 4 });
export const useIt = () =>
  usePasswordStrength('x', { thresholds: [1, 2, 3] }).strength;

export const bad = (
  <>
    {/* @ts-expect-error no medium size class */}
    <Avatar size="md" />
    {/* @ts-expect-error unknown status */}
    <Avatar status="dnd" />
    {/* @ts-expect-error Link requires `to` */}
    <Chip tag={Link} />
    {/* @ts-expect-error no xs stepper variant */}
    <Stepper horizontal="xs" />
    {/* @ts-expect-error unknown variant */}
    <PasswordStrength variant="ring" />
    {/* @ts-expect-error unknown level */}
    <PasswordStrength strength="ok" />
    {/* @ts-expect-error unknown type */}
    <OtpInput type="hex" />
    {/* @ts-expect-error onChange receives the string value */}
    <OtpInput onChange={(e: { target: unknown }) => e} />
    {/* @ts-expect-error value is a string array */}
    <ChipInput value="a" />
  </>
);

import { render, renderHook, screen } from '@testing-library/react';
import { PasswordStrength, scorePassword, usePasswordStrength } from '..';
import { testForCustomTag, testForDefaultTag } from '../testUtils';

const segments = () =>
  [...document.querySelectorAll('.strength-segment')].map((s) =>
    s.classList.contains('active'),
  );

describe('scorePassword', () => {
  it.each([
    ['', 0],
    ['abc', 1], // lowercase
    ['abcdefgh', 2], // + minLength
    ['Abcdefgh', 3], // + uppercase
    ['Abcdefgh1', 4], // + digit
    ['Abcdefgh1!', 5], // + special
    ['Abcdefgh1!?x', 7], // + extraLength + multipleSpecial
    ['Abcdefgh1!?xyzwv', 8], // + longPassword
  ])('should score %j as %i', (password, score) => {
    expect(scorePassword(password)).toBe(score);
  });

  it.each([
    ['abc d', 2], // space
    ['abc-d_e', 3], // punctuation beyond the alpha 1 set
    ['abc€', 2], // symbol
    ['abc~+', 3], // two symbols
  ])('should count any symbol or space in %j as special', (password, score) => {
    expect(scorePassword(password)).toBe(score);
  });

  it('should apply minLength and weights', () => {
    expect(scorePassword('abcd', { minLength: 4 })).toBe(2);
    expect(scorePassword('abc', { weights: { lowercase: 5 } })).toBe(5);
  });

  it('should use a custom scorer, but not for empty passwords', () => {
    const scorer = vi.fn(() => 42);
    expect(scorePassword('x', { scorer })).toBe(42);
    expect(scorePassword('', { scorer })).toBe(0);
    expect(scorer).toHaveBeenCalledTimes(1);
  });
});

describe('usePasswordStrength', () => {
  it.each([
    ['', null],
    ['abcdefgh', 'weak'],
    ['Abcdefgh1', 'fair'],
    ['Abcdefgh1!', 'good'],
    ['Abcdefgh1!?x', 'strong'],
  ])('should rate %j as %s', (password, strength) => {
    const { result } = renderHook(() => usePasswordStrength(password));
    expect(result.current.strength).toBe(strength);
  });

  it('should apply custom thresholds', () => {
    const { result } = renderHook(() =>
      usePasswordStrength('abc', { thresholds: [0, 0, 0] }),
    );
    expect(result.current).toEqual({ score: 1, strength: 'strong' });
  });
});

describe('PasswordStrength', () => {
  it('should render a div by default', () => {
    testForDefaultTag(PasswordStrength, 'div');
  });

  it('should render a custom tag', () => {
    testForCustomTag(PasswordStrength);
  });

  it('should render four inactive segments for an empty value', () => {
    render(<PasswordStrength data-testid="m" />);
    const meter = screen.getByTestId('m');
    expect(meter).toHaveClass('strength');
    expect(meter).not.toHaveAttribute('data-bs-strength');
    expect(segments()).toEqual([false, false, false, false]);
    expect(document.querySelector('.strength-text')).toBeEmptyDOMElement();
  });

  it('should activate segments up to the level', () => {
    render(<PasswordStrength data-testid="m" value="Abcdefgh1!" />);
    expect(screen.getByTestId('m')).toHaveAttribute('data-bs-strength', 'good');
    expect(segments()).toEqual([true, true, true, false]);
  });

  it('should render the live text, colored by its data-bs-strength', () => {
    render(<PasswordStrength value="abcdefgh" />);
    const text = document.querySelector<HTMLElement>('.strength-text')!;
    expect(text).toHaveTextContent('Weak');
    expect(text).toHaveAttribute('aria-live', 'polite');
    expect(text).toHaveAttribute('data-bs-strength', 'weak');
    expect(text.style.getPropertyValue('--bs-strength-color')).toBe('');
  });

  it('should use custom messages and hide the text with showText={false}', () => {
    const { rerender } = render(
      <PasswordStrength value="Abcdefgh1!?x" messages={{ strong: 'Great' }} />,
    );
    expect(screen.getByText('Great')).toHaveClass('strength-text');
    rerender(<PasswordStrength value="Abcdefgh1!?x" showText={false} />);
    expect(document.querySelector('.strength-text')).toBeNull();
  });

  it('should render the bar variant', () => {
    render(<PasswordStrength data-testid="m" variant="bar" value="abcdefgh" />);
    const meter = screen.getByTestId('m');
    expect(meter).toHaveClass('strength-bar');
    expect(meter).not.toHaveClass('strength');
    expect(meter).toHaveAttribute('data-bs-strength', 'weak');
    expect(meter).toBeEmptyDOMElement();
  });

  it('should prefer the strength override', () => {
    render(<PasswordStrength data-testid="m" value="a" strength="strong" />);
    expect(screen.getByTestId('m')).toHaveAttribute(
      'data-bs-strength',
      'strong',
    );
  });

  it('should call onStrengthChange only when the level changes', () => {
    const onStrengthChange = vi.fn();
    const { rerender } = render(
      <PasswordStrength value="" onStrengthChange={onStrengthChange} />,
    );
    expect(onStrengthChange).not.toHaveBeenCalled();
    rerender(
      <PasswordStrength value="abcdefgh" onStrengthChange={onStrengthChange} />,
    );
    expect(onStrengthChange).toHaveBeenLastCalledWith('weak', 2);
    rerender(
      <PasswordStrength
        value="abcdefghi"
        onStrengthChange={onStrengthChange}
      />,
    );
    expect(onStrengthChange).toHaveBeenCalledTimes(1);
    rerender(<PasswordStrength value="" onStrengthChange={onStrengthChange} />);
    expect(onStrengthChange).toHaveBeenLastCalledWith(null, 0);
  });
});

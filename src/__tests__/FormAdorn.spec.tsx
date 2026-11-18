import { cleanup, render, screen } from '@testing-library/react';
import { FormAdorn, FormAdornIcon, FormAdornText, Input } from '..';
import {
  testForCustomClass,
  testForCustomTag,
  testForDefaultTag,
} from '../testUtils';

describe('FormAdorn', () => {
  it('should render a label with "form-control form-adorn"', () => {
    testForDefaultTag(FormAdorn, 'label');
    cleanup();
    render(<FormAdorn data-testid="adorn" />);
    expect(screen.getByTestId('adorn').className).toBe(
      'form-control form-adorn',
    );
  });

  it('should render "form-adorn-end" with end', () => {
    render(<FormAdorn end data-testid="adorn" />);
    expect(screen.getByTestId('adorn')).toHaveClass('form-adorn-end');
  });

  it('should size via "form-control-*"', () => {
    render(<FormAdorn bsSize="sm" data-testid="adorn" />);
    expect(screen.getByTestId('adorn')).toHaveClass('form-control-sm');
  });

  it('should render additional classes and custom tag', () => {
    testForCustomClass(FormAdorn);
    cleanup();
    testForCustomTag(FormAdorn);
  });

  it('should put validation on the ghost input', () => {
    render(
      <FormAdorn data-testid="adorn">
        <FormAdornText>$</FormAdornText>
        <Input ghost invalid aria-label="Price" />
      </FormAdorn>,
    );
    const input = screen.getByRole('textbox', { name: 'Price' });
    expect(input).toHaveClass('form-ghost is-invalid');
    expect(input).not.toHaveClass('form-control');
    expect(screen.getByTestId('adorn')).not.toHaveClass('is-invalid');
  });
});

describe('FormAdornIcon', () => {
  it('should render a div with "form-adorn-icon", aria-hidden by default', () => {
    render(<FormAdornIcon data-testid="icon" />);
    const icon = screen.getByTestId('icon');
    expect(icon.tagName).toBe('DIV');
    expect(icon).toHaveClass('form-adorn-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('should allow overriding aria-hidden', () => {
    render(<FormAdornIcon data-testid="icon" aria-hidden={false} />);
    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'false');
  });

  it('should render additional classes and custom tag', () => {
    testForCustomClass(FormAdornIcon);
    cleanup();
    testForCustomTag(FormAdornIcon);
  });
});

describe('FormAdornText', () => {
  it('should render a span with "form-adorn-text", aria-hidden by default', () => {
    render(<FormAdornText data-testid="text">$</FormAdornText>);
    const text = screen.getByTestId('text');
    expect(text.tagName).toBe('SPAN');
    expect(text).toHaveClass('form-adorn-text');
    expect(text).toHaveAttribute('aria-hidden', 'true');
  });

  it('should render additional classes and custom tag', () => {
    testForCustomClass(FormAdornText);
    cleanup();
    testForCustomTag(FormAdornText);
  });
});

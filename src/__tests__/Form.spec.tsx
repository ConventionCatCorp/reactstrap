import { render, screen } from '@testing-library/react';
import { Form } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
  testForDefaultTag,
} from '../testUtils';

describe('Form', () => {
  it('should render with "form" tag', () => {
    testForDefaultTag(Form, 'form');
  });

  it('should render children', () => {
    testForChildrenInComponent(Form);
  });

  it('should render additional classes', () => {
    testForCustomClass(Form);
  });

  it('should render custom tag', () => {
    testForCustomTag(Form);
  });

  it('should set noValidate by default', () => {
    render(<Form data-testid="form" />);
    expect(screen.getByTestId('form')).toHaveAttribute('novalidate');
  });

  it('should allow native validation with noValidate={false}', () => {
    render(<Form data-testid="form" noValidate={false} />);
    expect(screen.getByTestId('form')).not.toHaveAttribute('novalidate');
  });

  it('should not render data-bs-validate by default', () => {
    render(<Form data-testid="form" />);
    expect(screen.getByTestId('form')).not.toHaveAttribute('data-bs-validate');
  });

  it('should render data-bs-validate="" with validate', () => {
    render(<Form data-testid="form" validate />);
    expect(screen.getByTestId('form')).toHaveAttribute('data-bs-validate', '');
  });

  it('should render data-bs-validate="valid" with validate="valid"', () => {
    render(<Form data-testid="form" validate="valid" />);
    expect(screen.getByTestId('form')).toHaveAttribute(
      'data-bs-validate',
      'valid',
    );
  });

  it('should not set novalidate on a non-form element tag', () => {
    render(<Form data-testid="form" tag="div" validate />);
    expect(screen.getByTestId('form')).not.toHaveAttribute('novalidate');
    expect(screen.getByTestId('form')).toHaveAttribute('data-bs-validate', '');
  });
});

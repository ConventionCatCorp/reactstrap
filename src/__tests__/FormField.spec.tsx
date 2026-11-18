import { cleanup, render, screen } from '@testing-library/react';
import { FormField, FormFieldContent, FormFloating } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('FormField', () => {
  it('should render with "div" tag and "form-field" class', () => {
    testForDefaultTag(FormField, 'div');
    cleanup();
    testForDefaultClass(FormField, 'form-field');
  });

  it('should render children', () => {
    testForChildrenInComponent(FormField);
  });

  it('should render "form-field-card" with card', () => {
    render(<FormField card data-testid="field" />);
    expect(screen.getByTestId('field')).toHaveClass(
      'form-field form-field-card',
    );
  });

  it('should render additional classes and custom tag', () => {
    testForCustomClass(FormField);
    cleanup();
    testForCustomTag(FormField);
  });
});

describe('FormFieldContent', () => {
  it('should render with "div" tag and "form-field-content" class', () => {
    testForDefaultTag(FormFieldContent, 'div');
    cleanup();
    testForDefaultClass(FormFieldContent, 'form-field-content');
  });

  it('should render additional classes and custom tag', () => {
    testForCustomClass(FormFieldContent);
    cleanup();
    testForCustomTag(FormFieldContent);
  });
});

describe('FormFloating', () => {
  it('should render with "div" tag and "form-floating" class', () => {
    testForDefaultTag(FormFloating, 'div');
    cleanup();
    testForDefaultClass(FormFloating, 'form-floating');
  });

  it('should render "form-floating-always" with always', () => {
    render(<FormFloating always data-testid="floating" />);
    expect(screen.getByTestId('floating')).toHaveClass(
      'form-floating form-floating-always',
    );
  });

  it('should render "is-invalid" with invalid', () => {
    render(<FormFloating invalid data-testid="floating" />);
    expect(screen.getByTestId('floating')).toHaveClass('is-invalid');
  });

  it('should keep children order (label first)', () => {
    render(
      <FormFloating data-testid="floating">
        <label htmlFor="x">Label</label>
        <input id="x" placeholder="x" />
      </FormFloating>,
    );
    expect(screen.getByTestId('floating').firstElementChild?.tagName).toBe(
      'LABEL',
    );
  });

  it('should render additional classes and custom tag', () => {
    testForCustomClass(FormFloating);
    cleanup();
    testForCustomTag(FormFloating);
  });
});

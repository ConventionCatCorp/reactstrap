import { render, screen } from '@testing-library/react';
import { FormGroup } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('FormGroup', () => {
  it('should render with "fieldset" tag by default', () => {
    testForDefaultTag(FormGroup, 'fieldset');
  });

  it('should render children', () => {
    testForChildrenInComponent(FormGroup);
  });

  it('should render with "form-group" class', () => {
    testForDefaultClass(FormGroup, 'form-group');
  });

  it('should not render the removed default "mb-3" margin', () => {
    render(<FormGroup data-testid="group" />);
    expect(screen.getByTestId('group').className).toBe('form-group');
  });

  it('should disable a fieldset', () => {
    render(<FormGroup disabled data-testid="group" />);
    expect(screen.getByTestId('group')).toBeDisabled();
  });

  it('should not set "disabled" on other tags', () => {
    render(<FormGroup tag="div" disabled data-testid="group" />);
    expect(screen.getByTestId('group')).not.toHaveAttribute('disabled');
  });

  it('should render additional classes', () => {
    testForCustomClass(FormGroup);
  });

  it('should render custom tag', () => {
    testForCustomTag(FormGroup);
  });
});

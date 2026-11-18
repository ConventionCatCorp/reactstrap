import { render, screen } from '@testing-library/react';
import { FormText } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('FormText', () => {
  it('should render with "form" tag', () => {
    testForDefaultTag(FormText, 'small');
  });

  it('should render children', () => {
    testForChildrenInComponent(FormText);
  });

  it('should render with "form-text" class when not inline', () => {
    testForDefaultClass(FormText, 'form-text');
  });

  it('should not render with "form-text" class when inline', () => {
    render(<FormText inline>Yo!</FormText>);

    expect(screen.getByText('Yo!')).not.toHaveClass('form-text');
  });

  it('should render no color class by default', () => {
    render(<FormText>Yo!</FormText>);

    expect(screen.getByText('Yo!').className).toBe('form-text');
  });

  it('should render with "fg-${color}" class when color is provided', () => {
    render(<FormText color="danger">Yo!</FormText>);

    expect(screen.getByText('Yo!')).toHaveClass('form-text fg-danger');
  });

  it('should render with "fg-${level}" class for a foreground level', () => {
    render(<FormText color="3">Yo!</FormText>);

    expect(screen.getByText('Yo!')).toHaveClass('fg-3');
  });

  it('should render additional classes', () => {
    testForCustomClass(FormText);
  });

  it('should render custom tag', () => {
    testForCustomTag(FormText);
  });
});

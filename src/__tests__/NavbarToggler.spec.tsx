import { render, screen } from '@testing-library/react';
import { NavbarToggler } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
} from '../testUtils';

describe('NavbarToggler', () => {
  it('should have .btn-icon.navbar-toggler classes', () => {
    testForDefaultClass(NavbarToggler, 'btn-icon navbar-toggler');
  });

  it('should render an aria-hidden .navbar-toggler-icon', () => {
    render(<NavbarToggler />);
    const button = screen.getByRole('button', { name: 'Toggle navigation' });
    expect(button).toHaveAttribute('type', 'button');
    const icon = button.querySelector('.navbar-toggler-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('should render custom tag', () => {
    testForCustomTag(NavbarToggler);
  });

  it('should render children instead of navbar-toggler-icon', () => {
    testForChildrenInComponent(NavbarToggler);
  });

  it('should pass additional classNames', () => {
    testForCustomClass(NavbarToggler);
  });
});

import { render, screen } from '@testing-library/react';
import { BreadcrumbItem } from '..';
import {
  testForChildrenInComponent,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('BreadcrumbItem', () => {
  it('should render children', () => {
    testForChildrenInComponent(BreadcrumbItem);
  });

  it('should render "li" by default', () => {
    testForDefaultTag(BreadcrumbItem, 'li');
  });

  it('should render with the "breadcrumb-item" class', () => {
    testForDefaultClass(BreadcrumbItem, 'breadcrumb-item');
  });

  it('should not render with the "active" class by default', () => {
    render(<BreadcrumbItem>Yo!</BreadcrumbItem>);
    expect(screen.getByText('Yo!')).not.toHaveClass('active');
  });

  it('should set aria-current="page" (not the "active" class) when active', () => {
    render(<BreadcrumbItem active>Yo!</BreadcrumbItem>);
    expect(screen.getByText('Yo!')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Yo!')).not.toHaveClass('active');
  });

  it('should not set aria-current by default', () => {
    render(<BreadcrumbItem>Yo!</BreadcrumbItem>);
    expect(screen.getByText('Yo!')).not.toHaveAttribute('aria-current');
  });

  it('should render custom tag', () => {
    testForCustomTag(BreadcrumbItem);
  });
});

import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { BreadcrumbDivider, BreadcrumbLink } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('BreadcrumbLink', () => {
  it('should render children', () => {
    testForChildrenInComponent(BreadcrumbLink);
  });

  it('should render "a" by default', () => {
    testForDefaultTag(BreadcrumbLink, 'a');
  });

  it('should render with the "breadcrumb-link" class', () => {
    testForDefaultClass(BreadcrumbLink, 'breadcrumb-link');
  });

  it('should render additional classes', () => {
    testForCustomClass(BreadcrumbLink);
  });

  it('should render custom tag', () => {
    testForCustomTag(BreadcrumbLink);
  });

  it('should render the "active" class when active', () => {
    render(
      <BreadcrumbLink href="#" active>
        Yo!
      </BreadcrumbLink>,
    );
    expect(screen.getByText('Yo!')).toHaveClass('breadcrumb-link', 'active');
  });

  it('should forward innerRef and ref', () => {
    const innerRef = createRef<HTMLAnchorElement>();
    const ref = createRef<HTMLAnchorElement>();
    render(
      <>
        <BreadcrumbLink innerRef={innerRef}>a</BreadcrumbLink>
        <BreadcrumbLink ref={ref}>b</BreadcrumbLink>
      </>,
    );
    expect(innerRef.current).toBe(screen.getByText('a'));
    expect(ref.current).toBe(screen.getByText('b'));
  });
});

describe('BreadcrumbDivider', () => {
  it('should render an aria-hidden li.breadcrumb-divider', () => {
    render(<BreadcrumbDivider data-testid="d" />);
    const node = screen.getByTestId('d');
    expect(node.tagName).toBe('LI');
    expect(node).toHaveClass('breadcrumb-divider');
    expect(node).toHaveAttribute('aria-hidden', 'true');
    expect(node).toBeEmptyDOMElement();
  });

  it('should render custom content', () => {
    render(<BreadcrumbDivider data-testid="d">/</BreadcrumbDivider>);
    expect(screen.getByTestId('d')).toHaveTextContent('/');
  });
});

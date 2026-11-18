import { render, screen } from '@testing-library/react';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink } from '..';
import {
  testForChildrenInComponent,
  testForCustomTag,
  testForDefaultTag,
} from '../testUtils';

describe('Breadcrumb', () => {
  it('should render children', () => {
    testForChildrenInComponent(Breadcrumb);
  });

  it('should render "nav" by default', () => {
    testForDefaultTag(Breadcrumb, 'nav');
  });

  it('should render "ol" by default', () => {
    render(<Breadcrumb>Yo!</Breadcrumb>);
    expect(screen.getByText('Yo!').tagName.toLowerCase()).toMatch('ol');
  });

  it('should render with the "breadcrumb" class', () => {
    render(<Breadcrumb data-testid="test">Yo!</Breadcrumb>);
    expect(screen.getByText('Yo!')).toHaveClass('breadcrumb');
  });

  it('should render custom tag', () => {
    testForCustomTag(Breadcrumb);
  });

  it('should insert an empty divider between items', () => {
    const { container } = render(
      <Breadcrumb>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="/library">Library</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem active>
          <BreadcrumbLink active>Data</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>,
    );

    const list = container.querySelector('ol.breadcrumb')!;
    expect(Array.from(list.children).map((el) => el.className)).toEqual([
      'breadcrumb-item',
      'breadcrumb-divider',
      'breadcrumb-item',
      'breadcrumb-divider',
      'breadcrumb-item',
    ]);
    const dividers = list.querySelectorAll('.breadcrumb-divider');
    dividers.forEach((d) => {
      expect(d).toBeEmptyDOMElement();
      expect(d).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('should render custom divider content', () => {
    const { container } = render(
      <Breadcrumb divider="/">
        <BreadcrumbItem>A</BreadcrumbItem>
        <BreadcrumbItem>B</BreadcrumbItem>
      </Breadcrumb>,
    );
    expect(container.querySelector('.breadcrumb-divider')).toHaveTextContent(
      '/',
    );
  });

  it('should not insert dividers when divider is null', () => {
    const { container } = render(
      <Breadcrumb divider={null}>
        <BreadcrumbItem>A</BreadcrumbItem>
        <BreadcrumbItem>B</BreadcrumbItem>
      </Breadcrumb>,
    );
    expect(container.querySelector('.breadcrumb-divider')).toBeNull();
  });

  it('should skip non-element children and not add a divider for a single item', () => {
    const { container } = render(
      <Breadcrumb>
        {false}
        <BreadcrumbItem>A</BreadcrumbItem>
        {null}
      </Breadcrumb>,
    );
    expect(container.querySelector('.breadcrumb-divider')).toBeNull();
    expect(container.querySelectorAll('.breadcrumb-item')).toHaveLength(1);
  });
});

import { screen, render } from '@testing-library/react';
import { useContext } from 'react';
import { Navbar, NavbarContext } from '..';
import { testForCustomTag } from '../testUtils';

describe('Navbar', () => {
  it('should render .navbar markup', () => {
    const { container } = render(<Navbar />);
    expect(container).toContainHTML(
      '<nav class="navbar" ><div class="container-fluid" /></nav>',
    );
  });

  it('should render default .navbar-expand class', () => {
    render(<Navbar data-testid="navBar" expand />);
    expect(screen.getByTestId('navBar')).toHaveClass('navbar-expand');
  });

  it('should render breakpoint-prefixed navbar-expand classes', () => {
    render(<Navbar data-testid="navBar" expand="md" />);
    expect(screen.getByTestId('navBar')).toHaveClass('md:navbar-expand');
    expect(screen.getByTestId('navBar')).not.toHaveClass('navbar-expand-md');
  });

  it('should map expand="xxl" to 2xl:navbar-expand and xs to navbar-expand', () => {
    render(<Navbar data-testid="a" expand="xxl" />);
    render(<Navbar data-testid="b" expand="xs" />);
    expect(screen.getByTestId('a')).toHaveClass('2xl:navbar-expand');
    expect(screen.getByTestId('b')).toHaveClass('navbar-expand');
  });

  it('should render custom tag', () => {
    testForCustomTag(Navbar, {}, 'div');
  });

  it('should render role', () => {
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- verifies role pass-through
    const { container } = render(<Navbar role="navigation" />);
    expect(container).toContainHTML(
      '<nav role="navigation" class="navbar"><div class="container-fluid"></div></nav>',
    );
  });

  it('should support container options', () => {
    const { rerender, container } = render(<Navbar container={false} />);

    expect(container).toContainHTML('<nav class="navbar"></nav>');

    rerender(<Navbar container />);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="container"></div></nav>',
    );

    rerender(<Navbar container={'xs' as any} />);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="container"></div></nav>',
    );

    rerender(<Navbar container="sm" />);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="sm:container"></div></nav>',
    );

    rerender(<Navbar container="md" />);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="md:container"></div></nav>',
    );

    rerender(
      <div data-testid="navBarLg">
        <Navbar container="lg" />
      </div>,
    );
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="lg:container"></div></nav>',
    );

    rerender(<Navbar container="xl" />);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="xl:container"></div></nav>',
    );

    rerender(<Navbar container="2xl" />);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="2xl:container"></div></nav>',
    );

    rerender(<Navbar container="xxl" />);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="2xl:container"></div></nav>',
    );
  });

  it('should render children', () => {
    const { container } = render(<Navbar>Children</Navbar>);
    expect(container).toContainHTML(
      '<nav class="navbar"><div class="container-fluid">Children</div></nav>',
    );
  });

  it('should pass additional classNames', () => {
    render(<Navbar data-testid="navBar" className="extra" />);
    expect(screen.getByTestId('navBar')).toHaveClass('extra navbar');
  });

  it('should render prop based classes', () => {
    render(
      <Navbar
        data-testid="navBar"
        expand="sm"
        color="success"
        sticky="top"
        fixed="top"
      />,
    );
    const node = screen.getByTestId('navBar');
    expect(node).toHaveClass('bg-success');
    expect(node).toHaveClass('navbar');
    expect(node).toHaveClass('sm:navbar-expand');
    expect(node).toHaveClass('fixed-top');
    expect(node).toHaveClass('sticky-top');
    expect(node.className).not.toMatch(/navbar-(light|dark)/);
  });

  it('should tell descendants they are in a navbar', () => {
    function Probe() {
      return <span>{String(useContext(NavbarContext).inNavbar)}</span>;
    }
    render(<Probe />);
    expect(screen.getByText('false')).toBeInTheDocument();
    render(
      <Navbar>
        <Probe />
      </Navbar>,
    );
    expect(screen.getByText('true')).toBeInTheDocument();
  });
});

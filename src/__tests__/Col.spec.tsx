import { render, screen } from '@testing-library/react';
import { Col } from '..';

describe('Col', () => {
  it('should render default .col markup', () => {
    render(<Col data-testid="col" />);

    expect(screen.getByTestId('col')).toHaveClass('col');
  });

  it('should render children', () => {
    render(<Col data-testid="col">Children</Col>);

    expect(screen.getByText(/children/i)).toBeInTheDocument();
  });

  it('should pass additional classNames', () => {
    render(<Col className="extra" data-testid="col" />);

    expect(screen.getByTestId('col')).toHaveClass('extra');
  });

  it('should allow custom columns to be defined', () => {
    render(
      <Col
        widths={['base', 'jumbo']}
        {...({ base: '4', jumbo: '6' } as object)}
        data-testid="col"
      />,
    );

    expect(screen.getByTestId('col')).toHaveClass('col-4');
    expect(screen.getByTestId('col')).toHaveClass('jumbo:col-6');
    expect(screen.getByTestId('col')).not.toHaveClass('col');
  });

  it('should allow custom columns to be defined with objects', () => {
    render(
      <Col
        widths={['base', 'jumbo', 'spaceship']}
        {...({ spaceship: { size: 1, order: 2, offset: 4 } } as object)}
        data-testid="col"
      />,
    );

    expect(screen.getByTestId('col')).toHaveClass('spaceship:col-1');
    expect(screen.getByTestId('col')).toHaveClass('spaceship:order-2');
    expect(screen.getByTestId('col')).toHaveClass('spaceship:offset-4');
    expect(screen.getByTestId('col')).not.toHaveClass('col');
  });

  it('should pass col size specific classes as Strings', () => {
    render(<Col sm="6" data-testid="col" />);

    expect(screen.getByTestId('col')).toHaveClass('sm:col-6');
    expect(screen.getByTestId('col')).not.toHaveClass('col');
  });

  it('should pass col size specific classes as Numbers', () => {
    render(<Col sm={6} data-testid="col" />);

    expect(screen.getByTestId('col')).toHaveClass('sm:col-6');
    expect(screen.getByTestId('col')).not.toHaveClass('col');
  });

  it('should pass col size as flex with values "auto" or without value', () => {
    render(<Col xs="auto" sm data-testid="col" />);

    expect(screen.getByTestId('col')).not.toHaveClass('col');
    expect(screen.getByTestId('col')).toHaveClass('col-auto');
    expect(screen.getByTestId('col')).toHaveClass('sm:col');
  });

  it('should pass col size specific classes via Objects', () => {
    render(<Col sm={{ size: 6, order: 2, offset: 2 }} data-testid="col" />);

    expect(screen.getByTestId('col')).not.toHaveClass('col');
    expect(screen.getByTestId('col')).toHaveClass('sm:col-6');
    expect(screen.getByTestId('col')).toHaveClass('sm:order-2');
    expect(screen.getByTestId('col')).toHaveClass('sm:offset-2');
  });

  it('should pass col size specific classes via Objects including 0', () => {
    render(<Col sm={{ size: 6, order: 0, offset: 0 }} data-testid="col" />);

    expect(screen.getByTestId('col')).not.toHaveClass('col');
    expect(screen.getByTestId('col')).toHaveClass('sm:col-6');
    expect(screen.getByTestId('col')).toHaveClass('sm:order-0');
    expect(screen.getByTestId('col')).toHaveClass('sm:offset-0');
  });

  it('should pass col size when passing via object with size "auto"', () => {
    render(<Col sm={{ size: 'auto', offset: 2 }} data-testid="col" />);

    expect(screen.getByTestId('col')).toHaveClass('sm:col-auto');
    expect(screen.getByTestId('col')).not.toHaveClass('col');
  });

  it('should render unprefixed xs classes including order and offset', () => {
    render(
      <Col xs={{ size: 6, order: 'first', offset: 3 }} data-testid="col" />,
    );

    expect(screen.getByTestId('col')).toHaveClass(
      'col-6',
      'order-first',
      'offset-3',
    );
  });

  it('should emit 2xl: classes for the xxl prop', () => {
    render(<Col xxl={{ size: 4, order: 1 }} xl={3} data-testid="col" />);

    expect(screen.getByTestId('col')).toHaveClass(
      '2xl:col-4',
      '2xl:order-1',
      'xl:col-3',
    );
    expect(screen.getByTestId('col').className).not.toMatch(/xxl/);
  });

  it('should not emit v5 infix classes', () => {
    render(<Col md={4} lg="auto" data-testid="col" />);

    expect(screen.getByTestId('col')).toHaveClass('md:col-4', 'lg:col-auto');
    expect(screen.getByTestId('col')).not.toHaveClass('col-md-4');
    expect(screen.getByTestId('col')).not.toHaveClass('col-lg-auto');
  });

  it('should map prefix classes through cssModule', () => {
    render(
      <Col
        md={{ size: 6, offset: 1 }}
        cssModule={{ 'md:col-6': 'hashed-col', 'md:offset-1': 'hashed-offset' }}
        data-testid="col"
      />,
    );

    expect(screen.getByTestId('col')).toHaveClass(
      'hashed-col',
      'hashed-offset',
    );
  });

  it('should render custom tag', () => {
    render(<Col tag="main">Yo!</Col>);

    expect(screen.getByText(/yo!/i).tagName.toLowerCase()).toBe('main');
  });
});

import { render, screen } from '@testing-library/react';
import { Placeholder } from '..';
import { testForDefaultClass } from '../testUtils';

describe('Placeholder', () => {
  it('should render with "placeholder" class', () => {
    testForDefaultClass(Placeholder, 'placeholder');
  });

  it('should render column size', () => {
    render(<Placeholder data-testid="test" xs={7} />);
    expect(screen.getByTestId('test')).toHaveClass('col-7');
  });

  it('should render animation', () => {
    render(<Placeholder data-testid="test" tag="p" animation="glow" />);
    expect(screen.getByTestId('test')).toHaveClass('placeholder-glow');
  });

  it.each(['pulse', 'wave'] as const)(
    'should render the %s animation',
    (animation) => {
      render(<Placeholder data-testid="test" animation={animation} />);
      expect(screen.getByTestId('test')).toHaveClass(
        `placeholder-${animation}`,
      );
    },
  );

  it('should render color', () => {
    render(<Placeholder data-testid="test" xs={12} color="primary" />);
    expect(screen.getByTestId('test')).toHaveClass('bg-primary');
  });

  it('should render size', () => {
    render(<Placeholder data-testid="test" size="lg" xs={12} />);
    expect(screen.getByTestId('test')).toHaveClass('placeholder-lg');
  });

  it('should render different widths for different breakpoints', () => {
    render(<Placeholder data-testid="test" size="lg" xs={12} lg={8} />);
    const node = screen.getByTestId('test');
    expect(node).toHaveClass('lg:col-8');
    expect(node).toHaveClass('col-12');
  });

  it('should allow custom columns to be defined', () => {
    render(
      <Placeholder
        data-testid="test"
        widths={['base', 'jumbo']}
        {...({ base: '4', jumbo: '6' } as object)}
      />,
    );
    const node = screen.getByTestId('test');
    expect(node).toHaveClass('col-4');
    expect(node).toHaveClass('jumbo:col-6');
  });

  it('should allow custom columns to be defined with objects', () => {
    render(
      <Placeholder
        data-testid="test"
        widths={['base', 'jumbo', 'custom']}
        {...({ custom: { size: 1, order: 2, offset: 4 } } as object)}
      />,
    );
    const node = screen.getByTestId('test');
    expect(node).toHaveClass('custom:col-1');
    expect(node).toHaveClass('custom:order-2');
    expect(node).toHaveClass('custom:offset-4');
    expect(node).not.toHaveClass('col');
  });
});

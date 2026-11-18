import { render, screen } from '@testing-library/react';
import { PlaceholderButton } from '..';

describe('PlaceholderButton', () => {
  it('should render a placeholder', () => {
    render(<PlaceholderButton data-testid="endless" />);
    expect(screen.getByTestId('endless')).toBeInTheDocument();
  });

  it('should render size', () => {
    render(<PlaceholderButton data-testid="endless" xs={6} />);
    expect(screen.getByTestId('endless')).toHaveClass('col-6');
  });

  it('should render a disabled solid primary button by default', () => {
    render(<PlaceholderButton data-testid="endless" md={4} />);
    const node = screen.getByTestId('endless');
    expect(node).toHaveClass(
      'placeholder',
      'btn',
      'btn-solid',
      'theme-primary',
      'md:col-4',
    );
    expect(node).toBeDisabled();
  });

  it('should forward Button variant and color', () => {
    render(
      <PlaceholderButton
        data-testid="endless"
        variant="outline"
        color="danger"
      />,
    );
    expect(screen.getByTestId('endless')).toHaveClass(
      'btn-outline',
      'theme-danger',
    );
  });
});

import { render, screen } from '@testing-library/react';
import { Card } from '..';
import {
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
} from '../testUtils';

describe('Card', () => {
  it('should render with "card" class', () => {
    testForDefaultClass(Card, 'card');
  });

  it('should render with "theme-primary" class', () => {
    render(
      <Card body color="primary">
        Yo!
      </Card>,
    );

    expect(screen.getByText('Yo!')).toHaveClass('card card-body theme-primary');
    expect(screen.getByText('Yo!')).not.toHaveClass('bg-primary');
  });

  it('should render no theme class without a color', () => {
    render(<Card body>Yo!</Card>);

    expect(screen.getByText('Yo!').className).not.toMatch(/theme-|bg-/);
  });

  it('should render inverse as the dark color mode', () => {
    render(<Card inverse>Yo!</Card>);

    expect(screen.getByText('Yo!')).toHaveAttribute('data-bs-theme', 'dark');
    expect(screen.getByText('Yo!')).not.toHaveClass('text-white');
  });

  it('should not set data-bs-theme by default', () => {
    render(<Card>Yo!</Card>);

    expect(screen.getByText('Yo!')).not.toHaveAttribute('data-bs-theme');
  });

  it.each(['subtle', 'translucent'] as const)(
    'should render the %s variant',
    (variant) => {
      render(
        <Card variant={variant} color="info">
          Yo!
        </Card>,
      );

      expect(screen.getByText('Yo!')).toHaveClass(
        `card-${variant}`,
        'theme-info',
      );
    },
  );

  it('should render a horizontal card with "card-row"', () => {
    render(<Card row>Yo!</Card>);

    expect(screen.getByText('Yo!')).toHaveClass('card', 'card-row');
  });

  it('should render additional classes', () => {
    testForCustomClass(Card);
  });

  it('should render custom tag', () => {
    testForCustomTag(Card);
  });
});

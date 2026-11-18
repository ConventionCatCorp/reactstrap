import { render, screen } from '@testing-library/react';
import { Badge } from '..';
import {
  testForChildrenInComponent,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('Badge', () => {
  it('should render a span by default', () => {
    testForDefaultTag(Badge, 'span');
  });

  it('should render an anchor when when href is provided', () => {
    render(
      <Badge href="#" data-testid="badge">
        Yo!
      </Badge>,
    );
    expect(screen.getByTestId('badge').tagName.toLowerCase()).toBe('a');
  });

  it('should render a custom tag when provided', () => {
    testForCustomTag(Badge);
  });

  it('should render children', () => {
    testForChildrenInComponent(Badge);
  });

  it('should render badges with secondary color', () => {
    testForDefaultClass(Badge, 'theme-secondary');
  });

  it('should render a neutral badge when color is null', () => {
    render(
      <Badge color={null} data-testid="badge">
        Neutral
      </Badge>,
    );
    expect(screen.getByTestId('badge').className).toBe('badge');
  });

  it.each(['subtle', 'outline'] as const)(
    'should render the %s variant',
    (variant) => {
      render(
        <Badge variant={variant} data-testid="badge">
          Badge
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass(
        'badge',
        `badge-${variant}`,
        'theme-secondary',
      );
    },
  );

  it('should not add a class for the solid variant', () => {
    render(
      <Badge variant="solid" data-testid="badge">
        Badge
      </Badge>,
    );
    expect(screen.getByTestId('badge')).not.toHaveClass('badge-solid');
  });

  it('should render the large size', () => {
    render(
      <Badge size="lg" data-testid="badge">
        Badge
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveClass('badge-lg');
  });

  it('should render Badges with other colors', () => {
    render(
      <Badge color="danger" data-testid="badge">
        Danger Badge
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveClass('badge', 'theme-danger');
    expect(screen.getByTestId('badge')).not.toHaveClass('bg-danger');
  });

  it('should render Badges as pills', () => {
    render(
      <Badge pill data-testid="badge">
        Pill Badge
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveClass('rounded-pill');
  });
});

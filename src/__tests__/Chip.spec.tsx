import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Chip } from '..';
import {
  testForChildrenInComponent,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('Chip', () => {
  it('should render a span by default', () => {
    testForDefaultTag(Chip, 'span');
  });

  it('should have the chip class', () => {
    testForDefaultClass(Chip, 'chip');
  });

  it('should render a custom tag', () => {
    testForCustomTag(Chip);
  });

  it('should render children', () => {
    testForChildrenInComponent(Chip);
  });

  it('should add theme, active and disabled classes', () => {
    render(
      <Chip data-testid="c" color="success" active disabled>
        x
      </Chip>,
    );
    const chip = screen.getByTestId('c');
    expect(chip).toHaveClass('chip theme-success active disabled');
    expect(chip).toHaveAttribute('aria-disabled', 'true');
  });

  it('should be neutral and not dismissible by default', () => {
    render(<Chip data-testid="c" />);
    expect(screen.getByTestId('c').className).toBe('chip');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should wrap the icon in span.chip-icon', () => {
    render(<Chip icon={<svg data-testid="icon" />}>Tag</Chip>);
    expect(screen.getByTestId('icon').parentElement).toHaveClass('chip-icon');
  });

  it('should render a dismiss button calling onDismiss', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<Chip onDismiss={onDismiss}>Tag</Chip>);
    const button = screen.getByRole('button', { name: 'Remove' });
    expect(button).toHaveClass('chip-dismiss');
    expect(button).toHaveAttribute('type', 'button');
    expect(button.querySelector('svg')).toBeInTheDocument();
    await user.click(button);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('should take a custom dismiss label, icon and props', () => {
    render(
      <Chip
        onDismiss={() => {}}
        dismissLabel="Delete tag"
        dismissIcon="×"
        dismissProps={{ tabIndex: -1, className: 'extra' }}
      >
        Tag
      </Chip>,
    );
    const button = screen.getByRole('button', { name: 'Delete tag' });
    expect(button).toHaveTextContent('×');
    expect(button).toHaveClass('chip-dismiss extra');
    expect(button).toHaveAttribute('tabindex', '-1');
  });

  it('should disable the dismiss button when disabled', () => {
    render(
      <Chip onDismiss={() => {}} disabled>
        Tag
      </Chip>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

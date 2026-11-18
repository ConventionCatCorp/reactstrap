import { render, screen } from '@testing-library/react';
import { Stepper, StepperItem } from '..';
import {
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('Stepper', () => {
  it('should render an ol by default', () => {
    testForDefaultTag(Stepper, 'ol');
  });

  it('should have the stepper class', () => {
    testForDefaultClass(Stepper, 'stepper');
  });

  it('should render a custom tag', () => {
    testForCustomTag(Stepper);
  });

  it('should render a custom class', () => {
    testForCustomClass(Stepper);
  });

  it('should be vertical by default', () => {
    render(<Stepper data-testid="s" />);
    expect(screen.getByTestId('s').className).toBe('stepper');
  });

  it.each([
    [true, 'stepper-horizontal'],
    ['md', 'md:stepper-horizontal'],
    ['xl', 'xl:stepper-horizontal'],
    ['2xl', '2xl:stepper-horizontal'],
    ['xxl', '2xl:stepper-horizontal'],
  ] as const)('should map horizontal=%s to %s', (horizontal, cls) => {
    render(<Stepper data-testid="s" horizontal={horizontal} />);
    expect(screen.getByTestId('s')).toHaveClass('stepper', cls);
  });

  it('should wrap in div.stepper-overflow', () => {
    render(<Stepper data-testid="s" overflow overflowProps={{ id: 'wrap' }} />);
    const wrapper = screen.getByTestId('s').parentElement!;
    expect(wrapper.tagName).toBe('DIV');
    expect(wrapper).toHaveClass('stepper-overflow');
    expect(wrapper).toHaveAttribute('id', 'wrap');
  });
});

describe('StepperItem', () => {
  it('should render an li by default', () => {
    testForDefaultTag(StepperItem, 'li');
  });

  it('should have the stepper-item class', () => {
    testForDefaultClass(StepperItem, 'stepper-item');
  });

  it('should render a custom tag', () => {
    testForCustomTag(StepperItem);
  });

  it('should add active and theme classes', () => {
    render(<StepperItem data-testid="i" active color="success" />);
    expect(screen.getByTestId('i')).toHaveClass(
      'stepper-item active theme-success',
    );
    expect(screen.getByTestId('i')).not.toHaveAttribute('aria-current');
  });

  it('should mark the current step and imply active', () => {
    render(<StepperItem data-testid="i" current />);
    expect(screen.getByTestId('i')).toHaveClass('active');
    expect(screen.getByTestId('i')).toHaveAttribute('aria-current', 'step');
  });
});

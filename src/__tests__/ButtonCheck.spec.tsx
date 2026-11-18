import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ButtonCheck } from '..';

describe('ButtonCheck', () => {
  it('should render a label wrapping a checkbox', () => {
    render(<ButtonCheck>Bold</ButtonCheck>);
    const input = screen.getByRole('checkbox', { name: 'Bold' });
    const label = input.parentElement!;
    expect(label.tagName).toBe('LABEL');
    expect(label.className).toBe('btn-check btn btn-outline theme-secondary');
    expect(input).toHaveAttribute('type', 'checkbox');
    expect(input).not.toHaveAttribute('class');
  });

  it('should render a radio', () => {
    render(
      <ButtonCheck type="radio" name="r">
        A
      </ButtonCheck>,
    );
    expect(screen.getByRole('radio', { name: 'A' })).toHaveAttribute(
      'name',
      'r',
    );
  });

  it('should apply variant, color and size to the label', () => {
    render(
      <ButtonCheck variant="solid" color="primary" size="sm">
        A
      </ButtonCheck>,
    );
    expect(screen.getByRole('checkbox').parentElement).toHaveClass(
      'btn-solid theme-primary btn-sm',
    );
  });

  it('should omit the theme class with color={null}', () => {
    render(<ButtonCheck color={null}>A</ButtonCheck>);
    expect(screen.getByRole('checkbox').parentElement!.className).not.toMatch(
      /theme-/,
    );
  });

  it('should put className/style on the label and other attributes + ref on the input', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <ButtonCheck
        className="x"
        style={{ width: 10 }}
        id="id"
        disabled
        innerRef={ref}
      >
        A
      </ButtonCheck>,
    );
    const input = screen.getByRole('checkbox');
    expect(input.parentElement).toHaveClass('x');
    expect(input.parentElement).toHaveStyle({ width: '10px' });
    expect(input).toHaveAttribute('id', 'id');
    expect(input).toBeDisabled();
    expect(ref.current).toBe(input);
  });

  it('should toggle when the label is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ButtonCheck onChange={onChange}>A</ButtonCheck>);
    await user.click(screen.getByText('A'));
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

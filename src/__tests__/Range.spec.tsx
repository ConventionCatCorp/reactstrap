import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Range } from '..';

const fill = (el: Element | null) =>
  (el as HTMLElement).style.getPropertyValue('--bs-range-fill');

describe('Range', () => {
  it('should render the wrapper and input', () => {
    const { container } = render(<Range />);
    const wrapper = container.firstElementChild!;
    const input = screen.getByRole('slider');
    expect(wrapper.tagName).toBe('DIV');
    expect(wrapper.className).toBe('form-range');
    expect(input.parentElement).toBe(wrapper);
    expect(input.className).toBe('form-range-input');
    expect(input).toHaveAttribute('type', 'range');
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '100');
  });

  it('should default to the midpoint fill', () => {
    const { container } = render(<Range />);
    expect(fill(container.firstElementChild)).toBe('0.5');
  });

  it('should compute the fill from defaultValue, min and max', () => {
    const { container } = render(<Range min={10} max={20} defaultValue={12} />);
    expect(fill(container.firstElementChild)).toBe('0.2');
  });

  it('should fill 0 for an empty span', () => {
    const { container } = render(<Range min={5} max={5} />);
    expect(fill(container.firstElementChild)).toBe('0');
  });

  it('should merge the wrapper style', () => {
    const { container } = render(
      <Range style={{ width: 100 }} defaultValue={25} />,
    );
    expect(container.firstElementChild).toHaveStyle({ width: '100px' });
    expect(fill(container.firstElementChild)).toBe('0.25');
  });

  it('should put className/color on the wrapper and inputClassName/attributes/ref on the input', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Range
        className="w"
        color="success"
        inputClassName="i"
        id="r"
        name="n"
        disabled
        innerRef={ref}
      />,
    );
    const input = screen.getByRole('slider');
    expect(container.firstElementChild).toHaveClass(
      'form-range w theme-success',
    );
    expect(input).toHaveClass('form-range-input i');
    expect(input).toHaveAttribute('id', 'r');
    expect(input).toHaveAttribute('name', 'n');
    expect(input).toBeDisabled();
    expect(ref.current).toBe(input);
  });

  it('should accept a React 19 ref', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Range ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('slider'));
  });

  it('should render valid/invalid on the input', () => {
    const { container, rerender } = render(<Range invalid />);
    const input = screen.getByRole('slider');
    expect(input).toHaveClass('is-invalid');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(container.firstElementChild).not.toHaveClass('is-invalid');
    rerender(<Range valid />);
    expect(input).toHaveClass('is-valid');
  });

  it('should update the fill and call onChange/onValueChange when uncontrolled', () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    const { container } = render(
      <Range
        defaultValue={10}
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.change(screen.getByRole('slider'), { target: { value: '80' } });
    expect(fill(container.firstElementChild)).toBe('0.8');
    expect(onValueChange).toHaveBeenCalledWith(80);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0].target.value).toBe('80');
  });

  it('should follow a controlled value', () => {
    function Controlled() {
      const [value, setValue] = useState(20);
      return (
        <>
          <Range value={value} onValueChange={setValue} bubble />
          <button type="button" onClick={() => setValue(60)}>
            set
          </button>
        </>
      );
    }
    const { container } = render(<Controlled />);
    const wrapper = container.querySelector('.form-range');
    expect(fill(wrapper)).toBe('0.2');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '40' } });
    expect(fill(wrapper)).toBe('0.4');
    expect(container.querySelector('.tooltip-inner')).toHaveTextContent('40');
    fireEvent.click(screen.getByText('set'));
    expect(fill(wrapper)).toBe('0.6');
    expect(screen.getByRole('slider')).toHaveValue('60');
  });

  it('should keep a controlled value the parent does not update', () => {
    const { container } = render(<Range value={30} />);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '90' } });
    expect(screen.getByRole('slider')).toHaveValue('30');
    expect(fill(container.firstElementChild)).toBe('0.3');
  });

  it('should read back the value the browser clamped', () => {
    const { container } = render(<Range defaultValue={500} />);
    expect(screen.getByRole('slider')).toHaveValue('100');
    expect(fill(container.firstElementChild)).toBe('1');
  });

  it('should read back the value restored by a native form reset', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <form data-testid="form">
        <Range defaultValue={20} onValueChange={onValueChange} />
      </form>,
    );
    const wrapper = container.querySelector('.form-range');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '70' } });
    expect(fill(wrapper)).toBe('0.7');
    await act(async () => {
      (screen.getByTestId('form') as HTMLFormElement).reset();
      await new Promise((resolve) => setTimeout(resolve));
    });
    expect(screen.getByRole('slider')).toHaveValue('20');
    expect(fill(wrapper)).toBe('0.2');
    expect(onValueChange).toHaveBeenLastCalledWith(20);
  });

  it('should ignore a canceled form reset', async () => {
    const { container } = render(
      <form data-testid="form" onReset={(e) => e.preventDefault()}>
        <Range defaultValue={20} />
      </form>,
    );
    fireEvent.change(screen.getByRole('slider'), { target: { value: '70' } });
    await act(async () => {
      (screen.getByTestId('form') as HTMLFormElement).reset();
      await new Promise((resolve) => setTimeout(resolve));
    });
    expect(screen.getByRole('slider')).toHaveValue('70');
    expect(fill(container.querySelector('.form-range'))).toBe('0.7');
  });

  it('should render the bubble with the formatted value', () => {
    const { container } = render(
      <Range bubble defaultValue={42} formatter={(n) => `${n}%`} />,
    );
    const bubble = container.querySelector<HTMLElement>('.form-range-bubble')!;
    expect(bubble.tagName).toBe('DIV');
    expect(bubble).toHaveClass('form-range-bubble tooltip bs-tooltip-top show');
    expect(bubble).toHaveAttribute('aria-hidden', 'true');
    expect(bubble.querySelector('.tooltip-arrow')).toBeInTheDocument();
    expect(bubble.querySelector('.tooltip-inner')).toHaveTextContent('42%');
  });

  it('should not render a bubble by default', () => {
    const { container } = render(<Range />);
    expect(container.querySelector('.form-range-bubble')).toBeNull();
  });

  it('should render ticks as a datalist and a tick grid', () => {
    const { container } = render(
      <Range
        min={0}
        max={10}
        ticks={[10, { value: 5, label: 'Mid' }, 0, 20]}
      />,
    );
    const input = screen.getByRole('slider');
    const datalist = container.querySelector('datalist')!;
    expect(input).toHaveAttribute('list', datalist.id);
    expect(
      Array.from(datalist.querySelectorAll('option')).map((o) => o.value),
    ).toEqual(['10', '5', '0', '20']);

    const grid = container.querySelector<HTMLElement>('.form-range-ticks')!;
    expect(grid).toHaveAttribute('aria-hidden', 'true');
    // Sorted and clamped stops: 0, 0, 0.5, 1, 1 between [0 … 1]
    expect(grid.style.gridTemplateColumns).toBe('0fr 0.5fr 0.5fr 0fr 0fr');
    const ticks = grid.querySelectorAll<HTMLElement>('.form-range-tick');
    expect(ticks).toHaveLength(4);
    expect(Array.from(ticks).map((t) => t.style.gridColumnStart)).toEqual([
      '2',
      '3',
      '4',
      '5',
    ]);
    expect(ticks[1]!.querySelector('.form-range-tick-label')).toHaveTextContent(
      'Mid',
    );
    expect(ticks[0]!.querySelector('.form-range-tick-label')).toBeNull();
  });

  it('should not render ticks or a list attribute without ticks', () => {
    const { container } = render(<Range ticks={[]} />);
    expect(container.querySelector('datalist')).toBeNull();
    expect(container.querySelector('.form-range-ticks')).toBeNull();
    expect(screen.getByRole('slider')).not.toHaveAttribute('list');
  });
});

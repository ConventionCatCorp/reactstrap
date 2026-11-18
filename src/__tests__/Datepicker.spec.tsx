import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { offset } from '@floating-ui/react-dom';
import { Datepicker, DatepickerCalendar } from '../datepicker';
import { lastFloating, middleware } from '../testUtils';

// Vanilla Calendar Pro reads `prefers-color-scheme` for `selectedTheme: 'system'`.
beforeAll(() => {
  window.matchMedia ??= ((media: string) => ({
    matches: false,
    media,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});

afterEach(() => {
  vi.useRealTimers();
});

const dateBtn = (iso: string) =>
  document.querySelector<HTMLElement>(
    `[data-vc-date="${iso}"] [data-vc-date-btn]`,
  )!;
const calendarEl = () =>
  document.querySelector<HTMLElement>('[data-vc="calendar"]');
const march2024 = { selectedMonth: 2, selectedYear: 2024 } as const;
const isoFormat = (d: Date) =>
  `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;

describe('Datepicker', () => {
  it('renders a read-only form-control input with dialog ARIA', () => {
    render(<Datepicker placeholder="Pick" className="extra" />);
    const input = screen.getByPlaceholderText('Pick');
    expect(input).toHaveClass('form-control', 'extra');
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveAttribute('aria-haspopup', 'dialog');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(calendarEl()).toBeNull();
  });

  it('opens on focus with an empty VCP root marked data-vc-input', async () => {
    const onToggle = vi.fn();
    render(<Datepicker placeholder="Pick" onToggle={onToggle} />);
    const input = screen.getByPlaceholderText('Pick');
    await userEvent.click(input);
    expect(onToggle).toHaveBeenCalledWith(true);
    const dialog = screen.getByRole('dialog', { name: 'Choose date' });
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-controls', dialog.id);
    const cal = calendarEl()!;
    expect(dialog).toContainElement(cal);
    expect(cal).toHaveAttribute('data-vc-input', '');
    expect(cal).toHaveClass('vc');
    expect(cal.querySelectorAll('[data-vc-date-btn]').length).toBeGreaterThan(
      27,
    );
  });

  it('floats against the input with bottom-start, offset 4, flip, shift', async () => {
    render(<Datepicker placeholder="Pick" strategy="fixed" />);
    await userEvent.click(screen.getByPlaceholderText('Pick'));
    const opts = lastFloating();
    expect(opts.elements?.reference).toBe(screen.getByPlaceholderText('Pick'));
    expect(opts.placement).toBe('bottom-start');
    expect(opts.strategy).toBe('fixed');
    expect(opts.whileElementsMounted).toBeTypeOf('function');
    expect(middleware('offset')?.options).toBe(4);
    expect(middleware('flip')).toBeDefined();
    expect(middleware('shift')).toBeDefined();
    expect(screen.getByRole('dialog')).toHaveAttribute(
      'data-bs-placement',
      'bottom-start',
    );
  });

  it('merges middleware by name and honours flip={false}', () => {
    render(<Datepicker defaultOpen flip={false} middleware={[offset(10)]} />);
    expect(middleware('offset')?.options).toBe(10);
    expect(middleware('flip')).toBeUndefined();
  });

  it('positions against the enclosing .form-adorn, or positionElement', () => {
    const { rerender } = render(
      <div className="form-adorn" data-testid="adorn">
        <Datepicker defaultOpen ghost />
      </div>,
    );
    expect(screen.getByRole('textbox')).toHaveClass('form-ghost');
    expect(screen.getByRole('textbox')).not.toHaveClass('form-control');
    expect(lastFloating().elements?.reference).toBe(
      screen.getByTestId('adorn'),
    );
    rerender(
      <>
        <div data-testid="anchor" />
        <div className="form-adorn">
          <Datepicker
            defaultOpen
            positionElement={() => screen.getByTestId('anchor')}
          />
        </div>
      </>,
    );
    expect(lastFloating().elements?.reference).toBe(
      screen.getByTestId('anchor'),
    );
  });

  it('closes on outside pointerdown and focusin, not inside', async () => {
    render(
      <>
        <Datepicker placeholder="Pick" />
        <button type="button">Other</button>
      </>,
    );
    await userEvent.click(screen.getByPlaceholderText('Pick'));
    fireEvent.pointerDown(calendarEl()!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByPlaceholderText('Pick'));
    act(() => screen.getByText('Other').focus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the input without reopening', async () => {
    render(<Datepicker placeholder="Pick" vcpOptions={march2024} />);
    const input = screen.getByPlaceholderText('Pick');
    await userEvent.click(input);
    act(() => dateBtn('2024-03-10').focus());
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(input).toHaveFocus();
    // ArrowDown reopens.
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('selects, formats and auto-closes 100ms after a single selection', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    render(
      <Datepicker
        placeholder="Pick"
        onChange={onChange}
        dateFormat={isoFormat}
        name="day"
        vcpOptions={march2024}
      />,
    );
    const input = screen.getByPlaceholderText('Pick');
    await user.click(input);
    await user.click(dateBtn('2024-03-10'));
    expect(onChange).toHaveBeenCalledWith(['2024-03-10']);
    expect(input).toHaveValue('2024/3/10');
    expect(document.querySelector('input[name="day"]')).toHaveValue(
      '2024-03-10',
    );
    act(() => vi.advanceTimersByTime(99));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // Focus was in the calendar: back to the input, popup stays closed.
    expect(input).toHaveFocus();
  });

  it('range: closes only after the second date; joins with an en dash', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <Datepicker
        placeholder="Pick"
        selectionMode="multiple-ranged"
        dateFormat={isoFormat}
        vcpOptions={march2024}
      />,
    );
    await user.click(screen.getByPlaceholderText('Pick'));
    await user.click(dateBtn('2024-03-10'));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(dateBtn('2024-03-14'));
    expect(screen.getByPlaceholderText('Pick')).toHaveValue(
      '2024/3/10 – 2024/3/14',
    );
    act(() => vi.advanceTimersByTime(100));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('multiple: joins with a comma and stays open', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <Datepicker
        placeholder="Pick"
        selectionMode="multiple"
        dateFormat={isoFormat}
        vcpOptions={march2024}
      />,
    );
    await user.click(screen.getByPlaceholderText('Pick'));
    await user.click(dateBtn('2024-03-10'));
    await user.click(dateBtn('2024-03-12'));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Pick')).toHaveValue(
      '2024/3/10, 2024/3/12',
    );
  });

  it('formats with Intl.DateTimeFormat options and locale', () => {
    render(
      <Datepicker
        placeholder="Pick"
        defaultValue={['2024-03-05']}
        locale="en-US"
        dateFormat={{ year: 'numeric', month: 'long', day: 'numeric' }}
      />,
    );
    expect(screen.getByPlaceholderText('Pick')).toHaveValue('March 5, 2024');
  });

  it('controlled value: VCP follows the prop and onChange reports clicks', async () => {
    function Controlled() {
      const [value, setValue] = useState(['2024-03-05']);
      return (
        <>
          <Datepicker
            placeholder="Pick"
            value={value}
            onChange={setValue}
            dateFormat={isoFormat}
          />
          <button type="button" onClick={() => setValue(['2024-03-20'])}>
            Set
          </button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByPlaceholderText('Pick'));
    // Opened on the month of the value.
    expect(document.querySelector('[data-vc-date-selected]')).toHaveAttribute(
      'data-vc-date',
      '2024-03-05',
    );
    fireEvent.click(dateBtn('2024-03-07'));
    expect(screen.getByPlaceholderText('Pick')).toHaveValue('2024/3/7');
  });

  it('controlled value: a rejected click is reverted', async () => {
    const onChange = vi.fn();
    render(
      <Datepicker
        placeholder="Pick"
        value={['2024-03-05']}
        onChange={onChange}
        defaultOpen
      />,
    );
    act(() => dateBtn('2024-03-07').click());
    expect(onChange).toHaveBeenCalledWith(['2024-03-07']);
    expect(document.querySelector('[data-vc-date-selected]')).toHaveAttribute(
      'data-vc-date',
      '2024-03-05',
    );
  });

  it('controlled isOpen', () => {
    const { rerender } = render(<Datepicker placeholder="Pick" isOpen />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    rerender(<Datepicker placeholder="Pick" isOpen={false} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps data-vc-input across option updates', () => {
    const { rerender } = render(
      <Datepicker defaultOpen min="2024-01-01" vcpOptions={march2024} />,
    );
    rerender(
      <Datepicker
        defaultOpen
        min="2024-03-08"
        firstWeekday={0}
        vcpOptions={march2024}
      />,
    );
    const cal = calendarEl()!;
    expect(cal).toHaveAttribute('data-vc-input', '');
    expect(dateBtn('2024-03-07').closest('[data-vc-date]')).toHaveAttribute(
      'data-vc-date-disabled',
    );
  });

  it('button trigger toggles on click and shows the selection', async () => {
    render(
      <Datepicker
        trigger="button"
        className="btn"
        defaultValue={['2024-03-05']}
        dateFormat={isoFormat}
      >
        Pick a date
      </Datepicker>,
    );
    const button = screen.getByRole('button', { name: '2024/3/5' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('btn');
    expect(button).not.toHaveClass('form-control');
    await userEvent.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await userEvent.click(button);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('button trigger shows children while empty', () => {
    render(<Datepicker trigger="button">Pick a date</Datepicker>);
    expect(
      screen.getByRole('button', { name: 'Pick a date' }),
    ).toBeInTheDocument();
  });

  it('does not open while disabled', async () => {
    render(<Datepicker placeholder="Pick" disabled name="d" />);
    fireEvent.focus(screen.getByPlaceholderText('Pick'));
    fireEvent.click(screen.getByPlaceholderText('Pick'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('input[name="d"]')).toBeDisabled();
  });

  it('copies the inherited data-bs-theme (or theme) onto the calendar', () => {
    const { rerender } = render(
      <div data-bs-theme="dark">
        <Datepicker defaultOpen container="body" />
      </div>,
    );
    expect(calendarEl()).toHaveAttribute('data-bs-theme', 'dark');
    expect(calendarEl()).toHaveAttribute('data-vc-theme', 'dark');
    expect(calendarEl()!.closest('[role="dialog"]')!.parentElement).toBe(
      document.body,
    );
    rerender(
      <div data-bs-theme="dark">
        <Datepicker defaultOpen container="body" theme="light" />
      </div>,
    );
    expect(calendarEl()).toHaveAttribute('data-bs-theme', 'light');
  });

  it('forwards innerRef and ref to the trigger', () => {
    const innerRef = createRef<HTMLInputElement | HTMLButtonElement>();
    const ref = createRef<HTMLInputElement | HTMLButtonElement>();
    render(<Datepicker placeholder="a" innerRef={innerRef} />);
    render(<Datepicker placeholder="b" ref={ref} />);
    expect(innerRef.current).toBe(screen.getByPlaceholderText('a'));
    expect(ref.current).toBe(screen.getByPlaceholderText('b'));
  });

  it('destroys the calendar on close', async () => {
    render(<Datepicker placeholder="Pick" />);
    await userEvent.click(screen.getByPlaceholderText('Pick'));
    expect(calendarEl()).not.toBeNull();
    await userEvent.keyboard('{Escape}');
    expect(calendarEl()).toBeNull();
  });
});

describe('DatepickerCalendar', () => {
  it('renders an inline calendar (no data-vc-input) and a hidden input', async () => {
    const onChange = vi.fn();
    render(
      <DatepickerCalendar
        className="wrap"
        data-testid="wrap"
        name="dates"
        selectionMode="multiple"
        defaultValue={['2024-03-05']}
        onChange={onChange}
      />,
    );
    const wrap = screen.getByTestId('wrap');
    expect(wrap).toHaveClass('wrap');
    const cal = calendarEl()!;
    expect(wrap).toContainElement(cal);
    expect(cal).not.toHaveAttribute('data-vc-input');
    await userEvent.click(dateBtn('2024-03-07'));
    expect(onChange).toHaveBeenCalledWith(['2024-03-05', '2024-03-07']);
    expect(document.querySelector('input[name="dates"]')).toHaveValue(
      '2024-03-05,2024-03-07',
    );
  });

  it('shows two months with displayMonthsCount', () => {
    render(
      <DatepickerCalendar
        displayMonthsCount={2}
        defaultValue={['2024-03-05']}
      />,
    );
    expect(calendarEl()).toHaveAttribute('data-vc-type', 'multiple');
    expect(document.querySelectorAll('[data-vc="column"]')).toHaveLength(2);
  });

  it('follows the ancestor data-bs-theme live', async () => {
    render(
      <div data-bs-theme="light" data-testid="root">
        <DatepickerCalendar />
      </div>,
    );
    expect(calendarEl()).toHaveAttribute('data-bs-theme', 'light');
    await act(async () => {
      screen.getByTestId('root').setAttribute('data-bs-theme', 'dark');
    });
    expect(calendarEl()).toHaveAttribute('data-bs-theme', 'dark');
  });
});

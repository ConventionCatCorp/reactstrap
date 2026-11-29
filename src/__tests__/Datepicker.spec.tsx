import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { offset } from '@floating-ui/react-dom';
import { Datepicker, DatepickerCalendar } from '../datepicker';
import { lastFloating, middleware } from '../testUtils';

// Vanilla Calendar Pro reads `prefers-color-scheme` for `selectedTheme: 'system'`; Datepicker
// reads `(width < 576px)`. `narrow` flips the latter.
let narrow = false;
const matchMedia = ((media: string) => ({
  matches: narrow && media.includes('576px'),
  media,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia;

// jsdom hides every `[popover]` (it never matches `:popover-open`) and has no `showPopover`.
const proto = HTMLElement.prototype;
const original = {
  matchMedia: window.matchMedia,
  showPopover: proto.showPopover,
  hidePopover: proto.hidePopover,
};
const popoverStyle = document.createElement('style');
popoverStyle.textContent = '[data-test-popover-open] { display: block; }';
beforeAll(() => {
  window.matchMedia = matchMedia;
  proto.showPopover = function showPopover(this: HTMLElement) {
    this.dataset.testPopoverOpen = '';
  };
  proto.hidePopover = function hidePopover(this: HTMLElement) {
    delete this.dataset.testPopoverOpen;
  };
  document.head.append(popoverStyle);
});
afterAll(() => {
  Object.assign(window, { matchMedia: original.matchMedia });
  Object.assign(proto, {
    showPopover: original.showPopover,
    hidePopover: original.hidePopover,
  });
  popoverStyle.remove();
});

afterEach(() => {
  vi.useRealTimers();
  narrow = false;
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
const usNumeric = {
  month: '2-digit',
  day: '2-digit',
  year: 'numeric',
} as const;

describe('Datepicker', () => {
  it('renders an editable form-control input with dialog ARIA', () => {
    render(<Datepicker placeholder="Pick" className="extra" />);
    const input = screen.getByPlaceholderText('Pick');
    expect(input).toHaveClass('form-control', 'extra');
    expect(input).not.toHaveAttribute('readonly');
    expect(input).toHaveAttribute('data-bs-toggle', 'datepicker');
    expect(input).toHaveAttribute('aria-haspopup', 'dialog');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(calendarEl()).toBeNull();
  });

  it('is read-only for multiple dates and ranges, or with readOnly', () => {
    render(
      <>
        <Datepicker placeholder="multi" selectionMode="multiple" />
        <Datepicker placeholder="range" selectionMode="multiple-ranged" />
        <Datepicker placeholder="ro" readOnly />
      </>,
    );
    for (const p of ['multi', 'range', 'ro'])
      expect(screen.getByPlaceholderText(p)).toHaveAttribute('readonly');
  });

  it('opens on focus: the VCP root is the popover dialog', async () => {
    const onToggle = vi.fn();
    render(<Datepicker placeholder="Pick" onToggle={onToggle} />);
    const input = screen.getByPlaceholderText('Pick');
    await userEvent.click(input);
    expect(onToggle).toHaveBeenCalledWith(true);
    const dialog = screen.getByRole('dialog', { name: 'Choose date' });
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-controls', dialog.id);
    expect(calendarEl()).toBe(dialog);
    expect(dialog).toHaveAttribute('popover', 'manual');
    expect(dialog).toHaveAttribute('data-test-popover-open');
    expect(dialog).toHaveAttribute('data-vc-input', '');
    expect(dialog).toHaveAttribute('data-vc-position', 'bottom');
    expect(dialog).not.toHaveAttribute('data-vc-calendar-hidden');
    expect(dialog).toHaveClass('vc');
    expect(
      dialog.querySelectorAll('[data-vc-date-btn]').length,
    ).toBeGreaterThan(27);
    // Focus stays in the input.
    expect(input).toHaveFocus();
  });

  it('names the popup after the field label, or calendarLabel', async () => {
    const { rerender } = render(
      <>
        <label htmlFor="d">Departure date</label>
        <Datepicker id="d" />
      </>,
    );
    await userEvent.click(screen.getByRole('textbox'));
    expect(
      screen.getByRole('dialog', { name: 'Departure date' }),
    ).toBeInTheDocument();
    rerender(
      <>
        <label htmlFor="d">Departure date</label>
        <Datepicker id="d" calendarLabel="Pick departure" />
      </>,
    );
    expect(
      screen.getByRole('dialog', { name: 'Pick departure' }),
    ).toBeInTheDocument();
  });

  it('keeps role and label when VCP re-renders the root (month view)', async () => {
    render(<Datepicker defaultOpen calendarLabel="Cal" />);
    await userEvent.click(
      document.querySelector<HTMLElement>('[data-vc="month"]')!,
    );
    expect(document.querySelector('[data-vc="months"]')).not.toBeNull();
    expect(screen.getByRole('dialog', { name: 'Cal' })).toBe(calendarEl());
  });

  it('applies popupClassName to the calendar root', () => {
    render(<Datepicker defaultOpen popupClassName="my-pop" />);
    expect(calendarEl()).toHaveClass('vc', 'my-pop');
  });

  it('floats fixed against the input with offset, flip, shift and size', async () => {
    render(<Datepicker placeholder="Pick" />);
    await userEvent.click(screen.getByPlaceholderText('Pick'));
    const opts = lastFloating();
    expect(opts.elements?.reference).toBe(screen.getByPlaceholderText('Pick'));
    expect(opts.placement).toBe('bottom-start');
    expect(opts.strategy).toBe('fixed');
    expect(opts.transform).toBe(false);
    expect(opts.whileElementsMounted).toBeTypeOf('function');
    expect(middleware('offset')?.options).toBe(4);
    expect(middleware('flip')?.options).toEqual({ padding: 8 });
    expect(middleware('shift')?.options).toEqual({
      padding: 8,
      crossAxis: true,
    });
    expect(middleware('size')).toBeDefined();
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

  it('marks a top placement with data-vc-position="top"', async () => {
    render(<Datepicker defaultOpen placement="top-start" />);
    // Floating UI resolves the placement asynchronously.
    await act(async () => {});
    expect(calendarEl()).toHaveAttribute('data-vc-position', 'top');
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

  it('shows one month below 576px', () => {
    narrow = true;
    render(<Datepicker defaultOpen displayMonthsCount={2} />);
    expect(calendarEl()).toHaveAttribute('data-vc-type', 'default');
    expect(document.querySelectorAll('[data-vc="column"]')).toHaveLength(0);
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

  it('closes when an enclosing dialog closes', () => {
    render(
      <dialog open data-testid="dlg">
        <Datepicker defaultOpen />
      </dialog>,
    );
    expect(calendarEl()).not.toBeNull();
    act(() => {
      screen.getByTestId('dlg').dispatchEvent(new Event('close'));
    });
    expect(calendarEl()).toBeNull();
  });

  it('keeps the popup hidden-closing and inert until its transition ends', () => {
    vi.useFakeTimers();
    const slow = document.createElement('style');
    slow.textContent = '[data-vc-input] { transition-duration: 0.15s; }';
    document.head.append(slow);
    try {
      const { rerender } = render(<Datepicker isOpen />);
      rerender(<Datepicker isOpen={false} />);
      const cal = calendarEl()!;
      expect(cal).toHaveAttribute('data-vc-calendar-hidden');
      expect(cal).toHaveAttribute('data-vc-calendar-closing');
      expect(cal).toHaveAttribute('inert');
      act(() => vi.advanceTimersByTime(200));
      expect(calendarEl()).toBeNull();
    } finally {
      slow.remove();
    }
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

  it('Tab enters the calendar; Tab past its last control closes it', async () => {
    render(
      <>
        <Datepicker placeholder="Pick" vcpOptions={march2024} />
        <button type="button">Next</button>
      </>,
    );
    const input = screen.getByPlaceholderText('Pick');
    await userEvent.click(input);
    await userEvent.tab();
    const cal = calendarEl()!;
    expect(cal).toContainElement(document.activeElement as HTMLElement);
    const controls = [
      ...cal.querySelectorAll<HTMLElement>('button, [tabindex]'),
    ].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled'));
    act(() => controls.at(-1)!.focus());
    await userEvent.tab();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Next')).toHaveFocus();
  });

  it('Shift+Tab from the first control returns to the input', async () => {
    render(<Datepicker placeholder="Pick" vcpOptions={march2024} />);
    const input = screen.getByPlaceholderText('Pick');
    await userEvent.click(input);
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect(input).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('arrow keys cross month edges; PageUp/PageDown move by month', async () => {
    render(
      <Datepicker
        trigger="button"
        defaultValue={['2024-03-31']}
        firstWeekday={1}
      />,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(dateBtn('2024-03-31')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(dateBtn('2024-04-01')).toHaveFocus();
    await userEvent.keyboard('{PageDown}');
    expect(dateBtn('2024-05-01')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(dateBtn('2024-05-05')).toHaveFocus();
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}');
    expect(dateBtn('2023-05-05')).toHaveFocus();
  });

  it('selects, formats and closes right after a single selection', async () => {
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
    await userEvent.click(input);
    await userEvent.click(dateBtn('2024-03-10'));
    expect(onChange).toHaveBeenCalledWith(['2024-03-10']);
    expect(input).toHaveValue('2024/3/10');
    expect(document.querySelector('input[name="day"]')).toHaveValue(
      '2024-03-10',
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // Focus was in the calendar: back to the input, popup stays closed.
    expect(input).toHaveFocus();
  });

  it('range: reports only the completed range and announces the end step', async () => {
    const onChange = vi.fn();
    render(
      <Datepicker
        placeholder="Pick"
        selectionMode="multiple-ranged"
        dateFormat={isoFormat}
        vcpOptions={march2024}
        defaultValue={['2024-03-01', '2024-03-02']}
        onChange={onChange}
        name="stay"
      />,
    );
    const input = screen.getByPlaceholderText('Pick');
    await userEvent.click(input);
    await userEvent.click(dateBtn('2024-03-10'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Choose an end date.');
    expect(input).toHaveValue('2024/3/1 – 2024/3/2');
    expect(document.querySelector('input[name="stay"]')).toHaveValue(
      '2024-03-01,2024-03-02',
    );
    await userEvent.click(dateBtn('2024-03-14'));
    expect(onChange).toHaveBeenCalledWith(['2024-03-10', '2024-03-14']);
    expect(input).toHaveValue('2024/3/10 – 2024/3/14');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('range: closing with an unfinished range keeps the prior value', async () => {
    const onChange = vi.fn();
    render(
      <Datepicker
        trigger="button"
        selectionMode="multiple-ranged"
        dateFormat={isoFormat}
        rangeEndPlaceholder="end"
        vcpOptions={march2024}
        defaultValue={['2024-03-01', '2024-03-02']}
        onChange={onChange}
      />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-bs-selection-mode', 'multiple-ranged');
    await userEvent.click(button);
    await userEvent.click(dateBtn('2024-03-10'));
    expect(button).toHaveTextContent('2024/3/10 – end');
    await userEvent.keyboard('{Escape}');
    expect(onChange).not.toHaveBeenCalled();
    expect(button).toHaveTextContent('2024/3/1 – 2024/3/2');
    await userEvent.click(button);
    expect(dateBtn('2024-03-01').closest('[data-vc-date]')).toHaveAttribute(
      'data-vc-date-selected',
    );
    expect(dateBtn('2024-03-10').closest('[data-vc-date]')).not.toHaveAttribute(
      'data-vc-date-selected',
    );
  });

  it('multiple: joins with a comma and stays open', async () => {
    render(
      <Datepicker
        placeholder="Pick"
        selectionMode="multiple"
        dateFormat={isoFormat}
        vcpOptions={march2024}
      />,
    );
    await userEvent.click(screen.getByPlaceholderText('Pick'));
    await userEvent.click(dateBtn('2024-03-10'));
    await userEvent.click(dateBtn('2024-03-12'));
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

  it('vcpOptions.locale sets the calendar labels, locale the formatting', () => {
    render(
      <Datepicker
        defaultOpen
        placeholder="Pick"
        defaultValue={['2024-03-05']}
        locale="en-US"
        dateFormat={usNumeric}
        vcpOptions={{ locale: 'de-DE' }}
      />,
    );
    expect(screen.getByPlaceholderText('Pick')).toHaveValue('03/05/2024');
    expect(document.querySelector('[data-vc-week-day="2"]')).toHaveAttribute(
      'aria-label',
      'Dienstag',
    );
  });

  describe('typed input', () => {
    it('accepts ISO and the numeric locale format', async () => {
      const onChange = vi.fn();
      render(
        <Datepicker
          placeholder="Pick"
          locale="en-US"
          dateFormat={usNumeric}
          showOnFocus={false}
          onChange={onChange}
          name="d"
        />,
      );
      const input = screen.getByPlaceholderText<HTMLInputElement>('Pick');
      await userEvent.type(input, '2024-03-05');
      expect(onChange).toHaveBeenLastCalledWith(['2024-03-05']);
      // The typed text stays; the form submits ISO.
      expect(input).toHaveValue('2024-03-05');
      expect(document.querySelector('input[name="d"]')).toHaveValue(
        '2024-03-05',
      );
      await userEvent.clear(input);
      expect(onChange).toHaveBeenLastCalledWith([]);
      await userEvent.type(input, '03/07/2024');
      expect(onChange).toHaveBeenLastCalledWith(['2024-03-07']);
      expect(input).toHaveValue('03/07/2024');
      expect(input.validity.valid).toBe(true);
    });

    it('clears the selection and blocks submission for invalid text', async () => {
      const onChange = vi.fn();
      render(
        <Datepicker
          placeholder="Pick"
          locale="en-US"
          showOnFocus={false}
          defaultValue={['2024-03-05']}
          onChange={onChange}
          aria-describedby="help"
        />,
      );
      const input = screen.getByPlaceholderText<HTMLInputElement>('Pick');
      await userEvent.clear(input);
      await userEvent.type(input, '2024-02-30');
      expect(onChange).toHaveBeenLastCalledWith([]);
      expect(input).toHaveValue('2024-02-30');
      expect(input.validity.customError).toBe(true);
      expect(input.validationMessage).toBe(
        'Enter a valid date available in the calendar.',
      );
      // The message shows after blur.
      expect(screen.queryByRole('status')).toBeNull();
      act(() => input.blur());
      const error = screen.getByRole('status');
      expect(error).toHaveClass('form-text', 'fg-danger');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('aria-describedby', `help ${error.id}`);
      await userEvent.clear(input);
      expect(screen.queryByRole('status')).toBeNull();
      expect(input.validity.valid).toBe(true);
      expect(input).toHaveAttribute('aria-describedby', 'help');
    });

    it('rejects unavailable dates and shows the error after the form-adorn', async () => {
      const onChange = vi.fn();
      render(
        <div>
          <div className="form-adorn" data-testid="adorn">
            <Datepicker
              ghost
              placeholder="Pick"
              min="2024-03-10"
              vcpOptions={{ disableWeekdays: [0] }}
              showOnFocus={false}
              invalidDateMessage="Nope"
              onChange={onChange}
            />
          </div>
        </div>,
      );
      const input = screen.getByPlaceholderText<HTMLInputElement>('Pick');
      // Before `min`, then a Sunday: the (empty) selection never changes.
      await userEvent.type(input, '2024-03-05');
      expect(input.validity.customError).toBe(true);
      await userEvent.clear(input);
      await userEvent.type(input, '2024-03-17');
      expect(input.validity.customError).toBe(true);
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.invalid(input);
      const error = screen.getByRole('status');
      expect(error).toHaveTextContent('Nope');
      expect(screen.getByTestId('adorn')).not.toContainElement(error);
      expect(screen.getByTestId('adorn').nextElementSibling).toContainElement(
        error,
      );
      await userEvent.clear(input);
      await userEvent.type(input, '2024-03-18');
      expect(onChange).toHaveBeenLastCalledWith(['2024-03-18']);
      expect(screen.queryByRole('status')).toBeNull();
    });

    it('keeps an application custom validity message', async () => {
      render(<Datepicker placeholder="Pick" showOnFocus={false} />);
      const input = screen.getByPlaceholderText<HTMLInputElement>('Pick');
      input.setCustomValidity('Taken');
      await userEvent.type(input, 'x');
      await userEvent.clear(input);
      expect(input.validationMessage).toBe('Taken');
    });

    it('a calendar click replaces the typed text with the formatted date', async () => {
      render(
        <Datepicker
          placeholder="Pick"
          dateFormat={isoFormat}
          vcpOptions={march2024}
        />,
      );
      const input = screen.getByPlaceholderText('Pick');
      await userEvent.type(input, '2024-03-05');
      expect(dateBtn('2024-03-05').closest('[data-vc-date]')).toHaveAttribute(
        'data-vc-date-selected',
      );
      await userEvent.click(dateBtn('2024-03-06'));
      expect(input).toHaveValue('2024/3/6');
    });
  });

  it('native form reset restores the initial selection', async () => {
    const onChange = vi.fn();
    render(
      <form data-testid="form">
        <Datepicker
          placeholder="Pick"
          name="d"
          defaultValue={['2024-03-05']}
          dateFormat={isoFormat}
          showOnFocus={false}
          onChange={onChange}
        />
      </form>,
    );
    const input = screen.getByPlaceholderText('Pick');
    const form = screen.getByTestId<HTMLFormElement>('form');
    await userEvent.clear(input);
    await userEvent.type(input, 'nonsense');
    // A canceled reset changes nothing.
    form.addEventListener('reset', (e) => e.preventDefault(), { once: true });
    await act(async () => {
      form.reset();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(input).toHaveValue('nonsense');
    await act(async () => {
      form.reset();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(onChange).toHaveBeenLastCalledWith(['2024-03-05']);
    expect(input).toHaveValue('2024/3/5');
    expect(document.querySelector('input[name="d"]')).toHaveValue('2024-03-05');
  });

  it('passes form to the hidden input', () => {
    render(<Datepicker name="d" form="other" />);
    expect(document.querySelector('input[name="d"]')).toHaveAttribute(
      'form',
      'other',
    );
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

  it('controlled value: a rejected click is reverted', () => {
    const onChange = vi.fn();
    render(
      <Datepicker
        placeholder="Pick"
        value={['2024-03-05']}
        onChange={onChange}
        selectionMode="multiple"
        defaultOpen
      />,
    );
    act(() => dateBtn('2024-03-07').click());
    expect(onChange).toHaveBeenCalledWith(['2024-03-05', '2024-03-07']);
    expect(document.querySelectorAll('[data-vc-date-selected]')).toHaveLength(
      1,
    );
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

  it('keeps data-vc-input and role across option updates', () => {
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
    expect(cal).toHaveAttribute('role', 'dialog');
    expect(dateBtn('2024-03-07').closest('[data-vc-date]')).toHaveAttribute(
      'data-vc-date-disabled',
    );
  });

  it('button trigger toggles, shows the selection and focuses it', async () => {
    render(
      <Datepicker
        trigger="button"
        className="btn"
        defaultValue={['2024-03-05']}
        dateFormat={isoFormat}
        icon={<i data-testid="icon" />}
      >
        Pick a date
      </Datepicker>,
    );
    const button = screen.getByRole('button', { name: '2024/3/5' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-bs-toggle', 'datepicker');
    expect(button).toHaveClass('btn');
    expect(button).not.toHaveClass('form-control');
    expect(button.firstElementChild).toBe(screen.getByTestId('icon'));
    expect(
      button.querySelector('[data-bs-datepicker-display]'),
    ).toHaveTextContent('2024/3/5');
    await userEvent.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(dateBtn('2024-03-05')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(button).toHaveFocus();
    await userEvent.click(button);
    await userEvent.click(button);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('button trigger focuses today without a selection', async () => {
    render(<Datepicker trigger="button">Pick a date</Datepicker>);
    expect(
      screen.getByRole('button', { name: 'Pick a date' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));
    expect(document.activeElement?.closest('[data-vc-date]')).toHaveAttribute(
      'data-vc-date-today',
    );
  });

  it('toggle button: opens, focuses the date and takes focus back', async () => {
    const onChange = vi.fn();
    render(
      <Datepicker
        placeholder="Pick"
        showOnFocus={false}
        defaultValue={['2024-03-05']}
        toggleButton={<svg />}
        toggleButtonProps={{ 'aria-label': 'Choose departure', id: 'tb' }}
        onChange={onChange}
      />,
    );
    const input = screen.getByPlaceholderText('Pick');
    await userEvent.click(input);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Choose departure' });
    expect(toggle).toHaveClass('btn-icon');
    expect(toggle).toHaveAttribute('aria-haspopup', 'dialog');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAttribute(
      'aria-controls',
      screen.getByRole('dialog').id,
    );
    expect(dateBtn('2024-03-05')).toHaveFocus();
    await userEvent.click(dateBtn('2024-03-06'));
    expect(onChange).toHaveBeenCalledWith(['2024-03-06']);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
    // The toggle closes it again.
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not open while disabled', () => {
    render(
      <Datepicker placeholder="Pick" disabled name="d" toggleButton="x" />,
    );
    fireEvent.focus(screen.getByPlaceholderText('Pick'));
    fireEvent.click(screen.getByPlaceholderText('Pick'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('input[name="d"]')).toBeDisabled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('copies the inherited data-bs-theme (or theme) onto the calendar', () => {
    const { rerender } = render(
      <div data-bs-theme="dark">
        <Datepicker defaultOpen container="body" />
      </div>,
    );
    expect(calendarEl()).toHaveAttribute('data-bs-theme', 'dark');
    expect(calendarEl()).toHaveAttribute('data-vc-theme', 'dark');
    expect(calendarEl()!.parentElement).toBe(document.body);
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

  it('range: Escape cancels an unfinished range', async () => {
    const onChange = vi.fn();
    render(
      <DatepickerCalendar
        selectionMode="multiple-ranged"
        defaultValue={['2024-03-01', '2024-03-02']}
        onChange={onChange}
      />,
    );
    await userEvent.click(dateBtn('2024-03-10'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Choose an end date.');
    expect(dateBtn('2024-03-10')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(dateBtn('2024-03-01').closest('[data-vc-date]')).toHaveAttribute(
      'data-vc-date-selected',
    );
    expect(dateBtn('2024-03-10')).toHaveFocus();
    await userEvent.click(dateBtn('2024-03-10'));
    await userEvent.click(dateBtn('2024-03-12'));
    expect(onChange).toHaveBeenCalledWith(['2024-03-10', '2024-03-12']);
  });

  it('native form reset restores the initial selection', async () => {
    render(
      <form data-testid="form">
        <DatepickerCalendar
          name="d"
          defaultValue={['2024-03-05']}
          selectionMode="multiple"
        />
      </form>,
    );
    await userEvent.click(dateBtn('2024-03-07'));
    const hidden = document.querySelector('input[name="d"]');
    expect(hidden).toHaveValue('2024-03-05,2024-03-07');
    await act(async () => {
      screen.getByTestId<HTMLFormElement>('form').reset();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(hidden).toHaveValue('2024-03-05');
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

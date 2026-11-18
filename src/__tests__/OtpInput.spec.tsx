import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { OtpInput } from '..';

const input = () => screen.getByRole('textbox') as HTMLInputElement;
const slots = () =>
  [...document.querySelectorAll<HTMLElement>('.otp-slot')].map(
    (s) => s.textContent,
  );
const activeSlot = () =>
  [...document.querySelectorAll('.otp-slot')].findIndex((s) =>
    s.classList.contains('otp-slot-active'),
  );

/** Native `beforeinput`, as browsers fire it for typing and Backspace. */
function beforeInput(inputType: string, data: string | null = null) {
  const event = new InputEvent('beforeinput', {
    inputType,
    data,
    cancelable: true,
    bubbles: true,
  });
  act(() => {
    input().dispatchEvent(event);
  });
  return event;
}

function paste(text: string) {
  fireEvent.paste(input(), { clipboardData: { getData: () => text } });
}

describe('OtpInput', () => {
  it('should render the Bootstrap 6 markup', () => {
    render(<OtpInput className="x" style={{ width: 1 }} id="code" />);
    const root = input().parentElement!;
    expect(root).toHaveClass('x otp otp-rendered');
    expect(root).toHaveStyle({ width: '1px' });
    expect(input()).toHaveClass('otp-input');
    expect(input()).toHaveAttribute('id', 'code');
    expect(input()).toHaveAttribute('type', 'text');
    expect(input()).toHaveAttribute('maxlength', '6');
    expect(input()).toHaveAttribute('inputmode', 'numeric');
    expect(input()).toHaveAttribute('pattern', '[0-9]*');
    expect(input()).toHaveAttribute('autocomplete', 'one-time-code');
    const container = document.querySelector('.otp-slots')!;
    expect(container).toHaveAttribute('aria-hidden', 'true');
    expect(slots()).toHaveLength(6);
  });

  it('should take the length from length, then maxLength', () => {
    const { rerender } = render(<OtpInput maxLength={4} />);
    expect(slots()).toHaveLength(4);
    rerender(<OtpInput maxLength={4} length={8} />);
    expect(slots()).toHaveLength(8);
    expect(input()).toHaveAttribute('maxlength', '8');
  });

  it('should add modifier classes', () => {
    render(<OtpInput connected bsSize="lg" invalid />);
    expect(input().parentElement).toHaveClass(
      'otp otp-connected otp-lg is-invalid',
    );
    expect(input()).toHaveAttribute('aria-invalid', 'true');
  });

  it('should set inputmode/pattern per type and filter characters', () => {
    render(<OtpInput type="alpha" defaultValue="a1b2" />);
    expect(input()).toHaveAttribute('inputmode', 'text');
    expect(input()).toHaveAttribute('pattern', '[A-Za-z]*');
    expect(input()).toHaveValue('ab');
  });

  it('should render separators between groups', () => {
    render(<OtpInput groups={[3, 3]} separator="-" />);
    const children = [...document.querySelector('.otp-slots')!.children];
    expect(children.map((c) => c.className)).toEqual([
      'otp-slot',
      'otp-slot',
      'otp-slot',
      'otp-separator',
      'otp-slot',
      'otp-slot',
      'otp-slot',
    ]);
    expect(children[3]).toHaveTextContent('-');
  });

  it('should fill slots and mask them', () => {
    const { rerender } = render(<OtpInput value="12" />);
    expect(slots()).toEqual(['1', '2', '', '', '', '']);
    expect(document.querySelectorAll('.otp-slot-filled')).toHaveLength(2);
    rerender(<OtpInput value="12" mask />);
    expect(slots()).toEqual(['•', '•', '', '', '', '']);
  });

  it('should type into slots and call onChange/onComplete', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(<OtpInput length={4} onChange={onChange} onComplete={onComplete} />);
    await user.click(input());
    expect(activeSlot()).toBe(0);
    await user.keyboard('1a23');
    expect(input()).toHaveValue('123');
    await user.keyboard('4');
    expect(onChange).toHaveBeenLastCalledWith('1234');
    expect(onComplete).toHaveBeenCalledWith('1234');
    expect(slots()).toEqual(['1', '2', '3', '4']);
    // Caret clamps to the last slot when full
    expect(activeSlot()).toBe(3);
  });

  it('should overwrite the slot at the caret on insertText', () => {
    render(<OtpInput defaultValue="1234" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 2));
    const event = beforeInput('insertText', '9');
    expect(event.defaultPrevented).toBe(true);
    expect(input()).toHaveValue('1934');
    // The next (filled) slot is selected so it is overwritten next
    expect(input().selectionStart).toBe(2);
    expect(input().selectionEnd).toBe(3);
  });

  it('should ignore filtered characters', () => {
    const onChange = vi.fn();
    render(<OtpInput onChange={onChange} />);
    act(() => input().focus());
    const event = beforeInput('insertText', 'x');
    expect(event.defaultPrevented).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should clear a selected slot on Backspace and keep the caret', () => {
    render(<OtpInput defaultValue="1234" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 2));
    beforeInput('deleteContentBackward');
    expect(input()).toHaveValue('134');
    expect(input().selectionStart).toBe(1);
  });

  it('should step back on Backspace with a collapsed caret', () => {
    render(<OtpInput defaultValue="12" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(2, 2));
    beforeInput('deleteContentBackward');
    expect(input()).toHaveValue('1');
    expect(input().selectionStart).toBe(1);
    expect(input().selectionEnd).toBe(1);
  });

  it('should support Backspace through user-event', async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="12" />);
    await user.click(input());
    // jsdom has no layout: the click maps to slot 0, which is selected and cleared
    await user.keyboard('{Backspace}');
    expect(input()).toHaveValue('2');
    expect(input().selectionStart).toBe(0);
  });

  it('should sanitize pastes and replace everything with a full code', () => {
    const onComplete = vi.fn();
    render(<OtpInput defaultValue="99" onComplete={onComplete} />);
    act(() => input().focus());
    paste('12-34-56');
    expect(input()).toHaveValue('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('should treat a paste that sanitizes to the full length as a full code', () => {
    render(<OtpInput length={4} defaultValue="1" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 1));
    paste('2 3 4 5 6');
    expect(input()).toHaveValue('2345');
  });

  it('should cap a partial paste to the free slots', () => {
    render(<OtpInput length={4} defaultValue="1" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 1));
    paste('23');
    expect(input()).toHaveValue('123');
    act(() => input().setSelectionRange(3, 3));
    paste('4');
    expect(input()).toHaveValue('1234');
  });

  it('should insert a short paste at the caret', () => {
    render(<OtpInput length={6} defaultValue="1" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 1));
    paste('a2b3');
    expect(input()).toHaveValue('123');
    expect(input().selectionStart).toBe(3);
  });

  it('should sanitize bulk input (autofill) and move the caret to the first empty slot', () => {
    const onChange = vi.fn();
    render(<OtpInput onChange={onChange} />);
    act(() => input().focus());
    fireEvent.change(input(), { target: { value: '12 3' } });
    expect(onChange).toHaveBeenLastCalledWith('123');
    expect(input()).toHaveValue('123');
    expect(input().selectionStart).toBe(3);
  });

  it('should focus the first empty slot on focus', () => {
    render(<OtpInput defaultValue="12" />);
    act(() => input().focus());
    expect(input().selectionStart).toBe(2);
    expect(activeSlot()).toBe(2);
    act(() => input().blur());
    expect(activeSlot()).toBe(-1);
  });

  it('should map pointer position to a slot, clamped to the first empty one', () => {
    render(<OtpInput defaultValue="1234" />);
    const all = document.querySelectorAll<HTMLElement>('.otp-slot');
    all.forEach((slot, i) => {
      slot.getBoundingClientRect = () => ({ right: (i + 1) * 10 }) as DOMRect;
    });
    // Not focused yet: caret placed once focus settles
    fireEvent.pointerDown(input(), { clientX: 15 });
    act(() => input().focus());
    expect(input().selectionStart).toBe(1);
    expect(input().selectionEnd).toBe(2);
    // Focused: handled immediately, clamped to the first empty slot (4)
    fireEvent.pointerDown(input(), { clientX: 55 });
    expect(input().selectionStart).toBe(4);
    expect(activeSlot()).toBe(4);
  });

  it('should work controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <>
          <OtpInput length={3} value={value} onChange={setValue} />
          <output data-testid="out">{value}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(input());
    await user.keyboard('123');
    expect(screen.getByTestId('out')).toHaveTextContent('123');
  });

  it('should forward refs and attributes to the input', () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<OtpInput innerRef={ref} name="code" disabled aria-label="Code" />);
    expect(ref.current).toBe(input());
    expect(input()).toHaveAttribute('name', 'code');
    expect(input()).toBeDisabled();
    expect(screen.getByLabelText('Code')).toBe(input());
  });
});

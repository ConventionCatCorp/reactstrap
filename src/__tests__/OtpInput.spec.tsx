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

  it('should let the browser overwrite the selected slot', async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="1234" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 2));
    const event = beforeInput('insertText', '9');
    // Native editing keeps the undo history
    expect(event.defaultPrevented).toBe(false);
    await user.keyboard('9');
    expect(input()).toHaveValue('1934');
    // The next (filled) slot is selected so it is overwritten next
    expect(input().selectionStart).toBe(2);
    expect(input().selectionEnd).toBe(3);
  });

  it('should turn a collapsed caret on a filled slot into a selection', () => {
    render(<OtpInput defaultValue="1234" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 1));
    beforeInput('insertText', '9');
    expect(input().selectionStart).toBe(1);
    expect(input().selectionEnd).toBe(2);
  });

  it('should mark and replace selected slots', async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="1234" />);
    act(() => input().focus());
    const selectionChange = () =>
      act(() => {
        document.dispatchEvent(new Event('selectionchange'));
      });
    const selected = () =>
      [...document.querySelectorAll('.otp-slot')].map((s) =>
        s.classList.contains('otp-slot-selected'),
      );
    act(() => input().setSelectionRange(1, 3));
    selectionChange();
    expect(selected()).toEqual([false, true, true, false, false, false]);
    await user.keyboard('9');
    expect(input()).toHaveValue('194');
    expect(document.querySelector('.otp-slot-selected')).toBeNull();
    act(() => input().setSelectionRange(0, 3));
    selectionChange();
    expect(selected()).toEqual([true, true, true, false, false, false]);
    act(() => input().blur());
    expect(document.querySelector('.otp-slot-selected')).toBeNull();
  });

  it('should not edit readonly or disabled inputs', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <OtpInput defaultValue="12" readOnly onChange={onChange} />,
    );
    await user.click(input());
    act(() => input().setSelectionRange(0, 1));
    beforeInput('insertText', '9');
    await user.keyboard('9{Backspace}');
    paste('3456');
    expect(input()).toHaveValue('12');

    rerender(
      <fieldset disabled>
        <OtpInput defaultValue="12" onChange={onChange} />
      </fieldset>,
    );
    paste('3456');
    expect(input()).toHaveValue('12');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should ignore filtered characters', () => {
    const onChange = vi.fn();
    render(<OtpInput onChange={onChange} />);
    act(() => input().focus());
    const event = beforeInput('insertText', 'x');
    expect(event.defaultPrevented).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should clear a selected slot on Backspace and keep the caret', async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="1234" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 2));
    await user.keyboard('{Backspace}');
    expect(input()).toHaveValue('134');
    expect(input().selectionStart).toBe(1);
  });

  it('should clear a selected slot on Delete like Backspace', async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="1234" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 2));
    await user.keyboard('{Delete}');
    expect(input()).toHaveValue('134');
    expect(input().selectionStart).toBe(1);
    expect(input().selectionEnd).toBe(2);
  });

  it('should step back on Backspace with a collapsed caret', async () => {
    const user = userEvent.setup();
    render(<OtpInput defaultValue="12" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(2, 2));
    await user.keyboard('{Backspace}');
    expect(input()).toHaveValue('1');
    expect(input().selectionStart).toBe(1);
    expect(input().selectionEnd).toBe(1);
  });

  it('should not call onChange or onComplete when nothing is removed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <OtpInput
        length={4}
        defaultValue="1234"
        onChange={onChange}
        onComplete={onComplete}
      />,
    );
    act(() => input().focus());
    act(() => input().setSelectionRange(0, 0));
    await user.keyboard('{Backspace}');
    act(() => input().setSelectionRange(4, 4));
    await user.keyboard('{Delete}');
    expect(input()).toHaveValue('1234');
    expect(onChange).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('should call onComplete once per complete value', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<OtpInput length={4} defaultValue="123" onComplete={onComplete} />);
    act(() => input().focus());
    await user.keyboard('4');
    expect(onComplete).toHaveBeenCalledTimes(1);
    // Retyping the same last digit leaves the complete value unchanged
    act(() => input().setSelectionRange(3, 4));
    await user.keyboard('4');
    expect(onComplete).toHaveBeenCalledTimes(1);
    act(() => input().setSelectionRange(3, 4));
    await user.keyboard('5');
    expect(onComplete).toHaveBeenLastCalledWith('1235');
    expect(onComplete).toHaveBeenCalledTimes(2);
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

  it('should leave a paste that needs no rewrite to the browser', async () => {
    const user = userEvent.setup();
    render(<OtpInput length={4} defaultValue="1" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(1, 1));
    await user.paste('23');
    expect(input()).toHaveValue('123');
    act(() => input().setSelectionRange(3, 3));
    await user.paste('4');
    expect(input()).toHaveValue('1234');
  });

  it('should cap a partial paste to the free slots', () => {
    render(<OtpInput length={4} defaultValue="12" />);
    act(() => input().focus());
    act(() => input().setSelectionRange(2, 2));
    paste('345');
    expect(input()).toHaveValue('1234');
  });

  it('should rewrite pastes with pasteTransformer', () => {
    render(
      <OtpInput
        length={4}
        pasteTransformer={(text) => text.replace(/O/g, '0').replace(/l/g, '1')}
      />,
    );
    act(() => input().focus());
    paste('lO2O');
    expect(input()).toHaveValue('1020');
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
    // Secondary buttons are left to the browser
    act(() => input().setSelectionRange(0, 1));
    fireEvent.pointerDown(input(), { clientX: 25, button: 2 });
    expect(input().selectionStart).toBe(0);
  });

  it('should leave a tap on the focused input to the browser, then select the tapped slot', () => {
    const raf = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => {
        cb(0);
        return 0;
      });
    render(<OtpInput defaultValue="1234" />);
    const all = document.querySelectorAll<HTMLElement>('.otp-slot');
    all.forEach((slot, i) => {
      slot.getBoundingClientRect = () => ({ right: (i + 1) * 10 }) as DOMRect;
    });
    act(() => input().focus());
    const down = fireEvent.pointerDown(input(), {
      clientX: 15,
      pointerType: 'touch',
    });
    expect(down).toBe(true);
    expect(input().selectionStart).toBe(4);
    act(() => {
      fireEvent.click(input(), { clientX: 15 });
    });
    expect(input().selectionStart).toBe(1);
    expect(input().selectionEnd).toBe(2);
    raf.mockRestore();
  });

  describe('in RTL', () => {
    beforeEach(() => {
      const getComputedStyle = window.getComputedStyle.bind(window);
      vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) =>
        el.classList.contains('otp-slots')
          ? ({ direction: 'rtl' } as CSSStyleDeclaration)
          : getComputedStyle(el, pseudo),
      );
    });
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should map pointer position from the right', () => {
      render(<OtpInput defaultValue="1234" />);
      const all = document.querySelectorAll<HTMLElement>('.otp-slot');
      all.forEach((slot, i) => {
        slot.getBoundingClientRect = () =>
          ({ left: 50 - (i + 1) * 10, right: 60 - (i + 1) * 10 }) as DOMRect;
      });
      act(() => input().focus());
      fireEvent.pointerDown(input(), { clientX: 35 });
      expect(input().selectionStart).toBe(1);
    });

    it('should move by visual direction with the arrow keys', async () => {
      const user = userEvent.setup();
      render(<OtpInput defaultValue="1234" />);
      act(() => input().focus());
      act(() => input().setSelectionRange(1, 2));
      await user.keyboard('{ArrowLeft}');
      expect(input().selectionStart).toBe(2);
      expect(input().selectionEnd).toBe(3);
      await user.keyboard('{ArrowRight}{ArrowRight}');
      expect(input().selectionStart).toBe(0);
      // Never past the first empty slot
      act(() => input().setSelectionRange(4, 4));
      await user.keyboard('{ArrowLeft}');
      expect(input().selectionStart).toBe(4);
      // A range collapses to its visual edge
      act(() => input().setSelectionRange(1, 3));
      await user.keyboard('{ArrowLeft}');
      expect(input().selectionStart).toBe(3);
    });
  });

  it('should restore defaultValue on form reset', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <form data-testid="form">
        <OtpInput
          length={3}
          defaultValue="12"
          onChange={onChange}
          onComplete={onComplete}
        />
      </form>,
    );
    act(() => input().focus());
    await user.keyboard('3');
    expect(input()).toHaveValue('123');
    const form = screen.getByTestId('form') as HTMLFormElement;
    await act(async () => {
      form.reset();
      await new Promise((resolve) => setTimeout(resolve));
    });
    expect(input()).toHaveValue('12');
    expect(onChange).toHaveBeenLastCalledWith('12');
    expect(slots()).toEqual(['1', '2', '']);
    // The complete value is forgotten, so completing it again reports it
    act(() => input().setSelectionRange(2, 2));
    await user.keyboard('3');
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it('should ignore a canceled form reset', async () => {
    render(
      <form data-testid="form" onReset={(e) => e.preventDefault()}>
        <OtpInput defaultValue="12" value="1234" />
      </form>,
    );
    await act(async () => {
      (screen.getByTestId('form') as HTMLFormElement).reset();
      await new Promise((resolve) => setTimeout(resolve));
    });
    expect(input()).toHaveValue('1234');
  });

  it('should set input defaults that explicit attributes override', () => {
    const { rerender } = render(<OtpInput minLength={4} />);
    expect(input()).toHaveAttribute('pattern', '[0-9]{4,}');
    expect(input()).toHaveAttribute('spellcheck', 'false');
    rerender(
      <OtpInput minLength={4} pattern="\d+" inputMode="text" spellCheck />,
    );
    expect(input()).toHaveAttribute('pattern', '\\d+');
    expect(input()).toHaveAttribute('inputmode', 'text');
    expect(input()).toHaveAttribute('spellcheck', 'true');
  });

  it('should show the placeholder in empty slots', () => {
    const { rerender } = render(<OtpInput length={4} placeholder="0000" />);
    expect(slots()).toEqual(['0', '0', '0', '0']);
    expect(document.querySelector('.otp-slot-filled')).toBeNull();
    rerender(<OtpInput length={4} placeholder="0000" value="1" />);
    expect(slots()).toEqual(['1', '', '', '']);
  });

  it('should leave room for a password manager badge', () => {
    render(<OtpInput badgeSpace />);
    expect(input().parentElement).toHaveClass('otp-rendered otp-badge-space');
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

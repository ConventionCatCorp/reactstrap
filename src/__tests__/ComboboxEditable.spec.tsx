import { useState, type ComponentType, type ReactNode } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, ComboboxItem, Label } from '..';
import { lastFloating } from '../testUtils';

const fruits = (
  <>
    <ComboboxItem value="apple">Apple</ComboboxItem>
    <ComboboxItem value="banana" disabled>
      Banana
    </ComboboxItem>
    <ComboboxItem value="cherry" description="Red">
      Cherry
    </ComboboxItem>
    <ComboboxItem value="creme">Crème brûlée</ComboboxItem>
  </>
);

type Props = Record<string, unknown>;
// Any prop mix, for brevity; prop typing is covered by polymorphic.menus.tsx.
const AnyCombobox = Combobox as unknown as ComponentType<Props>;

const renderEditable = (props: Props = {}) =>
  render(
    <>
      <AnyCombobox editable aria-label="Fruit" {...props}>
        {props.children === undefined ? fruits : (props.children as ReactNode)}
      </AnyCombobox>
      <button type="button">outside</button>
    </>,
  );

const input = () => screen.getByRole('combobox') as HTMLInputElement;
const menu = () => document.querySelector('.menu') as HTMLElement;
const option = (name: string) =>
  within(menu()).getByText(name).closest('.menu-item') as HTMLElement;
const chips = () => [...document.querySelectorAll<HTMLElement>('.chip')];
const values = () => chips().map((c) => c.getAttribute('aria-label'));
const highlighted = () =>
  chips()
    .filter((c) => c.classList.contains('active'))
    .map((c) => c.getAttribute('aria-label'));
const status = () => screen.getByRole('status');
const fields = () =>
  [...document.querySelectorAll<HTMLInputElement>('input[type=hidden]')]
    .filter((f) => !f.disabled)
    .map((f) => f.value);

describe('Combobox editable (single)', () => {
  it('renders .combobox > input.form-control.combobox-input with combobox ARIA, then the menu', () => {
    renderEditable({
      placeholder: 'Choose',
      className: 'x',
      bsSize: 'lg',
      invalid: true,
    });
    const field = input().parentElement!;
    expect(field).toHaveClass('combobox', 'x');
    expect(input()).toHaveClass(
      'form-control',
      'form-control-lg',
      'combobox-input',
      'is-invalid',
    );
    expect(input()).toHaveAttribute('type', 'text');
    expect(input()).toHaveAttribute('placeholder', 'Choose');
    expect(input()).toHaveAttribute('aria-autocomplete', 'list');
    expect(input()).toHaveAttribute('aria-expanded', 'false');
    expect(input()).toHaveAttribute('aria-haspopup', 'listbox');
    expect(input()).toHaveAttribute('autocomplete', 'off');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input()).not.toHaveAttribute('aria-activedescendant');
    expect(field.nextElementSibling).toBe(menu());
    expect(input()).toHaveAttribute('aria-controls', menu().id);
    expect(menu()).toHaveAttribute('role', 'listbox');
    expect(option('Apple')).toHaveAttribute('tabindex', '-1');
    expect(option('Apple').id).not.toBe('');
    expect(menu().nextElementSibling).toHaveClass('visually-hidden');
    expect(menu().nextElementSibling).toHaveAttribute('role', 'status');
  });

  it('labels the input via id; the menu is at least as wide as the field', () => {
    render(
      <>
        <Label for="f">Fruit</Label>
        <Combobox editable id="f">
          {fruits}
        </Combobox>
      </>,
    );
    expect(screen.getByLabelText('Fruit')).toBe(input());
    expect(
      lastFloating().middleware?.some((m) => m && m.name === 'comboboxSize'),
    ).toBe(true);
  });

  it('typing filters and opens; arrows highlight with focus kept in the input; Enter selects', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderEditable({ onChange, name: 'fruit' });
    await user.type(input(), 'e');
    expect(menu()).toHaveClass('show');
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    expect(option('Apple')).toBeVisible();
    // Typing alone selects nothing.
    expect(onChange).not.toHaveBeenCalled();

    await user.type(input(), 'r');
    expect(option('Apple')).not.toBeVisible();
    expect(option('Cherry')).toBeVisible();

    await user.keyboard('{ArrowDown}');
    expect(input()).toHaveFocus();
    expect(option('Cherry')).toHaveClass('active');
    expect(input()).toHaveAttribute(
      'aria-activedescendant',
      option('Cherry').id,
    );
    // Editing drops the highlight; arrows wrap around the visible, enabled options.
    await user.keyboard('{Backspace}');
    expect(input()).not.toHaveAttribute('aria-activedescendant');
    await user.keyboard('{ArrowUp}');
    expect(option('Crème brûlée')).toHaveClass('active');
    await user.keyboard('{ArrowDown}');
    expect(option('Apple')).toHaveClass('active');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(option('Crème brûlée')).toHaveClass('active');

    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('creme');
    expect(input()).toHaveValue('Crème brûlée');
    expect(input()).toHaveFocus();
    expect(menu()).not.toHaveClass('show');
    expect(input()).not.toHaveAttribute('aria-activedescendant');
    expect(fields()).toEqual(['creme']);
    expect(status()).toHaveTextContent('1 selected');
  });

  it('clicking the field opens; a click on an option selects without moving focus', async () => {
    const user = userEvent.setup();
    renderEditable();
    await user.click(input());
    expect(menu()).toHaveClass('show');
    await user.click(option('Apple'));
    expect(input()).toHaveValue('Apple');
    expect(input()).toHaveFocus();
    expect(menu()).not.toHaveClass('show');
    expect(option('Apple')).toHaveClass('selected');
  });

  it('editing a selected value clears it (unless onRemove refuses)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { unmount } = renderEditable({
      defaultValue: 'apple',
      onChange,
      name: 'f',
    });
    expect(input()).toHaveValue('Apple');
    await user.type(input(), '{Backspace}');
    expect(input()).toHaveValue('Appl');
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(fields()).toEqual(['']);
    unmount();

    renderEditable({ defaultValue: 'apple', onRemove: () => false });
    await user.type(input(), 'x');
    expect(input()).toHaveValue('Apple');
  });

  it('Escape and Tab close without selecting; no matching options keeps it closed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderEditable({ onChange });
    await user.type(input(), 'a');
    await user.keyboard('{ArrowDown}{Escape}');
    expect(menu()).not.toHaveClass('show');
    expect(input()).toHaveValue('a');
    await user.keyboard('{ArrowDown}');
    expect(menu()).toHaveClass('show');
    await user.tab();
    expect(menu()).not.toHaveClass('show');
    expect(onChange).not.toHaveBeenCalled();
    await user.clear(input());
    await user.type(input(), 'zzz');
    expect(menu()).not.toHaveClass('show');
  });

  it('allowCustom commits the text on Enter and keeps it as an option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderEditable({ allowCustom: true, onChange });
    await user.type(input(), '  Kiwi {Enter}');
    expect(onChange).toHaveBeenCalledWith('Kiwi');
    expect(input()).toHaveValue('Kiwi');
    expect(option('Kiwi')).toHaveClass('selected');
    // Text matching an option's value selects that option.
    await user.clear(input());
    await user.type(input(), 'apple{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('apple');
    expect(input()).toHaveValue('Apple');
    expect(option('Kiwi')).not.toHaveClass('selected');
  });

  it('disabled', async () => {
    const user = userEvent.setup();
    renderEditable({ disabled: true, name: 'f' });
    expect(input()).toBeDisabled();
    await user.click(input().parentElement!);
    expect(menu()).not.toHaveClass('show');
    expect(document.querySelector('input[type=hidden]')).toBeDisabled();
  });
});

describe('Combobox editable multiple (chips)', () => {
  it('renders .combobox-control with chips before input.form-ghost.combobox-input', () => {
    renderEditable({
      multiple: true,
      defaultValue: ['apple', 'banana'],
      className: 'theme-primary',
      valid: true,
    });
    const field = input().parentElement!;
    expect(field).toHaveClass('combobox-control', 'theme-primary');
    expect(input()).toHaveClass('form-ghost', 'combobox-input', 'is-valid');
    expect(input()).not.toHaveClass('form-control');
    expect(menu()).toHaveAttribute('aria-multiselectable', 'true');
    const [apple, banana] = chips();
    expect(apple!.parentElement).toBe(field);
    expect(apple).toHaveAttribute('tabindex', '-1');
    expect(apple).toHaveAttribute('role', 'group');
    expect(apple).toHaveAttribute('aria-label', 'Apple');
    expect(apple!.firstElementChild).toHaveTextContent('Apple');
    const dismiss = screen.getByRole('button', { name: 'Remove Apple' });
    expect(dismiss).toHaveClass('chip-dismiss');
    expect(dismiss).not.toHaveAttribute('tabindex');
    // A disabled option's chip can't be removed.
    expect(banana).toHaveClass('disabled');
    expect(banana).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByRole('button', { name: 'Remove Banana' }),
    ).toBeDisabled();
    expect(apple!.nextElementSibling).toBe(banana);
    expect(banana!.nextElementSibling).toBe(input());
  });

  it('selecting clears the query and keeps the menu open; submits one field per value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderEditable({ multiple: true, onChange, name: 'fruit' });
    expect(fields()).toEqual([]);
    await user.type(input(), 'ch');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(['cherry']);
    expect(input()).toHaveValue('');
    expect(menu()).toHaveClass('show');
    expect(option('Apple')).toBeVisible();
    await user.click(option('Apple'));
    expect(values()).toEqual(['Cherry', 'Apple']);
    expect(fields()).toEqual(['cherry', 'apple']);
    expect(status()).toHaveTextContent('2 selected');
    await user.click(screen.getByText('outside'));
    expect(menu()).not.toHaveClass('show');
  });

  it('removes a chip via its dismiss button and refocuses the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderEditable({
      multiple: true,
      defaultValue: ['apple', 'cherry'],
      onChange,
    });
    await user.click(screen.getByRole('button', { name: 'Remove Apple' }));
    expect(values()).toEqual(['Cherry']);
    expect(onChange).toHaveBeenLastCalledWith(['cherry']);
    expect(input()).toHaveFocus();
  });

  it('Backspace on an empty input highlights the last chip, a second one removes it', async () => {
    const user = userEvent.setup();
    const onChipSelectionChange = vi.fn();
    renderEditable({
      multiple: true,
      defaultValue: ['apple', 'cherry', 'creme'],
      onChipSelectionChange,
    });
    await user.click(input());
    await user.keyboard('{Backspace}');
    expect(highlighted()).toEqual(['Crème brûlée']);
    expect(chips()[2]).toHaveFocus();
    expect(chips()[2]).toHaveAttribute(
      'aria-description',
      'Selected for removal',
    );
    expect(onChipSelectionChange).toHaveBeenLastCalledWith(['creme']);
    expect(status()).toHaveTextContent('1 chip selected for removal');
    expect(menu()).not.toHaveClass('show');
    await user.keyboard('{Backspace}');
    expect(values()).toEqual(['Apple', 'Cherry']);
    // The nearest remaining chip is highlighted and focused.
    expect(highlighted()).toEqual(['Cherry']);
    expect(chips()[1]).toHaveFocus();
  });

  it('Backspace with text only edits the text', async () => {
    const user = userEvent.setup();
    renderEditable({ multiple: true, defaultValue: ['apple'] });
    await user.type(input(), 'x{Backspace}');
    expect(input()).toHaveValue('');
    expect(highlighted()).toEqual([]);
    expect(input()).toHaveFocus();
  });

  it('navigates chips with the arrow keys, Home and End', async () => {
    const user = userEvent.setup();
    renderEditable({
      multiple: true,
      defaultValue: ['apple', 'cherry', 'creme'],
    });
    await user.click(input());
    await user.keyboard('{ArrowLeft}');
    expect(highlighted()).toEqual(['Crème brûlée']);
    await user.keyboard('{ArrowLeft}');
    expect(highlighted()).toEqual(['Cherry']);
    expect(chips()[1]).toHaveFocus();
    await user.keyboard('{Home}');
    expect(highlighted()).toEqual(['Apple']);
    await user.keyboard('{ArrowLeft}');
    expect(chips()[0]).toHaveFocus();
    await user.keyboard('{Shift>}{End}{/Shift}');
    expect(highlighted()).toEqual(['Apple', 'Cherry', 'Crème brûlée']);
    expect(chips()[2]).toHaveFocus();
    await user.keyboard('{Home}{ArrowRight}{ArrowRight}');
    expect(highlighted()).toEqual(['Crème brûlée']);
    // Past the last chip: back to the input.
    await user.keyboard('{ArrowRight}');
    expect(input()).toHaveFocus();
    expect(highlighted()).toEqual([]);
    await user.keyboard('{ArrowLeft}{End}');
    expect(input()).toHaveFocus();
    expect(highlighted()).toEqual([]);
    await user.keyboard('{ArrowLeft}{Escape}');
    expect(input()).toHaveFocus();
    expect(highlighted()).toEqual([]);
    expect(status()).toHaveTextContent('Chip selection cleared');
  });

  it('extends the highlight with Shift+arrows and removes it in one change', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderEditable({
      multiple: true,
      defaultValue: ['apple', 'cherry', 'creme'],
      onChange,
    });
    await user.click(input());
    await user.keyboard('{ArrowLeft}{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}');
    expect(highlighted()).toEqual(['Apple', 'Cherry', 'Crème brûlée']);
    await user.keyboard('{Delete}');
    expect(values()).toEqual([]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith([]);
    expect(input()).toHaveFocus();
  });

  it('Ctrl/Cmd+A highlights every enabled chip from a chip or an empty input', async () => {
    const user = userEvent.setup();
    renderEditable({
      multiple: true,
      defaultValue: ['apple', 'banana', 'cherry'],
    });
    await user.click(input());
    await user.keyboard('{Control>}a{/Control}');
    expect(highlighted()).toEqual(['Apple', 'Cherry']);
    expect(chips()[2]).toHaveFocus();
    expect(status()).toHaveTextContent('2 chips selected for removal');
    await user.keyboard('{Escape}');
    await user.click(chips()[0]!);
    await user.keyboard('{Meta>}a{/Meta}');
    expect(highlighted()).toEqual(['Apple', 'Cherry']);
    // With text, the input keeps native select-all.
    await user.click(input());
    await user.type(input(), 'x');
    await user.keyboard('{Control>}a{/Control}');
    expect(highlighted()).toEqual([]);
    expect(input()).toHaveFocus();
  });

  it('highlights with the mouse: click, Ctrl/Cmd-click toggle, Shift-click range', async () => {
    const user = userEvent.setup();
    renderEditable({
      multiple: true,
      defaultValue: ['apple', 'cherry', 'creme'],
      children: (
        <>
          {fruits}
          <ComboboxItem value="date">Date</ComboboxItem>
        </>
      ),
    });
    await user.click(chips()[1]!);
    expect(highlighted()).toEqual(['Cherry']);
    expect(chips()[1]).toHaveFocus();
    expect(menu()).not.toHaveClass('show');
    await user.keyboard('{Control>}');
    await user.click(chips()[2]!);
    await user.keyboard('{/Control}');
    expect(highlighted()).toEqual(['Cherry', 'Crème brûlée']);
    await user.keyboard('{Meta>}');
    await user.click(chips()[1]!);
    await user.keyboard('{/Meta}');
    expect(highlighted()).toEqual(['Crème brûlée']);
    await user.keyboard('{Shift>}');
    await user.click(chips()[0]!);
    await user.keyboard('{/Shift}');
    expect(highlighted()).toEqual(['Apple', 'Cherry', 'Crème brûlée']);
  });

  it('tabbing to a remove button highlights its chip; focusing the input clears highlights', async () => {
    const user = userEvent.setup();
    renderEditable({ multiple: true, defaultValue: ['apple', 'cherry'] });
    await user.click(input());
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Remove Cherry' })).toHaveFocus();
    expect(highlighted()).toEqual(['Cherry']);
    await user.click(input().parentElement!);
    expect(input()).toHaveFocus();
    expect(highlighted()).toEqual([]);
  });

  it('maxItems, onAdd and onRemove', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn((v: string) => v !== 'apple');
    renderEditable({
      multiple: true,
      allowCustom: true,
      maxItems: 3,
      defaultValue: ['apple'],
      onAdd: (v: string) => v !== 'no',
      onRemove,
    });
    await user.type(input(), 'no{Enter}');
    expect(values()).toEqual(['Apple']);
    expect(input()).toHaveValue('no');
    await user.clear(input());
    await user.type(input(), 'b{Enter}c{Enter}d{Enter}');
    expect(values()).toEqual(['Apple', 'b', 'c']);
    await user.click(screen.getByRole('button', { name: 'Remove Apple' }));
    expect(onRemove).toHaveBeenCalledWith('apple');
    expect(values()).toEqual(['Apple', 'b', 'c']);
  });

  it('disabled', async () => {
    const user = userEvent.setup();
    renderEditable({ multiple: true, disabled: true, defaultValue: ['apple'] });
    expect(input().parentElement).toHaveClass('disabled');
    expect(input()).toBeDisabled();
    expect(chips()[0]).toHaveClass('disabled');
    expect(screen.getByRole('button', { name: 'Remove Apple' })).toBeDisabled();
    await user.click(chips()[0]!);
    expect(highlighted()).toEqual([]);
  });

  it('works controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [tags, setTags] = useState<string[]>(['a']);
      return (
        <>
          <Combobox
            editable
            multiple
            allowCustom
            aria-label="Tags"
            value={tags}
            onChange={setTags}
          />
          <output data-testid="out">{tags.join('|')}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(values()).toEqual(['a']);
    await user.type(input(), 'b{Enter}');
    expect(screen.getByTestId('out')).toHaveTextContent('a|b');
  });

  it('forwards refs to the input', () => {
    const ref = { current: null as HTMLInputElement | null };
    renderEditable({ multiple: true, innerRef: ref });
    expect(ref.current).toBe(input());
  });
});

describe('Combobox editable free entry', () => {
  it('commits trimmed text on Enter without duplicates; created values become options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderEditable({
      multiple: true,
      allowCustom: true,
      onChange,
      children: null,
      name: 'tags',
    });
    await user.type(input(), '  foo {Enter}');
    expect(values()).toEqual(['foo']);
    expect(input()).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith(['foo']);
    await user.type(input(), 'foo{Enter}');
    expect(values()).toEqual(['foo']);
    expect(input()).toHaveValue('foo');
    await user.clear(input());
    await user.type(input(), 'bar{Enter}');
    expect(fields()).toEqual(['foo', 'bar']);
    // Commas stay part of a value without an explicit separator.
    await user.type(input(), 'a,b{Enter}');
    expect(values()).toEqual(['foo', 'bar', 'a,b']);

    await user.click(screen.getByRole('button', { name: 'Remove foo' }));
    expect(option('foo')).not.toHaveClass('selected');
    await user.type(input(), 'fo');
    expect(menu()).toHaveClass('show');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(values()).toEqual(['bar', 'a,b', 'foo']);
  });

  it('splits typed text on the separator', async () => {
    const user = userEvent.setup();
    renderEditable({
      multiple: true,
      allowCustom: true,
      separator: ',',
      children: null,
    });
    await user.type(input(), 'a, b,c');
    expect(values()).toEqual(['a', 'b']);
    expect(input()).toHaveValue('c');
  });

  it('splits pastes containing the separator', async () => {
    const user = userEvent.setup();
    renderEditable({
      multiple: true,
      allowCustom: true,
      separator: ';',
      children: null,
    });
    await user.click(input());
    await user.paste('x; y;;z');
    expect(values()).toEqual(['x', 'y', 'z']);
    expect(input()).toHaveValue('');
    fireEvent.paste(input(), { clipboardData: { getData: () => 'plain' } });
    expect(values()).toEqual(['x', 'y', 'z']);
  });

  it('createOnBlur commits pending text unless focus moves to a chip', async () => {
    const user = userEvent.setup();
    renderEditable({
      multiple: true,
      allowCustom: true,
      createOnBlur: true,
      defaultValue: ['a'],
      children: null,
    });
    await user.type(input(), 'b');
    await user.click(chips()[0]!);
    expect(values()).toEqual(['a']);
    expect(input()).toHaveValue('b');
    await user.click(input());
    await user.click(screen.getByText('outside'));
    expect(values()).toEqual(['a', 'b']);
    expect(screen.getByText('outside')).toHaveFocus();
  });

  it('does not commit on blur by default', async () => {
    const user = userEvent.setup();
    renderEditable({ multiple: true, allowCustom: true, children: null });
    await user.type(input(), 'b');
    await user.tab();
    expect(values()).toEqual([]);
    expect(input()).toHaveValue('b');
  });

  it('without allowCustom, Enter on unmatched text does nothing', async () => {
    const user = userEvent.setup();
    renderEditable({ multiple: true });
    await user.type(input(), 'kiwi{Enter}');
    expect(values()).toEqual([]);
  });
});

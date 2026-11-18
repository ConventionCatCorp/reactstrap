import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Chip, ChipInput } from '..';

const input = () => screen.getByRole('textbox') as HTMLInputElement;
const chips = () => [...document.querySelectorAll<HTMLElement>('.chip')];
const values = () => chips().map((c) => c.dataset.bsChipValue);
const selected = () =>
  chips()
    .filter((c) => c.classList.contains('active'))
    .map((c) => c.dataset.bsChipValue);
const live = () => document.querySelector('[aria-live]')!;

describe('ChipInput', () => {
  it('should render the Bootstrap 6 markup', () => {
    render(
      <ChipInput
        className="x"
        color="primary"
        defaultValue={['a']}
        placeholder="Add"
        id="tags"
      />,
    );
    const root = input().parentElement!;
    expect(root).toHaveClass('x chip-input theme-primary');
    expect(input()).toHaveClass('form-ghost');
    expect(input()).toHaveAttribute('id', 'tags');
    expect(input()).toHaveAttribute('placeholder', 'Add');
    const [chip] = chips();
    expect(chip).toHaveClass('chip');
    expect(chip).toHaveAttribute('tabindex', '0');
    const dismiss = screen.getByRole('button', { name: 'Remove a' });
    expect(dismiss).toHaveClass('chip-dismiss');
    expect(dismiss).toHaveAttribute('tabindex', '-1');
    expect(live()).toHaveClass('visually-hidden');
    expect(live()).toHaveAttribute('aria-live', 'polite');
  });

  it('should add a trimmed chip on Enter and announce it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ChipInput onChange={onChange} />);
    await user.type(input(), '  foo {Enter}');
    expect(values()).toEqual(['foo']);
    expect(input()).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith(['foo']);
    expect(live()).toHaveTextContent('Added foo');
  });

  it('should split on the separator while typing', async () => {
    const user = userEvent.setup();
    render(<ChipInput />);
    await user.type(input(), 'a,b,c');
    expect(values()).toEqual(['a', 'b']);
    expect(input()).toHaveValue('c');
  });

  it('should not split with separator={null}', async () => {
    const user = userEvent.setup();
    render(<ChipInput separator={null} />);
    await user.type(input(), 'a,b{Enter}');
    expect(values()).toEqual(['a,b']);
  });

  it('should split pastes containing the separator', async () => {
    const user = userEvent.setup();
    render(<ChipInput separator=";" />);
    await user.click(input());
    await user.paste('x; y;;z');
    expect(values()).toEqual(['x', 'y', 'z']);
    expect(input()).toHaveValue('');
  });

  it('should reject duplicates unless allowDuplicates', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<ChipInput defaultValue={['a']} />);
    await user.type(input(), 'a{Enter}');
    expect(values()).toEqual(['a']);
    unmount();
    render(<ChipInput defaultValue={['a']} allowDuplicates />);
    await user.type(input(), 'a{Enter}');
    expect(values()).toEqual(['a', 'a']);
  });

  it('should respect maxChips', async () => {
    const user = userEvent.setup();
    render(<ChipInput maxChips={2} />);
    await user.type(input(), 'a,b,c,');
    expect(values()).toEqual(['a', 'b']);
  });

  it('should let onAdd and onRemove cancel', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn((v: string) => v !== 'no');
    const onRemove = vi.fn(() => false);
    render(
      <ChipInput defaultValue={['a']} onAdd={onAdd} onRemove={onRemove} />,
    );
    await user.type(input(), 'no{Enter}yes{Enter}');
    expect(values()).toEqual(['a', 'yes']);
    await user.click(screen.getByRole('button', { name: 'Remove a' }));
    expect(onRemove).toHaveBeenCalledWith('a', 0);
    expect(values()).toEqual(['a', 'yes']);
  });

  it('should create a chip on blur unless focus moves to a chip', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ChipInput defaultValue={['a']} />
        <button type="button">elsewhere</button>
      </>,
    );
    await user.type(input(), 'b');
    await user.click(chips()[0]!);
    expect(values()).toEqual(['a']);
    expect(input()).toHaveValue('b');
    await user.click(input());
    await user.click(screen.getByRole('button', { name: 'elsewhere' }));
    expect(values()).toEqual(['a', 'b']);
  });

  it('should not create on blur with createOnBlur={false}', async () => {
    const user = userEvent.setup();
    render(<ChipInput createOnBlur={false} />);
    await user.type(input(), 'b');
    await user.tab();
    expect(values()).toEqual([]);
  });

  it('should remove a chip via its dismiss button and refocus the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ChipInput defaultValue={['a', 'b']} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Remove a' }));
    expect(values()).toEqual(['b']);
    expect(onChange).toHaveBeenLastCalledWith(['b']);
    expect(input()).toHaveFocus();
    expect(live()).toHaveTextContent('Removed a');
  });

  it('should select the last chip with Backspace on an empty input, then remove it', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a', 'b', 'c']} />);
    await user.click(input());
    await user.keyboard('{Backspace}');
    expect(selected()).toEqual(['c']);
    expect(chips()[2]).toHaveFocus();
    await user.keyboard('{Backspace}');
    expect(values()).toEqual(['a', 'b']);
    // The nearest remaining chip is selected and focused
    expect(selected()).toEqual(['b']);
    expect(chips()[1]).toHaveFocus();
  });

  it('should only select (not remove) with Backspace when the input has text', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a']} />);
    await user.type(input(), 'x{Backspace}');
    expect(input()).toHaveValue('');
    expect(selected()).toEqual([]);
  });

  it('should navigate chips with the arrow keys, Home and End', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a', 'b', 'c']} />);
    await user.click(input());
    await user.keyboard('{ArrowLeft}');
    expect(selected()).toEqual(['c']);
    await user.keyboard('{ArrowLeft}');
    expect(selected()).toEqual(['b']);
    expect(chips()[1]).toHaveFocus();
    await user.keyboard('{Home}');
    expect(selected()).toEqual(['a']);
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(selected()).toEqual(['c']);
    // Past the last chip → input
    await user.keyboard('{ArrowRight}');
    expect(input()).toHaveFocus();
    expect(selected()).toEqual([]);
    await user.keyboard('{ArrowLeft}');
    await user.keyboard('{End}');
    expect(input()).toHaveFocus();
    expect(selected()).toEqual([]);
  });

  it('should extend the selection with Shift+arrows', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a', 'b', 'c']} />);
    await user.click(input());
    await user.keyboard('{ArrowLeft}{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}');
    expect(selected()).toEqual(['a', 'b', 'c']);
    await user.keyboard('{Delete}');
    expect(values()).toEqual([]);
    expect(input()).toHaveFocus();
  });

  it('should select all chips with Ctrl/Cmd+A', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a', 'b']} />);
    await user.click(chips()[0]!);
    await user.keyboard('{Control>}a{/Control}');
    expect(selected()).toEqual(['a', 'b']);
    await user.keyboard('{Meta>}a{/Meta}');
    expect(selected()).toEqual(['a', 'b']);
  });

  it('should clear the selection and refocus the input on Escape in a chip', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a']} />);
    await user.click(chips()[0]!);
    expect(selected()).toEqual(['a']);
    await user.keyboard('{Escape}');
    expect(selected()).toEqual([]);
    expect(input()).toHaveFocus();
  });

  it('should clear text and blur on Escape in the input', async () => {
    const user = userEvent.setup();
    render(<ChipInput createOnBlur={false} />);
    await user.type(input(), 'abc{Escape}');
    expect(input()).toHaveValue('');
    expect(input()).not.toHaveFocus();
  });

  it('should select with the mouse: click, Ctrl/Cmd-click toggle, Shift-click range', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a', 'b', 'c', 'd']} />);
    await user.click(chips()[1]!);
    expect(selected()).toEqual(['b']);
    expect(chips()[1]).toHaveFocus();
    await user.keyboard('{Control>}');
    await user.click(chips()[3]!);
    await user.keyboard('{/Control}');
    expect(selected()).toEqual(['b', 'd']);
    await user.keyboard('{Meta>}');
    await user.click(chips()[1]!);
    await user.keyboard('{/Meta}');
    expect(selected()).toEqual(['d']);
    await user.keyboard('{Shift>}');
    await user.click(chips()[0]!);
    await user.keyboard('{/Shift}');
    expect(selected()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('should focus the input and clear the selection on a background click', async () => {
    const user = userEvent.setup();
    render(<ChipInput defaultValue={['a']} />);
    await user.click(chips()[0]!);
    await user.click(input().parentElement!);
    expect(input()).toHaveFocus();
    expect(selected()).toEqual([]);
  });

  it('should report selection changes and accept a controlled selection', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { rerender } = render(
      <ChipInput
        defaultValue={['a', 'b']}
        onSelectionChange={onSelectionChange}
      />,
    );
    await user.click(chips()[1]!);
    expect(onSelectionChange).toHaveBeenLastCalledWith([1]);
    rerender(<ChipInput defaultValue={['a', 'b']} selected={[0]} />);
    expect(selected()).toEqual(['a']);
  });

  it('should render hidden inputs for name', () => {
    render(<ChipInput name="tags" defaultValue={['a', 'b']} />);
    const hidden = document.querySelectorAll<HTMLInputElement>(
      'input[type=hidden][name=tags]',
    );
    expect([...hidden].map((h) => h.value)).toEqual(['a', 'b']);
  });

  it('should disable input and chips', async () => {
    const user = userEvent.setup();
    render(<ChipInput disabled defaultValue={['a']} />);
    expect(input().parentElement).toHaveClass('disabled');
    expect(input()).toBeDisabled();
    expect(chips()[0]).toHaveClass('disabled');
    expect(chips()[0]).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('button', { name: 'Remove a' })).toBeDisabled();
    await user.click(chips()[0]!);
    expect(selected()).toEqual([]);
  });

  it('should put valid/invalid on the ghost input', () => {
    render(<ChipInput invalid />);
    expect(input()).toHaveClass('form-ghost is-invalid');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
  });

  it('should hide dismiss buttons with dismissible={false} and use custom labels', () => {
    const { rerender } = render(
      <ChipInput defaultValue={['a']} dismissible={false} />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(
      <ChipInput
        defaultValue={['a']}
        dismissLabel={(v) => `Delete ${v}`}
        dismissIcon="×"
      />,
    );
    expect(screen.getByRole('button', { name: 'Delete a' })).toHaveTextContent(
      '×',
    );
  });

  it('should render custom chips via renderChip', async () => {
    const user = userEvent.setup();
    render(
      <ChipInput
        defaultValue={['a', 'b']}
        renderChip={(props, { value, index }) => (
          <Chip {...props} color={index ? 'danger' : 'success'}>
            #{value}
          </Chip>
        )}
      />,
    );
    expect(chips()[0]).toHaveClass('theme-success');
    expect(chips()[1]).toHaveTextContent('#b');
    await user.click(chips()[1]!);
    expect(selected()).toEqual(['b']);
  });

  it('should work controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [tags, setTags] = useState(['a']);
      return (
        <>
          <ChipInput value={tags} onChange={setTags} />
          <output data-testid="out">{tags.join('|')}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.type(input(), 'b{Enter}');
    expect(screen.getByTestId('out')).toHaveTextContent('a|b');
  });

  it('should forward refs to the ghost input', () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<ChipInput innerRef={ref} />);
    expect(ref.current).toBe(input());
  });

  it('should keep pending text on paste without separator', () => {
    render(<ChipInput />);
    fireEvent.paste(input(), { clipboardData: { getData: () => 'plain' } });
    expect(values()).toEqual([]);
  });
});

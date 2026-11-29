import { createRef, useState } from 'react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Combobox,
  ComboboxItem,
  Label,
  MenuDivider,
  MenuHeader,
  type ComboboxProps,
} from '..';
import { lastFloating, middleware } from '../testUtils';

const fruits = (
  <>
    <MenuHeader>Fruit</MenuHeader>
    <ComboboxItem value="apple">Apple</ComboboxItem>
    <ComboboxItem value="banana" disabled>
      Banana
    </ComboboxItem>
    <ComboboxItem value="cherry" description="Red">
      Cherry
    </ComboboxItem>
    <MenuDivider />
    <ComboboxItem value="creme">Crème brûlée</ComboboxItem>
  </>
);

const renderCombobox = (props: Partial<ComboboxProps> = {}) =>
  render(
    <>
      <Combobox placeholder="Pick one" {...(props as ComboboxProps)}>
        {props.children ?? fruits}
      </Combobox>
      <button type="button">outside</button>
    </>,
  );

const toggle = () =>
  screen.getByRole('button', { expanded: false }) as HTMLElement;
const option = (name: string) =>
  within(document.querySelector('.menu') as HTMLElement)
    .getByText(name)
    .closest('.menu-item') as HTMLElement;

describe('Combobox', () => {
  it('renders the toggle, value, caret and a persistent listbox next to it', () => {
    renderCombobox();
    const t = toggle();
    expect(t.tagName).toBe('BUTTON');
    expect(t).toHaveAttribute('type', 'button');
    expect(t).toHaveClass('form-control', 'combobox-toggle');
    expect(t).not.toHaveClass('show');
    expect(t).toHaveAttribute('aria-haspopup', 'listbox');
    expect(t).toHaveAttribute('aria-expanded', 'false');
    const value = t.querySelector('.combobox-value');
    expect(value).toHaveClass('combobox-placeholder');
    expect(value).toHaveTextContent('Pick one');
    expect(t.querySelector('svg.combobox-caret')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    // Items stay mounted while closed; the menu is the toggle's next sibling.
    const menu = t.nextElementSibling as HTMLElement;
    expect(menu).toHaveClass('menu');
    expect(menu).not.toHaveClass('show');
    expect(menu).toHaveAttribute('role', 'listbox');
    expect(menu).toHaveAttribute('aria-hidden', 'true');
    expect(t).toHaveAttribute('aria-controls', menu.id);
    expect(option('Apple')).toHaveAttribute('role', 'option');
    expect(option('Apple')).toHaveAttribute('aria-selected', 'false');
    expect(option('Banana')).toHaveAttribute('aria-disabled', 'true');
  });

  it('size and validation classes', () => {
    renderCombobox({ bsSize: 'sm', invalid: true, className: 'x' });
    expect(toggle()).toHaveClass('form-control-sm', 'is-invalid', 'x');
  });

  it('single: selects, closes, refocuses the toggle and calls onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderCombobox({ onChange });
    await user.click(toggle());
    const t = screen.getByRole('button', { expanded: true });
    expect(t).toHaveClass('show');
    expect(screen.getByRole('listbox')).toHaveClass('show');

    await user.click(option('Cherry'));
    expect(onChange).toHaveBeenCalledWith('cherry');
    expect(t).toHaveAttribute('aria-expanded', 'false');
    expect(t).toHaveFocus();
    const value = t.querySelector('.combobox-value');
    expect(value).not.toHaveClass('combobox-placeholder');
    expect(value).toHaveTextContent('Cherry');
    expect(option('Cherry')).toHaveClass('selected');
    expect(option('Cherry')).toHaveAttribute('aria-selected', 'true');
    expect(option('Cherry').querySelector('.menu-item-check')).not.toBeNull();

    // Re-picking the same value doesn't fire onChange.
    await user.click(t);
    await user.click(option('Cherry'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('ignores disabled options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderCombobox({ onChange, defaultOpen: true });
    await user.click(option('Banana'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('controlled value', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string | null>('apple');
      return (
        <>
          <Combobox value={value} onChange={setValue}>
            {fruits}
          </Combobox>
          <button type="button" onClick={() => setValue(null)}>
            clear
          </button>
        </>
      );
    }
    render(<Controlled />);
    expect(document.querySelector('.combobox-value')).toHaveTextContent(
      'Apple',
    );
    await user.click(screen.getByText('clear'));
    expect(document.querySelector('.combobox-value')).toHaveTextContent('');
  });

  it('multiple: toggles values, stays open, summarises and submits one field per value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderCombobox({
      multiple: true,
      onChange,
      name: 'fruit',
    });
    const fields = () =>
      [
        ...container.querySelectorAll<HTMLInputElement>(
          'input[type=hidden][name=fruit]',
        ),
      ].map((f) => (f.disabled ? null : f.value));
    // Empty: the first field stays, disabled, so nothing is submitted.
    const first = container.querySelector(
      'input[type=hidden]',
    ) as HTMLInputElement;
    expect(fields()).toEqual([null]);
    expect(first.nextElementSibling).toHaveClass('combobox-toggle');
    expect(screen.getByRole('listbox', { hidden: true })).toHaveAttribute(
      'aria-multiselectable',
      'true',
    );

    await user.click(toggle());
    await user.click(option('Apple'));
    expect(onChange).toHaveBeenLastCalledWith(['apple']);
    expect(screen.getByRole('listbox')).toHaveClass('show');
    expect(document.querySelector('.combobox-value')).toHaveTextContent(
      'Apple',
    );

    await user.click(option('Cherry'));
    expect(onChange).toHaveBeenLastCalledWith(['apple', 'cherry']);
    expect(document.querySelector('.combobox-value')).toHaveTextContent(
      '2 selected',
    );
    expect(fields()).toEqual(['apple', 'cherry']);

    await user.click(option('Apple'));
    expect(onChange).toHaveBeenLastCalledWith(['cherry']);
    expect(fields()).toEqual(['cherry']);
    // The first field is a stable node.
    expect(container.querySelector('input[type=hidden]')).toBe(first);

    await user.click(screen.getByText('outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('single: submits one field, empty while nothing is selected', async () => {
    const user = userEvent.setup();
    const { container } = renderCombobox({ name: 'fruit' });
    const field = container.querySelector(
      'input[type=hidden]',
    ) as HTMLInputElement;
    expect(field).toBeEnabled();
    expect(field.value).toBe('');
    await user.click(toggle());
    await user.click(option('Apple'));
    expect(field.value).toBe('apple');
  });

  it('does not submit values of disabled options', () => {
    const { container, unmount } = renderCombobox({
      multiple: true,
      name: 'f',
      defaultValue: ['banana', 'apple'],
    } as Partial<ComboboxProps>);
    const values = () =>
      [...container.querySelectorAll<HTMLInputElement>('input[type=hidden]')]
        .filter((f) => !f.disabled)
        .map((f) => f.value);
    expect(values()).toEqual(['apple']);
    unmount();
    const single = renderCombobox({ name: 'f', defaultValue: 'banana' });
    expect(single.container.querySelector('input[type=hidden]')).toBeDisabled();
  });

  it('follows the form attribute and dispatches bubbling input/change from the first field', async () => {
    const user = userEvent.setup();
    const events: string[] = [];
    const listen = (e: Event) =>
      events.push(`${e.type}:${(e.target as HTMLInputElement).value}`);
    document.addEventListener('input', listen);
    document.addEventListener('change', listen);
    try {
      render(
        <>
          <form id="f" />
          <Combobox name="fruit" form="f" placeholder="Pick one">
            {fruits}
          </Combobox>
        </>,
      );
      const field = document.querySelector(
        'input[type=hidden]',
      ) as HTMLInputElement;
      expect(field).toHaveAttribute('form', 'f');
      await user.click(toggle());
      await user.click(option('Cherry'));
      expect(events).toEqual(['input:cherry', 'change:cherry']);
      expect(new FormData(field.form!).getAll('fruit')).toEqual(['cherry']);
    } finally {
      document.removeEventListener('input', listen);
      document.removeEventListener('change', listen);
    }
  });

  it('form reset restores the initial selection unless cancelled', async () => {
    vi.useFakeTimers();
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onChange = vi.fn();
      render(
        <form data-testid="form">
          <Combobox
            multiple
            name="fruit"
            defaultValue={['apple']}
            onChange={onChange}
          >
            {fruits}
          </Combobox>
        </form>,
      );
      const form = screen.getByTestId('form') as HTMLFormElement;
      await user.click(toggle());
      await user.click(option('Cherry'));
      expect(new FormData(form).getAll('fruit')).toEqual(['apple', 'cherry']);

      const cancel = (e: Event) => e.preventDefault();
      form.addEventListener('reset', cancel);
      act(() => {
        form.reset();
        vi.runAllTimers();
      });
      expect(new FormData(form).getAll('fruit')).toEqual(['apple', 'cherry']);
      form.removeEventListener('reset', cancel);

      act(() => {
        form.reset();
        vi.runAllTimers();
      });
      expect(new FormData(form).getAll('fruit')).toEqual(['apple']);
      expect(onChange).toHaveBeenLastCalledWith(['apple']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('maxItems, onAdd and onRemove limit changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onAdd = vi.fn((v: string) => v !== 'creme');
    const onRemove = vi.fn(() => false);
    renderCombobox({
      multiple: true,
      maxItems: 2,
      onChange,
      onAdd,
      onRemove,
      defaultOpen: true,
      children: (
        <>
          {fruits}
          <ComboboxItem value="date">Date</ComboboxItem>
        </>
      ),
    } as Partial<ComboboxProps>);
    await user.click(option('Crème brûlée'));
    expect(onAdd).toHaveBeenCalledWith('creme');
    expect(onChange).not.toHaveBeenCalled();
    await user.click(option('Apple'));
    await user.click(option('Cherry'));
    await user.click(option('Date'));
    expect(onChange).toHaveBeenLastCalledWith(['apple', 'cherry']);
    expect(option('Date')).not.toHaveClass('selected');
    await user.click(option('Apple'));
    expect(onRemove).toHaveBeenCalledWith('apple');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('renderValue overrides the toggle content', () => {
    renderCombobox({
      multiple: true,
      defaultValue: ['apple', 'cherry'],
      renderValue: (selected) => selected.map((s) => s.value).join(' + '),
    } as Partial<ComboboxProps>);
    expect(document.querySelector('.combobox-value')).toHaveTextContent(
      'apple + cherry',
    );
  });

  it('search: clears and focuses on open, filters, normalizes, shows no results', async () => {
    const user = userEvent.setup();
    renderCombobox({ search: { placeholder: 'Find', normalize: true } });
    await user.click(toggle());
    const input = screen.getByPlaceholderText('Find');
    expect(input).toHaveClass('form-control', 'combobox-search-input');
    expect(input.parentElement).toHaveClass('combobox-search');
    expect(input).toHaveFocus();

    await user.type(input, 'creme');
    expect(option('Crème brûlée')).toBeVisible();
    expect(option('Apple')).not.toBeVisible();
    expect(document.querySelector('.combobox-no-results')).toBeNull();

    // Description text matches too.
    await user.clear(input);
    await user.type(input, 'red');
    expect(option('Cherry')).toBeVisible();
    expect(option('Apple')).not.toBeVisible();

    await user.clear(input);
    await user.type(input, 'zzz');
    expect(document.querySelector('.combobox-no-results')).toHaveTextContent(
      'No results',
    );

    await user.keyboard('{Escape}');
    expect(toggle()).toHaveFocus();
    await user.click(toggle());
    expect(screen.getByPlaceholderText('Find')).toHaveValue('');
    expect(option('Apple')).toBeVisible();
  });

  it('search without normalize keeps diacritics significant', async () => {
    const user = userEvent.setup();
    renderCombobox({ search: true });
    await user.click(toggle());
    await user.type(screen.getByRole('textbox'), 'creme');
    expect(option('Crème brûlée')).not.toBeVisible();
  });

  it('keyboard: ↓ in search focuses the first visible option, arrows skip hidden/disabled', async () => {
    const user = userEvent.setup();
    renderCombobox({ search: true });
    await user.click(toggle());
    await user.type(screen.getByRole('textbox'), 'e');
    // "e" matches Apple, Cherry (and Crème); Banana is disabled.
    await user.keyboard('{ArrowDown}');
    expect(option('Apple')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(option('Cherry')).toHaveFocus();
    await user.keyboard('{End}');
    expect(option('Crème brûlée')).toHaveFocus();
    // Home/End keep their native caret behaviour in the search box.
    screen.getByRole('textbox').focus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('textbox')).toHaveFocus();
    option('Crème brûlée').focus();
    await user.keyboard('{Enter}');
    expect(document.querySelector('.combobox-value')).toHaveTextContent(
      'Crème brûlée',
    );
    expect(screen.getByRole('button', { expanded: false })).toHaveFocus();
  });

  it('keyboard: ↓ on the toggle opens and focuses the first option; Tab closes', async () => {
    const user = userEvent.setup();
    renderCombobox();
    toggle().focus();
    await user.keyboard('{ArrowDown}');
    expect(option('Apple')).toHaveFocus();
    await user.keyboard('{Tab}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('disabled', async () => {
    const user = userEvent.setup();
    const { container } = renderCombobox({ disabled: true, name: 'f' });
    expect(toggle()).toBeDisabled();
    await user.click(toggle());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(container.querySelector('input[type=hidden]')).toBeDisabled();
  });

  it('controlled open state and onToggle', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    renderCombobox({ isOpen: true, onToggle });
    expect(screen.getByRole('listbox')).toHaveClass('show');
    await user.click(screen.getByText('outside'));
    expect(onToggle).toHaveBeenCalledWith(expect.anything(), false);
    expect(screen.getByRole('listbox')).toHaveClass('show');
  });

  it('labels via id, forwards refs, positions bottom-start with offset', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <>
        <Label for="cb">Fruit</Label>
        <Combobox id="cb" innerRef={ref} offset={6} defaultOpen>
          {fruits}
        </Combobox>
      </>,
    );
    const t = screen.getByLabelText('Fruit');
    expect(ref.current).toBe(t);
    expect(lastFloating().placement).toBe('bottom-start');
    expect(middleware('offset')?.options).toBe(6);
  });

  it('portaled menu gets the max-height inline', () => {
    render(
      <Combobox defaultOpen container="body">
        {fruits}
      </Combobox>,
    );
    const menu = screen.getByRole('listbox');
    expect(menu.parentElement).toBe(document.body);
    expect(menu.style.getPropertyValue('--bs-menu-max-height')).toBe('300px');
  });
});

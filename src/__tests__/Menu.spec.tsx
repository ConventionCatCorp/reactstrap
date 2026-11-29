import { useState, type ReactNode } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Menu, MenuItem, MenuList, MenuToggle, type MenuProps } from '..';

function Controlled({
  children,
  defaultOpen = false,
  onToggle,
  ...props
}: Omit<MenuProps, 'isOpen' | 'toggle'> & {
  defaultOpen?: boolean;
  onToggle?: (open: boolean) => void;
  children?: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <Menu
      {...props}
      isOpen={isOpen}
      toggle={() => {
        onToggle?.(!isOpen);
        setIsOpen(!isOpen);
      }}
    >
      {children ?? (
        <>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem header>Header</MenuItem>
            <MenuItem>Apple</MenuItem>
            <MenuItem disabled>Banana</MenuItem>
            <MenuItem>Cherry</MenuItem>
            <MenuItem divider />
            <MenuItem>Avocado</MenuItem>
            <MenuItem text>Some text</MenuItem>
          </MenuList>
        </>
      )}
    </Menu>
  );
}

const renderMenu = (props: Parameters<typeof Controlled>[0] = {}) =>
  render(
    <>
      <Controlled {...props} />
      <button type="button">outside</button>
    </>,
  );

describe('Menu', () => {
  it('renders no wrapper: the list is the next sibling of the toggle', () => {
    const { container } = render(
      <Menu isOpen toggle={() => {}}>
        <MenuToggle>Toggle</MenuToggle>
        <MenuList>
          <MenuItem>Item</MenuItem>
        </MenuList>
      </Menu>,
    );
    const toggle = screen.getByText('Toggle');
    expect(toggle.parentElement).toBe(container);
    expect(toggle.nextElementSibling).toBe(screen.getByRole('menu'));
  });

  it('adds .show to toggle and list while open, plus aria-expanded', async () => {
    const user = userEvent.setup();
    renderMenu();
    const toggle = screen.getByText('Toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).not.toHaveClass('show');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveClass('show');
    expect(screen.getByRole('menu')).toHaveClass('menu', 'show');
  });

  it('does not toggle when disabled', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    render(
      <Menu disabled toggle={toggle}>
        <MenuToggle>Toggle</MenuToggle>
      </Menu>,
    );
    expect(screen.getByText('Toggle')).toBeDisabled();
    await user.click(screen.getByText('Toggle'));
    expect(toggle).not.toHaveBeenCalled();
  });

  describe('autoClose', () => {
    it('true: closes on outside and item clicks, once per click', async () => {
      const user = userEvent.setup();
      const onToggle = vi.fn();
      renderMenu({ defaultOpen: true, onToggle });
      await user.click(screen.getByText('Apple'));
      expect(onToggle).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();

      await user.click(screen.getByText('Toggle'));
      await user.click(screen.getByText('outside'));
      expect(onToggle).toHaveBeenLastCalledWith(false);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('ignores clicks on non-interactive content', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      await user.click(screen.getByText('Header'));
      await user.click(screen.getByText('Banana'));
      await user.click(screen.getByText('Some text'));
      expect(screen.getByRole('menu')).toHaveClass('show');
    });

    it("'inside': ignores outside clicks", async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true, autoClose: 'inside' });
      await user.click(screen.getByText('outside'));
      expect(screen.getByRole('menu')).toBeInTheDocument();
      await user.click(screen.getByText('Apple'));
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it("'outside': ignores item clicks", async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true, autoClose: 'outside' });
      await user.click(screen.getByText('Apple'));
      expect(screen.getByRole('menu')).toBeInTheDocument();
      await user.click(screen.getByText('outside'));
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('false: never closes by itself', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true, autoClose: false });
      await user.click(screen.getByText('Apple'));
      await user.click(screen.getByText('outside'));
      expect(screen.getByRole('menu')).toBeInTheDocument();
      await user.click(screen.getByText('Toggle'));
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('keeps open for MenuItem toggle={false} and form controls', async () => {
      const user = userEvent.setup();
      render(
        <Controlled defaultOpen>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem toggle={false}>Stay</MenuItem>
            <form>
              <label htmlFor="q">Query</label>
              <input id="q" />
            </form>
          </MenuList>
        </Controlled>,
      );
      await user.click(screen.getByText('Stay'));
      await user.click(screen.getByRole('textbox'));
      await user.click(screen.getByText('Query'));
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('ignores right clicks', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      await user.pointer({
        keys: '[MouseRight]',
        target: screen.getByText('outside'),
      });
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('closes when Tab moves focus outside', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      screen.getByText('Avocado').focus();
      await user.tab();
      await user.tab();
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('does not close for the event that opened it from elsewhere', async () => {
      const user = userEvent.setup();
      function External() {
        const [open, setOpen] = useState(false);
        return (
          <>
            <button type="button" onClick={() => setOpen(true)}>
              open
            </button>
            <Menu isOpen={open} toggle={() => setOpen(!open)}>
              <MenuToggle>Toggle</MenuToggle>
              <MenuList>
                <MenuItem>Item</MenuItem>
              </MenuList>
            </Menu>
          </>
        );
      }
      render(<External />);
      await user.click(screen.getByText('open'));
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });
  });

  describe('keyboard', () => {
    it('ArrowDown on the toggle opens and focuses the first item', async () => {
      const user = userEvent.setup();
      renderMenu();
      screen.getByText('Toggle').focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('menu')).toHaveClass('show');
      expect(screen.getByText('Apple')).toHaveFocus();
    });

    it('ArrowUp on the toggle opens and focuses the last item', async () => {
      const user = userEvent.setup();
      renderMenu();
      screen.getByText('Toggle').focus();
      await user.keyboard('{ArrowUp}');
      expect(screen.getByText('Avocado')).toHaveFocus();
    });

    it('moves over enabled, visible .menu-items without wrapping', async () => {
      const user = userEvent.setup();
      render(
        <Controlled defaultOpen>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem>Apple</MenuItem>
            <MenuItem disabled>Banana</MenuItem>
            <MenuItem hidden>Hidden</MenuItem>
            <MenuItem style={{ display: 'none' }}>None</MenuItem>
            <MenuItem>Cherry</MenuItem>
          </MenuList>
        </Controlled>,
      );
      screen.getByText('Apple').focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByText('Cherry')).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByText('Cherry')).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      expect(screen.getByText('Apple')).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      expect(screen.getByText('Apple')).toHaveFocus();
    });

    it('Home/End focus the first/last item', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      screen.getByText('Cherry').focus();
      await user.keyboard('{End}');
      expect(screen.getByText('Avocado')).toHaveFocus();
      await user.keyboard('{Home}');
      expect(screen.getByText('Apple')).toHaveFocus();
    });

    it('typeahead focuses the next item starting with the typed character', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      screen.getByText('Apple').focus();
      await user.keyboard('a');
      expect(screen.getByText('Avocado')).toHaveFocus();
      await user.keyboard('a');
      expect(screen.getByText('Apple')).toHaveFocus();
      await user.keyboard('c');
      expect(screen.getByText('Cherry')).toHaveFocus();
    });

    it('Escape closes and refocuses the toggle', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      screen.getByText('Cherry').focus();
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(screen.getByText('Toggle')).toHaveFocus();
    });

    it('returns focus to the toggle on keyboard selection', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      screen.getByText('Cherry').focus();
      await user.keyboard('{Enter}');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(screen.getByText('Toggle')).toHaveFocus();
    });

    it('does not hijack keys typed into inputs inside the menu', async () => {
      const user = userEvent.setup();
      render(
        <Controlled defaultOpen>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <input aria-label="search" />
            <MenuItem>Apple</MenuItem>
          </MenuList>
        </Controlled>,
      );
      const input = screen.getByLabelText('search');
      input.focus();
      await user.keyboard('a{ArrowDown}{Home}');
      expect(input).toHaveFocus();
      expect(input).toHaveValue('a');
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('native form controls and other non-items keep their arrow keys', async () => {
      const user = userEvent.setup();
      const prevented: boolean[] = [];
      // Runs after React's root listener.
      const onKeyDown = (e: KeyboardEvent) =>
        prevented.push(e.defaultPrevented);
      document.addEventListener('keydown', onKeyDown);
      onTestFinished(() => document.removeEventListener('keydown', onKeyDown));
      render(
        <Controlled defaultOpen>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <select className="menu-item" aria-label="choice">
              <option>A</option>
            </select>
            <button type="button">plain</button>
            <MenuItem>Apple</MenuItem>
          </MenuList>
        </Controlled>,
      );
      const select = screen.getByLabelText('choice');
      select.focus();
      await user.keyboard('{ArrowDown}{ArrowUp}{Home}{End}');
      expect(select).toHaveFocus();
      expect(prevented).toEqual([false, false, false, false]);
      screen.getByText('plain').focus();
      await user.keyboard('{ArrowDown}{End}a');
      expect(screen.getByText('plain')).toHaveFocus();
    });

    it('ignores keys while composing', () => {
      renderMenu();
      const toggle = screen.getByText('Toggle');
      toggle.focus();
      act(() => {
        toggle.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowDown',
            isComposing: true,
            bubbles: true,
          }),
        );
      });
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('Home/End on the toggle do nothing', async () => {
      const user = userEvent.setup();
      renderMenu({ defaultOpen: true });
      screen.getByText('Toggle').focus();
      await user.keyboard('{End}{Home}');
      expect(screen.getByText('Toggle')).toHaveFocus();
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    describe('Tab with a portaled list', () => {
      function Portaled() {
        return (
          <>
            <input aria-label="before" />
            <Controlled defaultOpen>
              <MenuToggle>Toggle</MenuToggle>
              <MenuList container="body">
                <input aria-label="first" />
                <input aria-label="last" />
              </MenuList>
            </Controlled>
            <input aria-label="after" />
          </>
        );
      }

      it('follows the toggle in the tab order', async () => {
        const user = userEvent.setup();
        render(<Portaled />);
        const toggle = screen.getByText('Toggle');
        expect(screen.getByRole('menu').parentElement).toBe(document.body);
        toggle.focus();
        await user.tab();
        expect(screen.getByLabelText('first')).toHaveFocus();
        await user.tab({ shift: true });
        expect(toggle).toHaveFocus();
        await user.tab();
        await user.tab();
        expect(screen.getByLabelText('last')).toHaveFocus();
        expect(screen.getByRole('menu')).toBeInTheDocument();
        await user.tab();
        expect(screen.getByLabelText('after')).toHaveFocus();
        // Focus left the menu: the default autoClose closes it.
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
      });

      it('leaves an inline list to the natural tab order', async () => {
        const user = userEvent.setup();
        render(
          <Controlled defaultOpen>
            <MenuToggle>Toggle</MenuToggle>
            <MenuList>
              <MenuItem>Apple</MenuItem>
              <MenuItem>Cherry</MenuItem>
            </MenuList>
          </Controlled>,
        );
        screen.getByText('Cherry').focus();
        await user.tab({ shift: true });
        expect(screen.getByText('Apple')).toHaveFocus();
        await user.tab({ shift: true });
        expect(screen.getByText('Toggle')).toHaveFocus();
      });
    });

    it('a11y={false} disables arrow navigation but keeps Escape', async () => {
      const user = userEvent.setup();
      renderMenu({ a11y: false });
      screen.getByText('Toggle').focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      await user.click(screen.getByText('Toggle'));
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('ignores keys while disabled', async () => {
      const user = userEvent.setup();
      const toggle = vi.fn();
      render(
        <Menu disabled toggle={toggle}>
          <MenuToggle tag="span" tabIndex={0}>
            Toggle
          </MenuToggle>
        </Menu>,
      );
      screen.getByText('Toggle').focus();
      await user.keyboard('{ArrowDown}');
      expect(toggle).not.toHaveBeenCalled();
    });
  });

  describe('menuRole', () => {
    it('listbox: list, items and toggle use listbox semantics', () => {
      render(
        <Menu isOpen toggle={() => {}} menuRole="listbox">
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem selected>One</MenuItem>
            <MenuItem>Two</MenuItem>
          </MenuList>
        </Menu>,
      );
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(screen.getByText('One')).toHaveAttribute('role', 'option');
      expect(screen.getByText('One')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Two')).toHaveAttribute('aria-selected', 'false');
      expect(screen.getByText('Toggle')).toHaveAttribute(
        'aria-haspopup',
        'listbox',
      );
    });

    it('listbox: disabled items stay options with aria-disabled', () => {
      render(
        <Menu isOpen toggle={() => {}} menuRole="listbox">
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem disabled>Off</MenuItem>
            <MenuItem header>Head</MenuItem>
          </MenuList>
        </Menu>,
      );
      const off = screen.getByText('Off');
      expect(off).toHaveAttribute('role', 'option');
      expect(off).toHaveAttribute('aria-disabled', 'true');
      expect(off).toHaveAttribute('aria-selected', 'false');
      expect(off).toHaveAttribute('tabindex', '-1');
      expect(off).toBeDisabled();
      expect(screen.getByText('Head')).not.toHaveAttribute('role');
    });

    it('menu (default): menuitems', () => {
      render(
        <Menu isOpen toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem>One</MenuItem>
          </MenuList>
        </Menu>,
      );
      expect(screen.getByRole('menuitem')).toHaveTextContent('One');
      expect(screen.getByText('Toggle')).toHaveAttribute(
        'aria-haspopup',
        'true',
      );
    });
  });

  it('keeps the list mounted until its exit transition ends', () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <Menu isOpen toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList style={{ transitionDuration: '0.15s' }}>
            <MenuItem>One</MenuItem>
          </MenuList>
        </Menu>,
      );
      const menu = screen.getByRole('menu');
      rerender(
        <Menu isOpen={false} toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList style={{ transitionDuration: '0.15s' }}>
            <MenuItem>One</MenuItem>
          </MenuList>
        </Menu>,
      );
      expect(menu).toBeInTheDocument();
      expect(menu).not.toHaveClass('show');
      expect(menu).toHaveAttribute('data-bs-placement', 'bottom-start');
      act(() => vi.advanceTimersByTime(200));
      expect(menu).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});

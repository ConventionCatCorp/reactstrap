import { useState } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Menu,
  MenuItem,
  MenuList,
  MenuToggle,
  Submenu,
  type SubmenuProps,
} from '..';
import { useFloating } from '@floating-ui/react-dom';

function Example({
  trigger,
  defaultOpen = true,
}: {
  trigger?: SubmenuProps['trigger'];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Menu isOpen={open} toggle={() => setOpen(!open)}>
        <MenuToggle>Toggle</MenuToggle>
        <MenuList>
          <MenuItem>Top</MenuItem>
          <Submenu label="More" trigger={trigger} data-testid="more">
            <MenuItem>Nested A</MenuItem>
            <Submenu label="Deeper" data-testid="deeper">
              <MenuItem>Deep item</MenuItem>
            </Submenu>
            <MenuItem>Nested B</MenuItem>
          </Submenu>
          <Submenu label="Other" trigger={trigger} data-testid="other">
            <MenuItem>Other item</MenuItem>
          </Submenu>
        </MenuList>
      </Menu>
      <button type="button">outside</button>
    </>
  );
}

const nestedMenu = (testId: string) =>
  screen.getByTestId(testId).querySelector(':scope > .menu');

let user: ReturnType<typeof userEvent.setup>;

beforeEach(() => {
  vi.useFakeTimers();
  user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Submenu', () => {
  it('renders div.submenu with a trigger item announcing its popup', () => {
    render(<Example />);
    const wrapper = screen.getByTestId('more');
    expect(wrapper).toHaveClass('submenu');
    expect(wrapper).not.toHaveClass('show');
    const trigger = screen.getByText('More');
    expect(trigger).toHaveClass('menu-item');
    expect(trigger.parentElement).toBe(wrapper);
    expect(trigger).toHaveAttribute('aria-haspopup', 'true');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(nestedMenu('more')).toBeNull();
  });

  it('opens on click, nested list floats at end-start of the wrapper', async () => {
    render(<Example trigger="click" />);
    await user.click(screen.getByText('More'));
    expect(screen.getByTestId('more')).toHaveClass('show');
    expect(screen.getByText('More')).toHaveAttribute('aria-expanded', 'true');
    const nested = nestedMenu('more')!;
    expect(nested).toHaveClass('menu', 'show');
    // The parent menu stays open.
    expect(screen.getByText('Top').parentElement).toHaveClass('show');

    // The last call positioning against the wrapper (other lists render after it).
    const opts = vi
      .mocked(useFloating)
      .mock.calls.map(([o]) => o ?? {})
      .findLast((o) => o.elements?.reference === screen.getByTestId('more'))!;
    expect(opts.placement).toBe('right-start');
    const mw = (name: string) =>
      (
        opts.middleware?.find((m) => m && m.name === name) as
          { options: unknown[] } | undefined
      )?.options[0];
    expect(mw('offset')).toEqual({ mainAxis: 0, crossAxis: -4 });
    expect(mw('flip')).toMatchObject({
      fallbackPlacements: ['left-start', 'right-end', 'left-end'],
    });
    expect(mw('shift')).toMatchObject({ padding: 8 });
    expect(nested).toHaveAttribute('data-bs-placement', 'right-start');

    await user.click(screen.getByText('More'));
    expect(screen.getByTestId('more')).not.toHaveClass('show');
  });

  it('opening one closes its siblings', async () => {
    render(<Example />);
    await user.click(screen.getByText('More'));
    await user.click(screen.getByText('Other'));
    expect(screen.getByTestId('more')).not.toHaveClass('show');
    expect(screen.getByTestId('other')).toHaveClass('show');
  });

  it('item clicks inside close the whole menu; closing the parent closes children', async () => {
    render(<Example />);
    await user.click(screen.getByText('More'));
    await user.click(screen.getByText('Deeper'));
    expect(screen.getByTestId('deeper')).toHaveClass('show');
    await user.click(screen.getByText('Deep item'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.click(screen.getByText('Toggle'));
    expect(screen.getByTestId('more')).not.toHaveClass('show');
  });

  it('hover opens; leaving closes after 100ms unless re-entered', async () => {
    render(<Example />);
    await user.hover(screen.getByText('More'));
    expect(screen.getByTestId('more')).toHaveClass('show');
    await user.unhover(screen.getByTestId('more'));
    act(() => vi.advanceTimersByTime(50));
    expect(screen.getByTestId('more')).toHaveClass('show');
    await user.hover(screen.getByText('Nested A'));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByTestId('more')).toHaveClass('show');
    await user.unhover(screen.getByTestId('more'));
    act(() => vi.advanceTimersByTime(100));
    expect(screen.getByTestId('more')).not.toHaveClass('show');
  });

  it("trigger='click' ignores hover; trigger='hover' ignores clicks", async () => {
    const { unmount } = render(<Example trigger="click" />);
    await user.hover(screen.getByText('More'));
    expect(screen.getByTestId('more')).not.toHaveClass('show');
    unmount();
    render(<Example trigger="hover" />);
    await user.click(screen.getByText('Other'));
    // The hover from the click pointer opens it; a click does not toggle it closed.
    expect(screen.getByTestId('other')).toHaveClass('show');
  });

  it('keyboard: ArrowRight opens + focuses first, ArrowLeft closes + refocuses trigger', async () => {
    render(<Example />);
    screen.getByText('More').focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('more')).toHaveClass('show');
    expect(screen.getByText('Nested A')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByText('Deeper')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Deep item')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('deeper')).not.toHaveClass('show');
    expect(screen.getByText('Deeper')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('more')).not.toHaveClass('show');
    expect(screen.getByText('More')).toHaveFocus();
  });

  it('Escape inside a submenu closes only that submenu', async () => {
    render(<Example />);
    screen.getByText('More').focus();
    await user.keyboard('{ArrowRight}');
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('more')).not.toHaveClass('show');
    expect(screen.getByText('More')).toHaveFocus();
    expect(screen.getByRole('menu')).toHaveClass('show');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByText('Toggle')).toHaveFocus();
  });

  it('moving focus along the parent level closes the open submenu', async () => {
    render(<Example />);
    screen.getByText('More').focus();
    await user.keyboard('{ArrowRight}');
    await user.keyboard('{ArrowLeft}');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('more')).toHaveClass('show');
    screen.getByText('More').focus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByText('Top')).toHaveFocus();
    expect(screen.getByTestId('more')).not.toHaveClass('show');
  });

  it('parent arrow navigation includes submenu triggers', async () => {
    render(<Example />);
    screen.getByText('Top').focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByText('More')).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByText('Other')).toHaveFocus();
  });
});

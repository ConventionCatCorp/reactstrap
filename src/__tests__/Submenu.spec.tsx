import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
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

/** Stub `matchMedia` (jsdom has none); `set` flips every query and notifies listeners. */
function stubMatchMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<() => void>();
  window.matchMedia = vi.fn(
    (media: string) =>
      ({
        media,
        get matches() {
          return matches;
        },
        addEventListener: (_: string, l: () => void) => listeners.add(l),
        removeEventListener: (_: string, l: () => void) => listeners.delete(l),
      }) as unknown as MediaQueryList,
  );
  onTestFinished(() => {
    delete (window as Partial<Window>).matchMedia;
  });
  return {
    set(next: boolean) {
      matches = next;
      act(() => listeners.forEach((l) => l()));
    },
  };
}

const backItem = (testId: string) =>
  nestedMenu(testId)?.querySelector<HTMLElement>(
    ':scope > .menu-back > .menu-item',
  ) ?? null;

describe('Submenu stacked (below 576px or in a scrolling menu)', () => {
  it('renders no Back item in the flyout layout', async () => {
    stubMatchMedia(false);
    render(<Example />);
    await user.click(screen.getByText('More'));
    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 575.98px)');
    expect(backItem('more')).toBeNull();
  });

  it('taps open with trigger="hover" and focus the Back item; hover does nothing', async () => {
    stubMatchMedia(true);
    render(<Example trigger="hover" />);
    await user.hover(screen.getByText('More'));
    expect(screen.getByTestId('more')).not.toHaveClass('show');

    await user.click(screen.getByText('More'));
    expect(screen.getByTestId('more')).toHaveClass('show');
    const back = backItem('more')!;
    expect(back).toHaveFocus();
    expect(back).toHaveTextContent('Back');
    expect(back).toHaveAttribute('role', 'menuitem');
    expect(back.tagName).toBe('BUTTON');
    expect(back.parentElement).toHaveClass('menu-back');
    expect(back.parentElement).toHaveAttribute('role', 'none');
    expect(back.parentElement).toBe(nestedMenu('more')!.firstElementChild);

    // Leaving does not close a stacked panel.
    await user.unhover(screen.getByTestId('more'));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByTestId('more')).toHaveClass('show');

    await user.click(back);
    expect(screen.getByTestId('more')).not.toHaveClass('show');
    expect(screen.getByText('More')).toHaveFocus();
    // The menu stays open.
    expect(screen.getByText('Top').parentElement).toHaveClass('show');
  });

  it('keyboard: opening focuses Back, which arrow navigation includes; Escape returns to the trigger', async () => {
    stubMatchMedia(true);
    render(<Example />);
    screen.getByText('More').focus();
    await user.keyboard('{ArrowRight}');
    expect(backItem('more')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByText('Nested A')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(backItem('more')).toHaveFocus();
    await user.keyboard('{End}{ArrowUp}{Enter}');
    expect(backItem('deeper')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByTestId('deeper')).not.toHaveClass('show');
    expect(screen.getByText('Deeper')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('more')).not.toHaveClass('show');
    expect(screen.getByText('More')).toHaveFocus();
  });

  it('follows the viewport while open', async () => {
    const media = stubMatchMedia(false);
    render(<Example />);
    await user.click(screen.getByText('More'));
    expect(backItem('more')).toBeNull();
    media.set(true);
    expect(backItem('more')).not.toBeNull();
    media.set(false);
    expect(backItem('more')).toBeNull();
  });

  it('stacks inside a scrolling menu', async () => {
    render(
      <Menu isOpen toggle={() => {}}>
        <MenuToggle>Toggle</MenuToggle>
        {/* jsdom has no Bootstrap CSS: `.menu-scrollable` would set overflow-y. */}
        <MenuList scrollable style={{ overflowY: 'auto' }}>
          <Submenu label="More" trigger="hover" data-testid="more">
            <MenuItem>Nested A</MenuItem>
          </Submenu>
        </MenuList>
      </Menu>,
    );
    expect(screen.getAllByRole('menu')[0]).toHaveAttribute(
      'data-bs-menu-stacked',
    );
    await user.click(screen.getByText('More'));
    expect(backItem('more')).toHaveFocus();
  });

  it('Back label: Menu backLabel, overridden per Submenu', async () => {
    stubMatchMedia(true);
    render(
      <Menu isOpen toggle={() => {}} backLabel="Zurück">
        <MenuToggle>Toggle</MenuToggle>
        <MenuList>
          <Submenu label="More" data-testid="more">
            <MenuItem>Nested A</MenuItem>
            <Submenu label="Deeper" backLabel="Hoch" data-testid="deeper">
              <MenuItem>Deep item</MenuItem>
            </Submenu>
          </Submenu>
        </MenuList>
      </Menu>,
    );
    await user.click(screen.getByText('More'));
    expect(backItem('more')).toHaveTextContent('Zurück');
    await user.click(screen.getByText('Deeper'));
    expect(backItem('deeper')).toHaveTextContent('Hoch');
  });
});

describe('Submenu pointer and keys', () => {
  it("trigger='both': a touch tap toggles instead of opening on the synthetic hover", () => {
    render(<Example />);
    const trigger = screen.getByText('More');
    const tap = () => {
      fireEvent.pointerOver(trigger, { pointerType: 'touch' });
      fireEvent.mouseOver(trigger);
      fireEvent.click(trigger);
    };
    tap();
    expect(screen.getByTestId('more')).toHaveClass('show');
    tap();
    expect(screen.getByTestId('more')).not.toHaveClass('show');
  });

  it('ArrowLeft in a native control inside a submenu keeps its behaviour', async () => {
    render(
      <Menu isOpen toggle={() => {}}>
        <MenuToggle>Toggle</MenuToggle>
        <MenuList>
          <Submenu label="More" data-testid="more">
            <input aria-label="name" defaultValue="ab" />
          </Submenu>
        </MenuList>
      </Menu>,
    );
    await user.click(screen.getByText('More'));
    screen.getByLabelText('name').focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('more')).toHaveClass('show');
    expect(screen.getByLabelText('name')).toHaveFocus();
  });
});

import { createRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { offset, useFloating } from '@floating-ui/react-dom';
import { Dialog, Menu, MenuItem, MenuList, MenuToggle } from '..';
import { customMenuRender, lastFloating, middleware } from '../testUtils';

describe('MenuList', () => {
  it('renders div.menu with role=menu', () => {
    customMenuRender(<MenuList>Yo</MenuList>, { isOpen: true });
    const menu = screen.getByRole('menu');
    expect(menu.tagName).toBe('DIV');
    expect(menu).toHaveClass('menu', 'show');
    expect(menu).toHaveAttribute('tabindex', '-1');
    expect(menu).not.toHaveAttribute('aria-hidden');
  });

  it('is not rendered while closed', () => {
    customMenuRender(<MenuList>Yo</MenuList>, { isOpen: false });
    expect(screen.queryByText('Yo')).not.toBeInTheDocument();
  });

  it('persist: stays mounted (without .show) while closed', () => {
    customMenuRender(<MenuList persist>Yo</MenuList>, { isOpen: false });
    const menu = screen.getByText('Yo');
    expect(menu).toHaveClass('menu');
    expect(menu).not.toHaveClass('show');
    expect(menu).toHaveAttribute('aria-hidden', 'true');
    // Nothing to position while closed.
    expect(lastFloating().elements?.reference).toBeNull();
  });

  it('translucent / scrollable modifiers', () => {
    customMenuRender(
      <MenuList translucent scrollable>
        Yo
      </MenuList>,
      { isOpen: true },
    );
    expect(screen.getByText('Yo')).toHaveClass(
      'menu-translucent',
      'menu-scrollable',
    );
  });

  it('floats against the toggle with Bootstrap 6 defaults', () => {
    render(
      <Menu isOpen toggle={() => {}}>
        <MenuToggle>Toggle</MenuToggle>
        <MenuList>Yo</MenuList>
      </Menu>,
    );
    const opts = lastFloating();
    expect(opts.elements?.reference).toBe(screen.getByText('Toggle'));
    expect(opts.placement).toBe('bottom-start');
    expect(opts.transform).toBe(false);
    expect(middleware('offset')?.options).toBe(2);
    expect(middleware('flip')?.options).toEqual({
      fallbackPlacements: ['top-start', 'bottom-end', 'top-end'],
    });
    expect(middleware('shift')).toBeDefined();
    expect(middleware('size')).toBeDefined();
    const menu = screen.getByText('Yo');
    expect(menu).toHaveAttribute('data-bs-placement', 'bottom-start');
    expect(menu).not.toHaveAttribute('data-popper-placement');
    expect(menu).not.toHaveAttribute('data-bs-popper');
    expect(menu.style.position).toBe('absolute');
    expect(menu.style.transform).toBe('');
  });

  it('resolves logical placements against the toggle direction', () => {
    const { rerender } = render(
      <Menu isOpen toggle={() => {}} placement="end-start">
        <MenuToggle>Toggle</MenuToggle>
        <MenuList>Yo</MenuList>
      </Menu>,
    );
    expect(lastFloating().placement).toBe('right-start');
    rerender(
      <div dir="rtl" style={{ direction: 'rtl' }}>
        <Menu isOpen toggle={() => {}} placement="start">
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>Yo</MenuList>
        </Menu>
      </div>,
    );
    expect(lastFloating().placement).toBe('right');
  });

  it('flip={false} drops flip; custom middleware replaces by name or appends', () => {
    const custom = { name: 'custom', fn: (s: never) => s };
    render(
      <Menu isOpen toggle={() => {}}>
        <MenuToggle>Toggle</MenuToggle>
        <MenuList flip={false} middleware={[offset(10), custom]}>
          Yo
        </MenuList>
      </Menu>,
    );
    const names = lastFloating().middleware?.map((m) => m && m.name);
    expect(names).toEqual(['offset', 'shift', 'size', 'custom']);
    expect(middleware('offset')?.options).toBe(10);
  });

  it('sets data-bs-placement to the final placement (CSS transform-origin)', () => {
    render(
      <Menu isOpen toggle={() => {}} placement="top">
        <MenuToggle>Toggle</MenuToggle>
        <MenuList>Yo</MenuList>
      </Menu>,
    );
    expect(screen.getByText('Yo')).toHaveAttribute('data-bs-placement', 'top');
  });

  describe('available space', () => {
    type SizeApply = (state: {
      availableWidth: number;
      availableHeight: number;
      elements: { floating: Element };
    }) => void;
    const applySize = (state: Parameters<SizeApply>[0]) =>
      act(() =>
        (middleware('size')!.options as { apply: SizeApply }).apply(state),
      );

    function Example({ isOpen = true, scrollable = false }) {
      return (
        <Menu isOpen={isOpen} toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList persist scrollable={scrollable}>
            <MenuItem>Item</MenuItem>
          </MenuList>
        </Menu>
      );
    }

    it('size exposes the available width and height to the CSS', async () => {
      render(<Example />);
      await act(async () => {});
      const menu = screen.getByRole('menu');
      applySize({
        availableWidth: 300.7,
        availableHeight: -5,
        elements: { floating: menu },
      });
      expect(menu.style.getPropertyValue('--bs-menu-available-width')).toBe(
        '300px',
      );
      expect(menu.style.getPropertyValue('--bs-menu-available-height')).toBe(
        '0px',
      );
    });

    it('size skips a statically positioned list', async () => {
      render(
        <Menu isOpen toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList style={{ position: 'static' }}>Yo</MenuList>
        </Menu>,
      );
      await act(async () => {});
      const menu = screen.getByRole('menu');
      applySize({
        availableWidth: 300,
        availableHeight: 200,
        elements: { floating: menu },
      });
      expect(menu.style.getPropertyValue('--bs-menu-available-width')).toBe('');
    });

    it('flags an overflowing list as constrained, a scrolling one as stacked, and clears on close', async () => {
      const scrollHeight = vi
        .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
        .mockReturnValue(500);
      const clientHeight = vi
        .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
        .mockReturnValue(200);
      onTestFinished(() => {
        scrollHeight.mockRestore();
        clientHeight.mockRestore();
      });
      const { rerender } = render(<Example />);
      await act(async () => {});
      const menu = screen.getByRole('menu');
      expect(menu).toHaveAttribute('data-bs-menu-constrained');
      // No Bootstrap CSS in jsdom: `[data-bs-menu-constrained]` would set overflow-y: auto.
      expect(menu).not.toHaveAttribute('data-bs-menu-stacked');
      menu.style.overflowY = 'auto';
      applySize({
        availableWidth: 300,
        availableHeight: 200,
        elements: { floating: menu },
      });
      expect(menu).toHaveAttribute('data-bs-menu-stacked');

      rerender(<Example isOpen={false} />);
      expect(menu).not.toHaveAttribute('data-bs-menu-constrained');
      expect(menu).not.toHaveAttribute('data-bs-menu-stacked');
      expect(menu.style.getPropertyValue('--bs-menu-available-height')).toBe(
        '',
      );
    });
  });

  it('passes strategy', () => {
    customMenuRender(<MenuList strategy="fixed">Yo</MenuList>, {
      isOpen: true,
    });
    expect(lastFloating().strategy).toBe('fixed');
  });

  it('inNavbar: static, no floating styles', () => {
    customMenuRender(<MenuList>Yo</MenuList>, { isOpen: true, inNavbar: true });
    const menu = screen.getByText('Yo');
    expect(menu).toHaveAttribute('data-bs-display', 'static');
    expect(menu).not.toHaveAttribute('data-bs-placement');
    expect(menu.style.position).toBe('');
  });

  it('updateOnSelect: repositions on click', () => {
    const update = vi.fn();
    const onClick = vi.fn();
    const actual = vi.mocked(useFloating).getMockImplementation()!;
    vi.mocked(useFloating).mockImplementation((o) => ({
      ...actual(o),
      update,
    }));
    try {
      customMenuRender(
        <MenuList updateOnSelect onClick={onClick}>
          Yo
        </MenuList>,
        { isOpen: true },
      );
      screen.getByText('Yo').click();
    } finally {
      vi.mocked(useFloating).mockImplementation(actual);
    }
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('portals into container', () => {
    const el = document.createElement('div');
    el.id = 'menu-container';
    document.body.appendChild(el);
    try {
      customMenuRender(<MenuList container="#menu-container">Yo</MenuList>, {
        isOpen: true,
      });
      expect(el).toContainElement(screen.getByText('Yo'));
    } finally {
      el.remove();
    }
  });

  it('container="body" inside an open dialog portals into the dialog', () => {
    render(
      <Dialog isOpen>
        <Menu isOpen toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList container="body">
            <MenuItem>Item</MenuItem>
          </MenuList>
        </Menu>
      </Dialog>,
    );
    const menu = screen.getByRole('menu', { hidden: true });
    expect(menu.closest('dialog')).not.toBeNull();
  });

  it('renders a custom tag and forwards refs', () => {
    const ref = createRef<HTMLElement>();
    customMenuRender(
      <MenuList tag="ul" innerRef={ref}>
        Yo
      </MenuList>,
      { isOpen: true },
    );
    expect(screen.getByText('Yo').tagName).toBe('UL');
    expect(ref.current).toBe(screen.getByText('Yo'));
  });

  it('calls onOpened / onClosed', () => {
    const onOpened = vi.fn();
    const onClosed = vi.fn();
    const { rerender } = render(
      <Menu isOpen toggle={() => {}}>
        <MenuList onOpened={onOpened} onClosed={onClosed}>
          Yo
        </MenuList>
      </Menu>,
    );
    expect(onOpened).toHaveBeenCalledTimes(1);
    rerender(
      <Menu isOpen={false} toggle={() => {}}>
        <MenuList onOpened={onOpened} onClosed={onClosed}>
          Yo
        </MenuList>
      </Menu>,
    );
    expect(onClosed).toHaveBeenCalledTimes(1);
  });
});

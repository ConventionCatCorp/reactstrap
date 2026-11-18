import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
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
    expect(middleware('flip')?.options).toMatchObject({
      fallbackPlacements: ['top-start', 'bottom-end', 'top-end'],
      fallbackStrategy: 'initialPlacement',
    });
    expect(middleware('shift')).toBeDefined();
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
    expect(names).toEqual(['offset', 'shift', 'custom']);
    expect(middleware('offset')?.options).toBe(10);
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

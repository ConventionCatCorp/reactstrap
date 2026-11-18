import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Menu, MenuToggle } from '..';
import { customMenuRender } from '../testUtils';

describe('MenuToggle', () => {
  it('renders a secondary Button by default', () => {
    customMenuRender(<MenuToggle>Ello world</MenuToggle>, {});
    const toggle = screen.getByText('Ello world');
    expect(toggle.tagName).toBe('BUTTON');
    expect(toggle).toHaveClass('btn', 'btn-solid', 'theme-secondary');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-haspopup', 'true');
  });

  it('forwards color, variant and size to Button', () => {
    customMenuRender(
      <MenuToggle color="primary" variant="outline" size="sm">
        T
      </MenuToggle>,
      {},
    );
    expect(screen.getByText('T')).toHaveClass(
      'btn-outline',
      'theme-primary',
      'btn-sm',
    );
  });

  it('adds .show and aria-expanded while open', () => {
    customMenuRender(<MenuToggle>T</MenuToggle>, { isOpen: true });
    expect(screen.getByText('T')).toHaveClass('show');
    expect(screen.getByText('T')).toHaveAttribute('aria-expanded', 'true');
  });

  it('split: .menu-toggle-split and a visually hidden label', () => {
    customMenuRender(<MenuToggle split data-testid="t" />, {});
    const toggle = screen.getByTestId('t');
    expect(toggle).toHaveClass('menu-toggle-split');
    expect(toggle).not.toHaveClass('menu-toggle');
    expect(screen.getByText('Toggle Menu')).toHaveClass('visually-hidden');
  });

  it('uses aria-label for the hidden label', () => {
    customMenuRender(<MenuToggle aria-label="More" />, {});
    expect(screen.getByText('More')).toHaveClass('visually-hidden');
  });

  it('nav: renders a.nav-link and prevents navigation', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    customMenuRender(<MenuToggle nav>Nav</MenuToggle>, {
      toggle,
      isOpen: true,
    });
    const link = screen.getByText('Nav');
    expect(link.tagName).toBe('A');
    expect(link).toHaveClass('nav-link', 'show');
    expect(link).not.toHaveClass('btn');
    expect(link).toHaveAttribute('role', 'button');
    await user.click(link);
    expect(toggle).toHaveBeenCalledTimes(1);
    expect(toggle.mock.calls[0][0].defaultPrevented).toBe(true);
  });

  it('calls onClick and the context toggle', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    const onClick = vi.fn();
    customMenuRender(<MenuToggle onClick={onClick}>T</MenuToggle>, { toggle });
    await user.click(screen.getByText('T'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('does nothing when disabled', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    customMenuRender(
      <MenuToggle tag="a" href="#" disabled>
        T
      </MenuToggle>,
      { toggle },
    );
    expect(screen.getByText('T')).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByText('T'));
    expect(toggle).not.toHaveBeenCalled();
  });

  it('renders a custom tag', () => {
    customMenuRender(<MenuToggle tag="span">T</MenuToggle>, {});
    expect(screen.getByText('T').tagName).toBe('SPAN');
    expect(screen.getByText('T')).not.toHaveClass('btn');
  });

  it('forwards innerRef and ref', () => {
    const innerRef = createRef<HTMLElement>();
    const ref = createRef<HTMLButtonElement>();
    render(
      <Menu>
        <MenuToggle innerRef={innerRef}>A</MenuToggle>
        <MenuToggle ref={ref}>B</MenuToggle>
      </Menu>,
    );
    expect(innerRef.current).toBe(screen.getByText('A'));
    expect(ref.current).toBe(screen.getByText('B'));
  });
});

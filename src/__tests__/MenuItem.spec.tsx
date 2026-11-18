import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MenuDivider, MenuHeader, MenuItem } from '..';
import { customMenuRender } from '../testUtils';

describe('MenuItem', () => {
  it('renders button.menu-item[role=menuitem]', () => {
    customMenuRender(<MenuItem>Item</MenuItem>, {});
    const item = screen.getByText('Item');
    expect(item.tagName).toBe('BUTTON');
    expect(item).toHaveAttribute('type', 'button');
    expect(item).toHaveClass('menu-item');
    expect(item).toHaveAttribute('role', 'menuitem');
    expect(item).toHaveAttribute('tabindex', '0');
  });

  it('renders an anchor with href', () => {
    customMenuRender(<MenuItem href="/x">Link</MenuItem>, {});
    expect(screen.getByText('Link').tagName).toBe('A');
    expect(screen.getByText('Link')).toHaveAttribute('href', '/x');
  });

  it('active / selected / disabled', () => {
    customMenuRender(
      <>
        <MenuItem active>A</MenuItem>
        <MenuItem selected>S</MenuItem>
        <MenuItem disabled>D</MenuItem>
        <MenuItem href="#" disabled>
          L
        </MenuItem>
      </>,
      {},
    );
    expect(screen.getByText('A')).toHaveClass('menu-item', 'active');
    expect(screen.getByText('S')).toHaveClass('menu-item', 'selected');
    expect(screen.getByText('D')).toHaveClass('menu-item', 'disabled');
    expect(screen.getByText('D')).toBeDisabled();
    expect(screen.getByText('D')).toHaveAttribute('tabindex', '-1');
    expect(screen.getByText('L')).toHaveAttribute('aria-disabled', 'true');
  });

  it('divider → hr.menu-divider', () => {
    customMenuRender(<MenuItem divider data-testid="d" />, {});
    const d = screen.getByTestId('d');
    expect(d.tagName).toBe('HR');
    expect(d).toHaveClass('menu-divider');
    expect(d).not.toHaveClass('menu-item');
  });

  it('header → h6.menu-header; text → span.menu-text', () => {
    customMenuRender(
      <>
        <MenuItem header>H</MenuItem>
        <MenuItem text>T</MenuItem>
      </>,
      {},
    );
    expect(screen.getByText('H').tagName).toBe('H6');
    expect(screen.getByText('H')).toHaveClass('menu-header');
    expect(screen.getByText('H')).not.toHaveAttribute('role');
    expect(screen.getByText('T').tagName).toBe('SPAN');
    expect(screen.getByText('T')).toHaveClass('menu-text');
  });

  it('renders the icon, description and check slots', () => {
    customMenuRender(
      <MenuItem selected check icon="★" description="Details" data-testid="i">
        Label
      </MenuItem>,
      {},
    );
    const item = screen.getByTestId('i');
    const [icon, content, check] = [...item.children];
    expect(icon).toHaveClass('menu-item-icon');
    expect(icon).toHaveTextContent('★');
    expect(content).toHaveClass('menu-item-content');
    expect(screen.getByText('Details')).toHaveClass('menu-item-description');
    expect(check).toHaveClass('menu-item-check');
  });

  it('calls onClick unless inert', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    customMenuRender(
      <>
        <MenuItem onClick={onClick}>Go</MenuItem>
        <MenuItem disabled onClick={onClick} tag="span">
          No
        </MenuItem>
      </>,
      {},
    );
    await user.click(screen.getByText('Go'));
    await user.click(screen.getByText('No'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('forwards refs', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<MenuItem ref={ref}>R</MenuItem>);
    expect(ref.current).toBe(screen.getByText('R'));
  });
});

describe('MenuHeader / MenuDivider', () => {
  it('render h6.menu-header and hr.menu-divider', () => {
    render(
      <>
        <MenuHeader className="x">Head</MenuHeader>
        <MenuDivider data-testid="div" />
      </>,
    );
    expect(screen.getByText('Head').tagName).toBe('H6');
    expect(screen.getByText('Head')).toHaveClass('menu-header', 'x');
    expect(screen.getByTestId('div').tagName).toBe('HR');
    expect(screen.getByTestId('div')).toHaveClass('menu-divider');
  });

  it('accept a custom tag', () => {
    render(<MenuHeader tag="div">Head</MenuHeader>);
    expect(screen.getByText('Head').tagName).toBe('DIV');
  });
});

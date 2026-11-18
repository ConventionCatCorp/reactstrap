import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import {
  Alert,
  MenuToggle,
  MenuList,
  MenuItem,
  UncontrolledAlert,
  UncontrolledButtonMenu,
  UncontrolledMenu,
  UncontrolledPopover,
  UncontrolledTooltip,
} from '..';
import { testForDefaultClass } from '../testUtils';

let user: ReturnType<typeof userEvent.setup>;

beforeEach(() => {
  vi.useFakeTimers();
  user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('UncontrolledAlert', () => {
  it('should be an Alert', async () => {
    testForDefaultClass(Alert, 'alert');
  });

  it('should be open by default', async () => {
    render(<UncontrolledAlert>Yo!</UncontrolledAlert>);
    expect(screen.getByText('Yo!')).toBeInTheDocument();
  });

  it('should toggle when close is clicked', async () => {
    render(<UncontrolledAlert>Yo!</UncontrolledAlert>);
    await user.click(screen.getByLabelText('Close'));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText('Yo!')).not.toBeInTheDocument();
  });
});

describe('UncontrolledButtonMenu', () => {
  it('should render a .btn-group', async () => {
    render(
      <UncontrolledButtonMenu data-testid="group">Yo!</UncontrolledButtonMenu>,
    );
    expect(screen.getByTestId('group')).toHaveClass('btn-group');
    expect(screen.getByText('Yo!')).toBeInTheDocument();
  });

  it('should toggle when the toggle is clicked', async () => {
    const onToggle = vi.fn();
    render(
      <UncontrolledButtonMenu onToggle={onToggle}>
        <MenuToggle>Menu</MenuToggle>
        <MenuList>
          <MenuItem header>Header</MenuItem>
        </MenuList>
      </UncontrolledButtonMenu>,
    );

    await user.click(screen.getByText('Menu'));
    expect(screen.getByRole('menu')).toHaveClass('show');
    expect(onToggle).toHaveBeenLastCalledWith(expect.anything(), true);
  });
});

describe('UncontrolledMenu', () => {
  const renderMenu = (
    props: { defaultOpen?: boolean; onToggle?: () => void } = {},
  ) =>
    render(
      <>
        <UncontrolledMenu {...props}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem>Test</MenuItem>
          </MenuList>
        </UncontrolledMenu>
        <p>outside</p>
      </>,
    );

  it('should be closed by default', async () => {
    renderMenu();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByText('Toggle')).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('should honour defaultOpen', async () => {
    renderMenu({ defaultOpen: true });
    expect(screen.getByRole('menu')).toHaveClass('show');
  });

  it('should toggle on toggle click', async () => {
    renderMenu();
    await user.click(screen.getByText('Toggle'));
    expect(screen.getByRole('menu')).toHaveClass('show');
    await user.click(screen.getByText('Toggle'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should close on outside click and call onToggle once', async () => {
    const onToggle = vi.fn();
    renderMenu({ defaultOpen: true, onToggle });
    await user.click(screen.getByText('outside'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenLastCalledWith(expect.anything(), false);
  });

  it('should close once on item click', async () => {
    const onToggle = vi.fn();
    renderMenu({ defaultOpen: true, onToggle });
    await user.click(screen.getByText('Test'));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should open with ArrowDown and close with Escape', async () => {
    const onToggle = vi.fn();
    renderMenu({ onToggle });
    screen.getByText('Toggle').focus();
    await user.keyboard('{ArrowDown}');
    expect(onToggle).toHaveBeenLastCalledWith(expect.anything(), true);
    expect(screen.getByText('Test')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(onToggle).toHaveBeenLastCalledWith(expect.anything(), false);
    expect(screen.getByText('Toggle')).toHaveFocus();
  });
});

describe('UncontrolledTooltip', () => {
  it('tooltip should not be rendered by default', async () => {
    render(
      <div>
        <span id="dream">sandman</span>
        <UncontrolledTooltip target="dream">
          king of dream world
        </UncontrolledTooltip>
      </div>,
    );
    expect(screen.queryByText('king of dream world')).not.toBeInTheDocument();
  });

  it('tooltip should not be rendered on hover', async () => {
    render(
      <div>
        <span id="dream">sandman</span>
        <UncontrolledTooltip target="dream">
          king of dream world
        </UncontrolledTooltip>
      </div>,
    );

    fireEvent.mouseOver(screen.getByText('sandman'));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('king of dream world')).toBeInTheDocument();
  });

  it('should render correctly with a ref object as the target', async () => {
    const target = createRef<HTMLSpanElement>();
    render(
      <div>
        <span ref={target}>sandman</span>
        <UncontrolledTooltip target={target}>
          king of dream world
        </UncontrolledTooltip>
      </div>,
    );

    fireEvent.mouseOver(screen.getByText('sandman'));
    act(() => vi.advanceTimersByTime(1000));

    expect(screen.queryByText('king of dream world')).toBeInTheDocument();
  });
});

describe('UncontrolledPopover', () => {
  let target: HTMLButtonElement;

  beforeEach(() => {
    target = document.createElement('button');
    target.id = 'pop';
    document.body.appendChild(target);
  });

  afterEach(() => {
    target.remove();
  });

  it('should be closed by default and toggle on target click', () => {
    render(
      <UncontrolledPopover target="pop">
        king of dream world
      </UncontrolledPopover>,
    );

    expect(screen.queryByText('king of dream world')).not.toBeInTheDocument();
    fireEvent.click(target);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('king of dream world')).toBeInTheDocument();
  });

  it('should be open with defaultOpen', () => {
    render(
      <UncontrolledPopover target="pop" defaultOpen>
        king of dream world
      </UncontrolledPopover>,
    );

    expect(screen.getByText('king of dream world')).toBeInTheDocument();
  });
});

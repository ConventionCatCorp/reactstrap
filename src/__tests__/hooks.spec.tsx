import { useRef, useState } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useControllableState, usePresence } from '../hooks';

function Presence({
  isOpen,
  unmountOnExit,
  onEntered,
  onExited,
}: {
  isOpen: boolean;
  unmountOnExit?: boolean;
  onEntered?: () => void;
  onExited?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { mounted, closing } = usePresence(isOpen, ref, {
    unmountOnExit,
    onEntered,
    onExited,
  });
  if (!mounted) return null;
  return (
    <div
      ref={ref}
      data-testid="node"
      data-closing={closing || undefined}
      className={isOpen ? 'show' : undefined}
    />
  );
}

describe('usePresence', () => {
  afterEach(() => vi.useRealTimers());

  it('mounts on open and unmounts after close', () => {
    const onEntered = vi.fn();
    const onExited = vi.fn();
    const { rerender } = render(
      <Presence isOpen={false} onEntered={onEntered} onExited={onExited} />,
    );
    expect(screen.queryByTestId('node')).toBeNull();

    rerender(<Presence isOpen onEntered={onEntered} onExited={onExited} />);
    expect(screen.getByTestId('node')).toHaveClass('show');
    expect(onEntered).toHaveBeenCalledTimes(1);

    // jsdom reports no transition duration, so the exit completes in the same commit.
    rerender(
      <Presence isOpen={false} onEntered={onEntered} onExited={onExited} />,
    );
    expect(screen.queryByTestId('node')).toBeNull();
    expect(onExited).toHaveBeenCalledTimes(1);
  });

  it('keeps the node mounted while the exit transition runs', () => {
    vi.useFakeTimers();
    const getComputedStyle = window.getComputedStyle.bind(window);
    const spy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((el) => {
        const style = getComputedStyle(el);
        if ((el as HTMLElement).dataset?.testid !== 'node') return style;
        return {
          ...style,
          transitionDuration: '0.2s',
          transitionDelay: '0s',
        } as CSSStyleDeclaration;
      });

    const onExited = vi.fn();
    const { rerender } = render(<Presence isOpen onExited={onExited} />);
    rerender(<Presence isOpen={false} onExited={onExited} />);
    const node = screen.getByTestId('node');
    expect(node).not.toHaveClass('show');
    expect(node).toHaveAttribute('data-closing');
    expect(onExited).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByTestId('node')).toBeNull();
    expect(onExited).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it('stays mounted with unmountOnExit false', () => {
    const { rerender } = render(<Presence isOpen unmountOnExit={false} />);
    rerender(<Presence isOpen={false} unmountOnExit={false} />);
    expect(screen.getByTestId('node')).not.toHaveClass('show');
    expect(screen.getByTestId('node')).not.toHaveAttribute('data-closing');
  });
});

function Counter({
  value,
  onChange,
}: {
  value?: number;
  onChange?: (v: number) => void;
}) {
  const [count, setCount] = useControllableState(value, 0, onChange);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}

describe('useControllableState', () => {
  it('keeps its own state when uncontrolled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Counter onChange={onChange} />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('1');
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('follows value when controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState(5);
      return <Counter value={value} onChange={(v) => setValue(v * 2)} />;
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('12');
  });

  it('ignores changes the parent does not apply', async () => {
    const user = userEvent.setup();
    render(<Counter value={3} />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('3');
  });
});

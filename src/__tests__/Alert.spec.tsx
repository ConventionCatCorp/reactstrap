import { StrictMode } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { testForCustomClass, testForCustomTag } from '../testUtils';
import { Alert, UncontrolledAlert } from '..';

describe('Alert', () => {
  it('should render children', () => {
    render(<Alert>Yo!</Alert>);
    expect(screen.getByText('Yo!')).toBeInTheDocument();
  });

  it('should render additional classes', () => {
    testForCustomClass(Alert);
  });

  it('should render custom tag', () => {
    testForCustomTag(Alert);
  });

  it('should pass close className down', () => {
    render(
      <Alert toggle={() => {}} closeClassName="test-class-name">
        Yo!
      </Alert>,
    );
    expect(screen.getByLabelText('Close')).toHaveClass(
      'btn-close',
      'ms-auto',
      'test-class-name',
    );
  });

  it('should pass other props down', () => {
    render(<Alert data-testprop="testvalue">Yo!</Alert>);
    expect(screen.getByText('Yo!')).toHaveAttribute(
      'data-testprop',
      'testvalue',
    );
  });

  it('should have "success" as default theme color', () => {
    render(<Alert>Yo!</Alert>);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('alert', 'theme-success');
    expect(alert.className).not.toMatch(/alert-success/);
  });

  it('should accept color prop', () => {
    render(<Alert color="warning">Yo!</Alert>);
    expect(screen.getByRole('alert')).toHaveClass('theme-warning');
  });

  it('should render a neutral alert for color null', () => {
    render(<Alert color={null}>Yo!</Alert>);
    expect(screen.getByRole('alert').className).toBe('alert');
  });

  it('should not render fade/show classes', () => {
    render(<Alert>Yo!</Alert>);
    const alert = screen.getByRole('alert');
    expect(alert).not.toHaveClass('fade');
    expect(alert).not.toHaveClass('show');
    expect(alert).not.toHaveClass('alert-instant');
  });

  it('should add alert-instant when fade is false', () => {
    render(<Alert fade={false}>Yo!</Alert>);
    expect(screen.getByRole('alert')).toHaveClass('alert-instant');
  });

  it('should use a div tag by default', () => {
    render(<Alert>Yo!</Alert>);
    expect(screen.getByText('Yo!').tagName.toLowerCase()).toEqual('div');
  });

  it('should be non dismissible by default', () => {
    render(<Alert>Yo!</Alert>);
    expect(screen.queryByLabelText('Close')).toBe(null);
  });

  it('should render the close button after the children', () => {
    render(
      <Alert color="danger" toggle={() => {}}>
        <span>Yo!</span>
      </Alert>,
    );
    const alert = screen.getByRole('alert');
    expect(alert).not.toHaveClass('alert-dismissible');
    expect(alert.lastElementChild).toBe(screen.getByLabelText('Close'));
  });

  it('should be empty if not isOpen', () => {
    render(<Alert isOpen={false}>Yo!</Alert>);
    expect(screen.queryByText('Yo!')).toBe(null);
  });

  it('should call toggle from the close button', async () => {
    const user = userEvent.setup();
    const mockFn = vi.fn();
    render(<Alert toggle={mockFn}>Yo!</Alert>);
    await user.click(screen.getByLabelText('Close'));
    expect(mockFn).toHaveBeenCalled();
  });

  it('should render close button with custom aria-label', () => {
    render(
      <Alert toggle={() => {}} closeAriaLabel="oseclay">
        Yo!
      </Alert>,
    );
    expect(screen.getByLabelText('oseclay')).toBeInTheDocument();
  });

  it('should unmount after closing and call onExited', () => {
    const onExited = vi.fn();
    const { rerender } = render(<Alert onExited={onExited}>Yo!</Alert>);
    rerender(
      <Alert isOpen={false} onExited={onExited}>
        Yo!
      </Alert>,
    );
    expect(screen.queryByText('Yo!')).toBe(null);
    expect(onExited).toHaveBeenCalledTimes(1);
  });

  it('should add hiding while the exit transition runs', () => {
    const getComputedStyle = window.getComputedStyle;
    const spy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((el) => {
        const style = getComputedStyle(el);
        return (el as Element).classList.contains('alert')
          ? ({
              ...style,
              transitionDuration: '0.15s',
              transitionDelay: '0s',
            } as CSSStyleDeclaration)
          : style;
      });
    vi.useFakeTimers();
    try {
      const { rerender } = render(<Alert>Yo!</Alert>);
      rerender(<Alert isOpen={false}>Yo!</Alert>);
      expect(screen.getByRole('alert')).toHaveClass('hiding');
      act(() => vi.advanceTimersByTime(200));
      expect(screen.queryByRole('alert')).toBe(null);
    } finally {
      vi.useRealTimers();
      spy.mockRestore();
    }
  });

  it('works with strict mode', () => {
    const spy = vi.spyOn(console, 'error');
    render(
      <StrictMode>
        <Alert>Hello</Alert>
      </StrictMode>,
    );
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('UncontrolledAlert', () => {
  it('should close itself', async () => {
    const user = userEvent.setup();
    render(<UncontrolledAlert>Yo!</UncontrolledAlert>);
    await user.click(screen.getByLabelText('Close'));
    expect(screen.queryByText('Yo!')).toBe(null);
  });
});

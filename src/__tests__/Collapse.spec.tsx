import { StrictMode, createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Collapse } from '..';

describe('Collapse', () => {
  it('should render children', () => {
    render(<Collapse>Hello</Collapse>);
    expect(screen.getByText(/hello/i)).toBeInTheDocument();
  });

  it('works with strict mode', () => {
    const spy = vi.spyOn(console, 'error');
    render(
      <StrictMode>
        <Collapse />
      </StrictMode>,
    );
    expect(spy).not.toHaveBeenCalled();
  });

  it('should have default isOpen value as false', () => {
    render(<Collapse>Hello</Collapse>);
    expect(screen.getByText(/hello/i)).not.toHaveClass('show');
  });

  it('should render with class "collapse"', () => {
    render(<Collapse>Hello</Collapse>);
    expect(screen.getByText(/hello/i)).toHaveClass('collapse');
  });

  it('should render with class "collapse-horizontal" if it has prop horizontal', () => {
    render(<Collapse horizontal>Hello</Collapse>);
    expect(screen.getByText(/hello/i)).toHaveClass('collapse-horizontal');
  });

  it('should render with class "collapse-instant" if it has prop instant', () => {
    render(<Collapse instant>Hello</Collapse>);
    expect(screen.getByText(/hello/i)).toHaveClass(
      'collapse',
      'collapse-instant',
    );
  });

  it('should render with class "show" when isOpen is true', () => {
    render(<Collapse isOpen>Hello</Collapse>);
    expect(screen.getByText(/hello/i)).toHaveClass('collapse', 'show');
  });

  it('should toggle only .show, never .collapsing or an inline size', () => {
    const { rerender } = render(
      <Collapse isOpen={false} data-testid="collapse" />,
    );
    rerender(<Collapse isOpen data-testid="collapse" />);
    const el = screen.getByTestId('collapse');
    expect(el.className).toBe('collapse show');
    expect(el.style.height).toBe('');
    rerender(<Collapse isOpen={false} data-testid="collapse" />);
    expect(el.className).toBe('collapse');
    expect(el.style.height).toBe('');
  });

  it('should forward styles and refs', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Collapse
        innerRef={ref}
        data-testid="collapse"
        style={{ backgroundColor: 'black' }}
      />,
    );
    expect(screen.getByTestId('collapse').style.backgroundColor).toBe('black');
    expect(ref.current).toBe(screen.getByTestId('collapse'));
  });

  it('should call onEntered/onExited after transitions, not on mount', () => {
    const onEntered = vi.fn();
    const onExited = vi.fn();
    const { rerender } = render(
      <Collapse isOpen onEntered={onEntered} onExited={onExited}>
        x
      </Collapse>,
    );
    expect(onEntered).not.toHaveBeenCalled();
    rerender(
      <Collapse isOpen={false} onEntered={onEntered} onExited={onExited}>
        x
      </Collapse>,
    );
    expect(onExited).toHaveBeenCalledWith(screen.getByText('x'));
    rerender(
      <Collapse isOpen onEntered={onEntered} onExited={onExited}>
        x
      </Collapse>,
    );
    expect(onEntered).toHaveBeenCalledWith(screen.getByText('x'));
  });
});

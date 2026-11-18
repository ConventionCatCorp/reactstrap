import { render, screen } from '@testing-library/react';
import { Toast } from '..';
import {
  testForChildrenInComponent,
  testForCustomAttribute,
  testForCustomClass,
  testForCustomTag,
  testForDefaultTag,
} from '../testUtils';

describe('Toast', () => {
  it('should render children', () => {
    testForChildrenInComponent(Toast);
  });

  it('should pass className down', () => {
    testForCustomClass(Toast);
  });

  it('should pass other props down', () => {
    testForCustomAttribute(Toast);
  });

  it('should use a div tag by default', () => {
    testForDefaultTag(Toast, 'div');
  });

  it('should support custom tag', () => {
    testForCustomTag(Toast, {}, 'p');
  });

  it('should render toast.show with role alert when open', () => {
    render(<Toast>Yo!</Toast>);
    const toast = screen.getByRole('alert');
    expect(toast).toHaveClass('toast', 'show');
    expect(toast).not.toHaveClass('fade');
    expect(toast).not.toHaveClass('toast-instant');
  });

  it('should add toast-instant when fade is false', () => {
    render(<Toast fade={false}>Yo!</Toast>);
    expect(screen.getByRole('alert')).toHaveClass('toast-instant');
  });

  it('should add toast-translucent', () => {
    render(<Toast translucent>Yo!</Toast>);
    expect(screen.getByRole('alert')).toHaveClass('toast-translucent');
  });

  it('should be empty if not isOpen', () => {
    const { container } = render(<Toast isOpen={false}>Yo!</Toast>);
    expect(container.children).toHaveLength(0);
  });

  it('should unmount on close and call onExited', () => {
    const onExited = vi.fn();
    const { rerender, container } = render(
      <Toast onExited={onExited}>Yo!</Toast>,
    );
    rerender(
      <Toast isOpen={false} onExited={onExited}>
        Yo!
      </Toast>,
    );
    expect(container.children).toHaveLength(0);
    expect(onExited).toHaveBeenCalledTimes(1);
  });

  it('should keep the element without .show when unmountOnExit is false', () => {
    const { rerender } = render(<Toast unmountOnExit={false}>Yo!</Toast>);
    rerender(
      <Toast isOpen={false} unmountOnExit={false}>
        Yo!
      </Toast>,
    );
    const toast = screen.getByText('Yo!');
    expect(toast).toHaveClass('toast');
    expect(toast).not.toHaveClass('show');
  });

  it('should call onEntered when opened', () => {
    const onEntered = vi.fn();
    const { rerender } = render(
      <Toast isOpen={false} onEntered={onEntered}>
        Yo!
      </Toast>,
    );
    rerender(<Toast onEntered={onEntered}>Yo!</Toast>);
    expect(onEntered).toHaveBeenCalledTimes(1);
  });
});

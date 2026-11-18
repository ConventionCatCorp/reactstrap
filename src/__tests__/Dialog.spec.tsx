import { StrictMode, createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog, DialogBody, DialogHeader, type DialogProps } from '..';
import { pressEscape } from '../testUtils';

const html = document.documentElement;
/** jsdom reads transitions from inline styles; give the dialog one so closing is observable. */
const slow = { style: { transitionDuration: '0.3s' } };

function getDialog() {
  return document.querySelector('dialog')!;
}

function backdropClick(dialog: HTMLElement, mouseDownOn: Element = dialog) {
  fireEvent.mouseDown(mouseDownOn);
  fireEvent.click(dialog);
}

describe('Dialog', () => {
  afterEach(() => {
    vi.useRealTimers();
    html.className = '';
  });

  it('renders nothing while closed', () => {
    render(<Dialog>Yo!</Dialog>);
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('opens a modal <dialog class="dialog"> inline and locks page scroll', () => {
    const { container } = render(
      <Dialog isOpen labelledBy="title">
        Yo!
      </Dialog>,
    );
    const dialog = getDialog();
    expect(container).toContainElement(dialog);
    expect(dialog).toHaveClass('dialog');
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveAttribute('data-test-modal');
    expect(dialog).toHaveAttribute('aria-labelledby', 'title');
    expect(dialog).toHaveTextContent('Yo!');
    expect(html).toHaveClass('dialog-open');
  });

  it('forwards innerRef and ref to the <dialog>', () => {
    const innerRef = createRef<HTMLDialogElement>();
    const ref = createRef<HTMLDialogElement>();
    render(<Dialog isOpen innerRef={innerRef} ref={ref} />);
    expect(innerRef.current).toBe(getDialog());
    expect(ref.current).toBe(getDialog());
  });

  it('passes through attributes and classes', () => {
    render(<Dialog isOpen className="extra" data-foo="bar" />);
    expect(getDialog()).toHaveClass('dialog extra');
    expect(getDialog()).toHaveAttribute('data-foo', 'bar');
  });

  it.each<[Partial<DialogProps>, string]>([
    [{ size: 'sm' }, 'dialog-sm'],
    [{ size: 'xl' }, 'dialog-xl'],
    [{ fullscreen: true }, 'dialog-fullscreen'],
    [{ fullscreen: 'sm' }, 'sm-down:dialog-fullscreen'],
    [{ fullscreen: 'xxl' }, '2xl-down:dialog-fullscreen'],
    [{ scrollable: true }, 'dialog-scrollable'],
    [{ animation: 'slide-up' }, 'dialog-slide-up'],
    [{ animation: 'slide-down' }, 'dialog-slide-down'],
    [{ animation: false }, 'dialog-instant'],
  ])('%o renders .%s', (props, cls) => {
    render(<Dialog isOpen {...props} />);
    expect(getDialog()).toHaveClass(cls);
  });

  it('renders no animation class for the default fade', () => {
    render(<Dialog isOpen />);
    expect(getDialog().className).toBe('dialog');
  });

  it('calls onOpened after opening', () => {
    const onOpened = vi.fn();
    const { rerender } = render(<Dialog onOpened={onOpened} />);
    expect(onOpened).not.toHaveBeenCalled();
    rerender(<Dialog isOpen onOpened={onOpened} />);
    expect(onOpened).toHaveBeenCalledTimes(1);
  });

  it('renders .hiding and defers close() until the transition ends', () => {
    vi.useFakeTimers();
    const onClosed = vi.fn();
    const { rerender } = render(
      <Dialog isOpen onClosed={onClosed} {...slow} />,
    );
    rerender(<Dialog isOpen={false} onClosed={onClosed} {...slow} />);

    const dialog = getDialog();
    expect(dialog).toHaveClass('hiding');
    expect(dialog).toHaveAttribute('open');
    expect(onClosed).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(305));
    expect(dialog).not.toHaveAttribute('open');
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(html).not.toHaveClass('dialog-open');
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('closes right away with animation={false}', () => {
    const { rerender } = render(<Dialog isOpen animation={false} {...slow} />);
    const dialog = getDialog();
    rerender(<Dialog isOpen={false} animation={false} {...slow} />);
    expect(dialog).not.toHaveAttribute('open');
    expect(html).not.toHaveClass('dialog-open');
  });

  it('reopens when isOpen flips back while hiding', () => {
    vi.useFakeTimers();
    const onClosed = vi.fn();
    const { rerender } = render(
      <Dialog isOpen onClosed={onClosed} {...slow} />,
    );
    rerender(<Dialog isOpen={false} onClosed={onClosed} {...slow} />);
    rerender(<Dialog isOpen onClosed={onClosed} {...slow} />);
    act(() => vi.advanceTimersByTime(305));
    expect(getDialog()).toHaveAttribute('open');
    expect(getDialog()).not.toHaveClass('hiding');
    expect(onClosed).not.toHaveBeenCalled();
    expect(html).toHaveClass('dialog-open');
  });

  it('keeps the closed <dialog> mounted with unmountOnClose={false}', () => {
    const { rerender } = render(<Dialog unmountOnClose={false}>Yo!</Dialog>);
    expect(getDialog()).not.toHaveAttribute('open');
    rerender(
      <Dialog isOpen unmountOnClose={false}>
        Yo!
      </Dialog>,
    );
    expect(getDialog()).toHaveAttribute('open');
    rerender(<Dialog unmountOnClose={false}>Yo!</Dialog>);
    expect(getDialog()).not.toHaveAttribute('open');
    expect(getDialog()).toHaveTextContent('Yo!');
  });

  describe('Escape (cancel)', () => {
    it('prevents the native close and calls toggle', () => {
      const toggle = vi.fn();
      const onCancel = vi.fn();
      render(<Dialog isOpen toggle={toggle} onCancel={onCancel} />);
      pressEscape(getDialog());
      expect(toggle).toHaveBeenCalledTimes(1);
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(getDialog()).toHaveAttribute('open');
    });

    it('bounces with keyboard={false}', () => {
      vi.useFakeTimers();
      const toggle = vi.fn();
      render(<Dialog isOpen toggle={toggle} keyboard={false} {...slow} />);
      act(() => pressEscape(getDialog()));
      expect(toggle).not.toHaveBeenCalled();
      expect(getDialog()).toHaveAttribute('open');
      expect(getDialog()).toHaveClass('dialog-static');
      act(() => vi.advanceTimersByTime(305));
      expect(getDialog()).not.toHaveClass('dialog-static');
    });
  });

  describe('backdrop click', () => {
    it('calls toggle for a click on the <dialog> itself', () => {
      const toggle = vi.fn();
      render(
        <Dialog isOpen toggle={toggle}>
          <DialogBody>body</DialogBody>
        </Dialog>,
      );
      backdropClick(getDialog());
      expect(toggle).toHaveBeenCalledTimes(1);
    });

    it('ignores clicks inside the content', () => {
      const toggle = vi.fn();
      render(
        <Dialog isOpen toggle={toggle}>
          <DialogBody>body</DialogBody>
        </Dialog>,
      );
      const body = screen.getByText('body');
      fireEvent.mouseDown(body);
      fireEvent.click(body);
      expect(toggle).not.toHaveBeenCalled();
    });

    it('ignores a drag that started inside the content', () => {
      const toggle = vi.fn();
      render(
        <Dialog isOpen toggle={toggle}>
          <DialogBody>body</DialogBody>
        </Dialog>,
      );
      backdropClick(getDialog(), screen.getByText('body'));
      expect(toggle).not.toHaveBeenCalled();
    });

    it('bounces with backdrop="static"', () => {
      vi.useFakeTimers();
      const toggle = vi.fn();
      render(<Dialog isOpen toggle={toggle} backdrop="static" {...slow} />);
      act(() => backdropClick(getDialog()));
      expect(toggle).not.toHaveBeenCalled();
      expect(getDialog()).toHaveClass('dialog-static');
      act(() => vi.advanceTimersByTime(305));
      expect(getDialog()).not.toHaveClass('dialog-static');
    });

    it('does nothing with backdrop={false}', () => {
      const toggle = vi.fn();
      render(<Dialog isOpen toggle={toggle} backdrop={false} />);
      backdropClick(getDialog());
      expect(toggle).not.toHaveBeenCalled();
      expect(getDialog()).not.toHaveClass('dialog-static');
    });
  });

  it('calls toggle when the browser closes the dialog by itself', () => {
    const toggle = vi.fn();
    render(<Dialog isOpen toggle={toggle} />);
    act(() => getDialog().close());
    expect(toggle).toHaveBeenCalledTimes(1);
    expect(html).not.toHaveClass('dialog-open');
  });

  it('does not call toggle for its own close()', () => {
    const toggle = vi.fn();
    const { rerender } = render(
      <Dialog isOpen toggle={toggle} animation={false} />,
    );
    rerender(<Dialog isOpen={false} toggle={toggle} animation={false} />);
    expect(toggle).not.toHaveBeenCalled();
  });

  describe('modal={false}', () => {
    it('opens with show(), .dialog-nonmodal and no scroll lock', () => {
      render(<Dialog isOpen modal={false} />);
      expect(getDialog()).toHaveAttribute('open');
      expect(getDialog()).not.toHaveAttribute('data-test-modal');
      expect(getDialog()).toHaveClass('dialog-nonmodal');
      expect(html).not.toHaveClass('dialog-open');
    });

    it('handles Escape on keydown and ignores backdrop clicks', () => {
      const toggle = vi.fn();
      render(<Dialog isOpen modal={false} toggle={toggle} />);
      backdropClick(getDialog());
      expect(toggle).not.toHaveBeenCalled();
      fireEvent.keyDown(getDialog(), { key: 'Escape' });
      expect(toggle).toHaveBeenCalledTimes(1);
    });
  });

  it('keeps dialog-open on <html> until the last modal dialog closes', () => {
    const { rerender } = render(
      <>
        <Dialog isOpen animation={false} />
        <Dialog isOpen animation={false} />
      </>,
    );
    expect(html).toHaveClass('dialog-open');
    rerender(
      <>
        <Dialog isOpen animation={false} />
        <Dialog animation={false} />
      </>,
    );
    expect(html).toHaveClass('dialog-open');
    rerender(
      <>
        <Dialog animation={false} />
        <Dialog animation={false} />
      </>,
    );
    expect(html).not.toHaveClass('dialog-open');
  });

  it('maps dialog-open through cssModule', () => {
    render(<Dialog isOpen cssModule={{ 'dialog-open': 'x-open' }} />);
    expect(html).toHaveClass('x-open');
  });

  it('closes and unlocks when unmounted while open', () => {
    const { unmount } = render(<Dialog isOpen />);
    const dialog = getDialog();
    unmount();
    expect(dialog).not.toHaveAttribute('open');
    expect(html).not.toHaveClass('dialog-open');
  });

  it('survives StrictMode effect replays', () => {
    render(
      <StrictMode>
        <Dialog isOpen />
      </StrictMode>,
    );
    expect(getDialog()).toHaveAttribute('open');
    expect(html).toHaveClass('dialog-open');
  });

  describe('focus return', () => {
    function Example(props: Partial<DialogProps>) {
      const [open, setOpen] = useState(false);
      const toggle = () => setOpen(!open);
      return (
        <>
          <button type="button" onClick={toggle}>
            Open
          </button>
          <Dialog isOpen={open} toggle={toggle} animation={false} {...props}>
            <DialogHeader toggle={toggle}>Title</DialogHeader>
          </Dialog>
        </>
      );
    }

    it('focuses the opener after closing', async () => {
      render(<Example />);
      await userEvent.click(screen.getByText('Open'));
      screen.getByRole('button', { name: 'Close' }).focus();
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.getByText('Open')).toHaveFocus();
    });

    it('leaves focus alone with returnFocusAfterClose={false}', async () => {
      render(<Example returnFocusAfterClose={false} />);
      await userEvent.click(screen.getByText('Open'));
      const close = screen.getByRole('button', { name: 'Close' });
      close.focus();
      await userEvent.click(close);
      expect(screen.getByText('Open')).not.toHaveFocus();
    });
  });

  it('portals into an opt-in container', () => {
    const target = document.createElement('div');
    target.id = 'dialog-target';
    document.body.appendChild(target);
    const { container } = render(
      <Dialog isOpen container="#dialog-target">
        Yo!
      </Dialog>,
    );
    expect(container).toBeEmptyDOMElement();
    expect(target).toContainElement(getDialog());
    target.remove();
  });
});

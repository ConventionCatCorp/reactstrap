import { createRef, type CSSProperties } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Drawer, DrawerBody, DrawerHeader, Navbar, type DrawerProps } from '..';
import { pressEscape } from '../testUtils';

const html = document.documentElement;
const slow = { transitionDuration: '0.3s' };

function getDrawer() {
  return document.querySelector('dialog')!;
}

/** Touch swipe by `dx`/`dy` starting on `el`. */
function swipe(el: Element, dx: number, dy = 0, pointerType = 'touch') {
  const init = { pointerId: 1, pointerType, clientX: 100, clientY: 100 };
  fireEvent.pointerDown(el, init);
  fireEvent.pointerUp(el, {
    ...init,
    clientX: 100 + dx,
    clientY: 100 + dy,
  });
}

/** Bootstrap's CSS sets this on a responsive drawer from its breakpoint up. */
const inlineStyle = { '--bs-drawer-inline': '1' } as CSSProperties;

function backdropClick(el: HTMLElement) {
  fireEvent.mouseDown(el);
  fireEvent.click(el, { detail: 1 });
}

describe('Drawer', () => {
  afterEach(() => {
    vi.useRealTimers();
    html.className = '';
  });

  it('renders nothing while closed', () => {
    render(<Drawer>Yo!</Drawer>);
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('opens a modal <dialog class="drawer drawer-start"> and locks page scroll', () => {
    const { container } = render(
      <Drawer isOpen labelledBy="title">
        Yo!
      </Drawer>,
    );
    const drawer = getDrawer();
    expect(container).toContainElement(drawer);
    expect(drawer.className).toBe('drawer drawer-start');
    expect(drawer).toHaveAttribute('open');
    expect(drawer).toHaveAttribute('data-test-modal');
    expect(drawer).toHaveAttribute('aria-labelledby', 'title');
    expect(html).toHaveClass('dialog-open');
  });

  it('forwards innerRef and ref to the <dialog>', () => {
    const innerRef = createRef<HTMLDialogElement>();
    const ref = createRef<HTMLDialogElement>();
    render(<Drawer isOpen innerRef={innerRef} ref={ref} />);
    expect(innerRef.current).toBe(getDrawer());
    expect(ref.current).toBe(getDrawer());
  });

  it.each<[Partial<DrawerProps>, string]>([
    [{ direction: 'end' }, 'drawer drawer-end'],
    [{ direction: 'top' }, 'drawer drawer-top'],
    [{ direction: 'bottom' }, 'drawer drawer-bottom'],
    [{ direction: 'fullscreen' }, 'drawer drawer-fullscreen'],
    [{ responsive: 'md' }, 'md:drawer drawer-start'],
    [{ responsive: 'xxl' }, '2xl:drawer drawer-start'],
    [{ sheet: true }, 'drawer drawer-start drawer-sheet'],
    [{ translucent: true }, 'drawer drawer-start drawer-translucent'],
    [{ animation: false }, 'drawer drawer-start drawer-instant'],
    [{ backdrop: false }, 'drawer drawer-start dialog-no-backdrop'],
    [{ backdrop: false, scrollable: true }, 'drawer drawer-start'],
  ])('%o renders "%s"', (props, classes) => {
    render(<Drawer isOpen {...props} />);
    expect(getDrawer().className).toBe(classes);
  });

  it('renders .hiding and keeps [open] until the transition ends, so the backdrop fades out', () => {
    vi.useFakeTimers();
    const onClosed = vi.fn();
    const { rerender } = render(
      <Drawer isOpen onClosed={onClosed} style={slow} />,
    );
    const drawer = getDrawer();
    rerender(<Drawer isOpen={false} onClosed={onClosed} style={slow} />);
    expect(drawer).toHaveClass('hiding');
    expect(drawer).toHaveAttribute('open');
    expect(html).toHaveClass('dialog-open');
    expect(onClosed).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(305));
    expect(drawer).not.toHaveAttribute('open');
    expect(html).not.toHaveClass('dialog-open');
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('closes right away with animation={false}', () => {
    const { rerender } = render(
      <Drawer isOpen animation={false} style={slow} />,
    );
    const drawer = getDrawer();
    rerender(<Drawer isOpen={false} animation={false} style={slow} />);
    expect(drawer).not.toHaveAttribute('open');
    expect(html).not.toHaveClass('dialog-open');
  });

  it.each<[Partial<DrawerProps>, string]>([
    [{}, 'closerequest'],
    [{ keyboard: false }, 'none'],
    [{ scrollable: true, backdrop: false }, 'none'],
  ])('%o renders closedby="%s"', (props, closedby) => {
    render(<Drawer isOpen {...props} />);
    expect(getDrawer()).toHaveAttribute('closedby', closedby);
  });

  it('calls onOpened after opening', () => {
    const onOpened = vi.fn();
    render(<Drawer isOpen onOpened={onOpened} />);
    expect(onOpened).toHaveBeenCalledTimes(1);
  });

  it('calls toggle on Escape, bounces with keyboard={false}', () => {
    vi.useFakeTimers();
    const toggle = vi.fn();
    const { rerender } = render(<Drawer isOpen toggle={toggle} style={slow} />);
    pressEscape(getDrawer());
    expect(toggle).toHaveBeenCalledTimes(1);

    rerender(<Drawer isOpen toggle={toggle} keyboard={false} style={slow} />);
    act(() => pressEscape(getDrawer()));
    expect(toggle).toHaveBeenCalledTimes(1);
    expect(getDrawer()).toHaveClass('drawer-static');
    expect(getDrawer()).toHaveAttribute('open');
    act(() => vi.advanceTimersByTime(305));
    expect(getDrawer()).not.toHaveClass('drawer-static');
  });

  it('handles backdrop clicks: toggle, static bounce', () => {
    const toggle = vi.fn();
    const { rerender } = render(
      <Drawer isOpen toggle={toggle}>
        <DrawerBody>body</DrawerBody>
      </Drawer>,
    );
    backdropClick(document.querySelector('.drawer-body')!);
    expect(toggle).not.toHaveBeenCalled();
    backdropClick(getDrawer());
    expect(toggle).toHaveBeenCalledTimes(1);

    rerender(<Drawer isOpen toggle={toggle} backdrop="static" />);
    backdropClick(getDrawer());
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('opens non-modally with scrollable and no backdrop', () => {
    render(<Drawer isOpen scrollable backdrop={false} />);
    expect(getDrawer()).toHaveAttribute('open');
    expect(getDrawer()).not.toHaveAttribute('data-test-modal');
    expect(html).not.toHaveClass('dialog-open');
  });

  it('stays modal but does not lock scroll with scrollable and a backdrop', () => {
    render(<Drawer isOpen scrollable />);
    expect(getDrawer()).toHaveAttribute('data-test-modal');
    expect(html).not.toHaveClass('dialog-open');
  });

  it('calls toggle when the browser closes it', () => {
    const toggle = vi.fn();
    render(<Drawer isOpen toggle={toggle} />);
    act(() => getDrawer().close());
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('closes when it stops being position: fixed on window resize', () => {
    vi.useFakeTimers();
    const toggle = vi.fn();
    render(<Drawer isOpen toggle={toggle} style={{ position: 'fixed' }} />);
    act(() => {
      window.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(20);
    });
    expect(toggle).not.toHaveBeenCalled();

    getDrawer().style.position = 'static';
    act(() => {
      window.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(20);
    });
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  describe('swipe to dismiss', () => {
    it.each<[DrawerProps['direction'], number, number]>([
      ['start', -50, 0],
      ['end', 50, 0],
      ['top', 0, -50],
      ['bottom', 0, 50],
      ['fullscreen', 0, 50],
    ])('%s: swipe (%d, %d) calls toggle', (direction, dx, dy) => {
      const toggle = vi.fn();
      render(<Drawer isOpen direction={direction} toggle={toggle} />);
      swipe(getDrawer(), -dx, -dy);
      expect(toggle).not.toHaveBeenCalled();
      swipe(getDrawer(), dx, dy);
      expect(toggle).toHaveBeenCalledTimes(1);
    });

    it('mirrors start and end in RTL', () => {
      const toggle = vi.fn();
      render(
        <div dir="rtl">
          <Drawer isOpen toggle={toggle} />
        </div>,
      );
      swipe(getDrawer(), -50);
      expect(toggle).not.toHaveBeenCalled();
      swipe(getDrawer(), 50);
      expect(toggle).toHaveBeenCalledTimes(1);
    });

    it('ignores short swipes, the cross axis, mouse and cancelled pointers', () => {
      const toggle = vi.fn();
      render(<Drawer isOpen toggle={toggle} />);
      swipe(getDrawer(), -30);
      swipe(getDrawer(), -50, 80);
      swipe(getDrawer(), -50, 0, 'mouse');
      fireEvent.pointerDown(getDrawer(), {
        pointerId: 1,
        pointerType: 'touch',
        clientX: 100,
      });
      fireEvent.pointerCancel(getDrawer(), { pointerId: 1 });
      fireEvent.pointerUp(getDrawer(), {
        pointerId: 1,
        pointerType: 'touch',
        clientX: 0,
      });
      expect(toggle).not.toHaveBeenCalled();
    });

    it('only swipes from the header when there is one', () => {
      const toggle = vi.fn();
      const onPointerDown = vi.fn();
      render(
        <Drawer isOpen toggle={toggle} onPointerDown={onPointerDown}>
          <DrawerHeader>Title</DrawerHeader>
          <DrawerBody>body</DrawerBody>
        </Drawer>,
      );
      swipe(screen.getByText('body'), -50);
      expect(toggle).not.toHaveBeenCalled();
      swipe(screen.getByText('Title'), -50);
      expect(toggle).toHaveBeenCalledTimes(1);
      expect(onPointerDown).toHaveBeenCalledTimes(2);
    });

    it('does nothing while closing', () => {
      const toggle = vi.fn();
      const { rerender } = render(
        <Drawer isOpen toggle={toggle} style={slow} />,
      );
      rerender(<Drawer isOpen={false} toggle={toggle} style={slow} />);
      swipe(getDrawer(), -50);
      expect(toggle).not.toHaveBeenCalled();
    });
  });

  describe('responsive drawer shown inline', () => {
    it('drops the dialog semantics while closed, re-checked on resize', () => {
      vi.useFakeTimers();
      render(
        <Drawer
          responsive="md"
          unmountOnClose={false}
          labelledBy="title"
          aria-describedby="desc"
          style={inlineStyle}
        />,
      );
      const drawer = getDrawer();
      expect(drawer).toHaveAttribute('role', 'presentation');
      expect(drawer).not.toHaveAttribute('aria-labelledby');
      expect(drawer).not.toHaveAttribute('aria-describedby');

      // Viewport shrinks below the breakpoint.
      drawer.style.removeProperty('--bs-drawer-inline');
      act(() => {
        window.dispatchEvent(new Event('resize'));
        vi.advanceTimersByTime(20);
      });
      expect(drawer).not.toHaveAttribute('role');
      expect(drawer).toHaveAttribute('aria-labelledby', 'title');
      expect(drawer).toHaveAttribute('aria-describedby', 'desc');
    });

    it('keeps the dialog semantics below the breakpoint', () => {
      render(
        <Drawer responsive="md" unmountOnClose={false} labelledBy="title" />,
      );
      expect(getDrawer()).not.toHaveAttribute('role');
      expect(getDrawer()).toHaveAttribute('aria-labelledby', 'title');
    });

    it('asks to close when opened while inline', () => {
      const toggle = vi.fn();
      render(
        <Drawer
          isOpen
          responsive="md"
          toggle={toggle}
          style={{ ...inlineStyle, position: 'fixed' }}
        />,
      );
      expect(toggle).toHaveBeenCalledTimes(1);
    });
  });

  it('closes and unlocks when unmounted while open', () => {
    const { unmount } = render(<Drawer isOpen />);
    const drawer = getDrawer();
    unmount();
    expect(drawer).not.toHaveAttribute('open');
    expect(html).not.toHaveClass('dialog-open');
  });

  it('portals into an opt-in container', () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const { container } = render(<Drawer isOpen container={target} />);
    expect(container).toBeEmptyDOMElement();
    expect(target).toContainElement(getDrawer());
    target.remove();
  });

  describe('inside a Navbar', () => {
    it('stays mounted while closed so an expanded navbar can show it', () => {
      render(
        <Navbar expand="md">
          <Drawer direction="end">
            <DrawerBody>links</DrawerBody>
          </Drawer>
        </Navbar>,
      );
      const drawer = getDrawer();
      expect(drawer).toHaveClass('drawer drawer-end');
      expect(drawer).not.toHaveAttribute('open');
      expect(drawer).toHaveTextContent('links');
    });

    it('still honours an explicit unmountOnClose', () => {
      render(
        <Navbar>
          <Drawer unmountOnClose />
        </Navbar>,
      );
      expect(document.querySelector('dialog')).toBeNull();
    });

    it('closes when the navbar resizes and the drawer is no longer fixed', () => {
      vi.useFakeTimers();
      let notify = () => {};
      const observe = vi.fn();
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(cb: () => void) {
            notify = cb;
          }
          observe = observe;
          unobserve() {}
          disconnect() {}
        },
      );
      const toggle = vi.fn();
      render(
        <Navbar expand="md" data-testid="nav">
          <Drawer isOpen toggle={toggle} style={{ position: 'fixed' }} />
        </Navbar>,
      );
      expect(observe).toHaveBeenCalledWith(document.querySelector('.navbar'));

      getDrawer().style.position = 'static';
      act(() => {
        notify();
        vi.advanceTimersByTime(20);
      });
      expect(toggle).toHaveBeenCalledTimes(1);
      vi.unstubAllGlobals();
    });
  });
});

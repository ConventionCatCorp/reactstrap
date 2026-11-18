import { act, fireEvent, render, screen } from '@testing-library/react';
import { UncontrolledCarousel } from '..';

// jsdom lacks IntersectionObserver and Element#scrollTo; stub them for these specs.
let ioCallback:
  ((entries: Partial<IntersectionObserverEntry>[]) => void) | null;
const observed: Element[] = [];
class MockIntersectionObserver {
  constructor(cb: typeof ioCallback) {
    ioCallback = cb;
  }
  observe(el: Element) {
    observed.push(el);
  }
  unobserve() {}
  disconnect() {
    observed.length = 0;
  }
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  Element.prototype.scrollTo = vi.fn() as unknown as Element['scrollTo'];
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete (Element.prototype as Partial<Element>).scrollTo;
});

const items = [
  { src: 'a.png', altText: 'a', caption: 'First', key: '1' },
  { src: 'b.png', altText: 'b', key: '2' },
  { src: 'c.png', altText: 'c', key: '3' },
];

const activeAlt = () =>
  document.querySelector('.carousel-item.active img')!.getAttribute('alt');

describe('UncontrolledCarousel', () => {
  it('renders slides, indicators and controls', () => {
    render(<UncontrolledCarousel items={items} />);
    expect(document.querySelectorAll('.carousel-item')).toHaveLength(3);
    expect(activeAlt()).toBe('a');
    expect(screen.getByRole('img', { name: 'b' })).toHaveAttribute(
      'src',
      'b.png',
    );
    expect(screen.getByRole('button', { name: 'First' })).toHaveClass('active');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    expect(document.querySelector('.carousel-control-play-pause')).toBeNull();
    expect(document.querySelector('.carousel-caption')).toBeNull();
  });

  it('hides indicators and controls on request', () => {
    render(
      <UncontrolledCarousel
        items={items}
        indicators={false}
        controls={false}
      />,
    );
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('navigates with the controls and indicators, wrapping at the ends', () => {
    render(<UncontrolledCarousel items={items} />);
    const next = screen.getByRole('button', { name: 'Next' });
    const prev = screen.getByRole('button', { name: 'Previous' });

    fireEvent.click(prev);
    expect(activeAlt()).toBe('c');
    fireEvent.click(next);
    expect(activeAlt()).toBe('a');
    fireEvent.click(next);
    expect(activeAlt()).toBe('b');
    fireEvent.click(screen.getByRole('button', { name: 'Slide 3' }));
    expect(activeAlt()).toBe('c');
  });

  it('stops at the ends with ends="stop"', () => {
    render(<UncontrolledCarousel items={items} ends="stop" />);
    const next = screen.getByRole('button', { name: 'Next' });
    const prev = screen.getByRole('button', { name: 'Previous' });

    expect(prev).toBeDisabled();
    fireEvent.keyDown(document.querySelector('.carousel')!, {
      key: 'ArrowLeft',
    });
    expect(activeAlt()).toBe('a');

    fireEvent.click(next);
    fireEvent.click(next);
    expect(activeAlt()).toBe('c');
    expect(next).toBeDisabled();
    fireEvent.keyDown(document.querySelector('.carousel')!, {
      key: 'ArrowRight',
    });
    expect(activeAlt()).toBe('c');
  });

  it('starts on defaultActiveIndex', () => {
    render(<UncontrolledCarousel items={items} defaultActiveIndex={1} />);
    expect(activeAlt()).toBe('b');
  });

  it('follows user scrolls', () => {
    const onSlide = vi.fn();
    render(<UncontrolledCarousel items={items} onSlide={onSlide} />);
    act(() =>
      ioCallback!(
        observed.map((target, i) => ({
          target,
          isIntersecting: i === 2,
          intersectionRatio: i === 2 ? 1 : 0,
        })),
      ),
    );
    expect(onSlide).toHaveBeenCalledWith(2);
    expect(activeAlt()).toBe('c');
  });

  it('autoplays with a play/pause button', () => {
    vi.useFakeTimers();
    render(<UncontrolledCarousel items={items} autoplay interval={1000} />);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(activeAlt()).toBe('b');
    vi.useRealTimers();
  });

  it('lays the controls over the slides with `overlay`', () => {
    render(<UncontrolledCarousel items={items} overlay />);
    const controls = document.querySelector(
      '.carousel-overlay .carousel-overlay-controls',
    )!;
    expect(controls.querySelector('.carousel-indicators')).toBeInTheDocument();
    expect(controls.querySelectorAll('[data-bs-slide]')).toHaveLength(2);
  });

  it('uses custom handlers', () => {
    const next = vi.fn();
    const previous = vi.fn();
    const goToIndex = vi.fn();
    render(
      <UncontrolledCarousel
        items={items}
        next={next}
        previous={previous}
        goToIndex={goToIndex}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    fireEvent.click(screen.getByRole('button', { name: 'Slide 2' }));
    expect(next).toHaveBeenCalled();
    expect(previous).toHaveBeenCalled();
    expect(goToIndex).toHaveBeenCalledWith(1);
    expect(activeAlt()).toBe('a');
  });
});

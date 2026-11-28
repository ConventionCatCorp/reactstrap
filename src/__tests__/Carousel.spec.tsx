import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  Carousel,
  CarouselControl,
  CarouselIndicators,
  CarouselItem,
  CarouselPlayPause,
  type CarouselProps,
} from '..';

// jsdom has neither IntersectionObserver nor Element#scrollTo: stub both for these specs.
type IOCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;
class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  targets: Element[] = [];
  disconnected = false;
  constructor(
    public callback: IOCallback,
    public options: IntersectionObserverInit,
  ) {
    MockIntersectionObserver.instances.push(this);
  }
  observe(el: Element) {
    this.targets.push(el);
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true;
  }
  /** Report `ratios[i]` for the i-th observed slide. */
  report(ratios: number[]) {
    act(() =>
      this.callback(
        ratios.map((ratio, i) => ({
          target: this.targets[i],
          isIntersecting: ratio > 0,
          intersectionRatio: ratio,
        })),
      ),
    );
  }
}
const lastObserver = () => MockIntersectionObserver.instances.at(-1)!;

const scrollTo = vi.fn();

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  Element.prototype.scrollTo = scrollTo as unknown as Element['scrollTo'];
  // Slides are laid out 100px apart from the viewport's left edge.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const index = this.classList.contains('carousel-item')
        ? Array.from(this.parentElement!.children).indexOf(this)
        : 0;
      return DOMRect.fromRect({ x: index * 100, y: 0, width: 100, height: 50 });
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  scrollTo.mockReset();
  delete (Element.prototype as Partial<Element>).scrollTo;
});

const slides = [0, 1, 2].map((i) => (
  <CarouselItem key={i} data-testid={`item-${i}`}>
    Slide {i}
  </CarouselItem>
));

function renderCarousel(props: Partial<CarouselProps> = {}) {
  const next = vi.fn();
  const previous = vi.fn();
  const utils = render(
    <Carousel data-testid="carousel" next={next} previous={previous} {...props}>
      {props.children ?? slides}
    </Carousel>,
  );
  return { ...utils, next, previous, carousel: screen.getByTestId('carousel') };
}

describe('Carousel', () => {
  describe('markup', () => {
    it('renders the slides inside .carousel-inner', () => {
      const { carousel } = renderCarousel({ activeIndex: 1 });
      expect(carousel).toHaveClass('carousel', { exact: true });
      const inner = carousel.querySelector(':scope > .carousel-inner')!;
      expect(inner.children).toHaveLength(3);
      expect(screen.getByTestId('item-0')).toHaveClass('carousel-item', {
        exact: true,
      });
      expect(screen.getByTestId('item-1')).toHaveClass('carousel-item active');
      expect(inner).toHaveAttribute('tabindex', '0');
    });

    it('renders the layout modifiers', () => {
      const { carousel } = renderCarousel({
        overlay: true,
        center: true,
        auto: true,
        itemsPerView: 3,
        className: 'custom',
      });
      expect(carousel).toHaveClass(
        'custom carousel carousel-overlay carousel-center carousel-auto',
        { exact: true },
      );
      expect(carousel.style.getPropertyValue('--bs-carousel-items')).toBe('3');
    });

    it('renders other children in source order around the slides', () => {
      const { carousel } = renderCarousel({
        children: [
          <h5 key="title">Title</h5>,
          ...slides,
          <p key="after">After</p>,
        ],
      });
      expect(
        Array.from(carousel.children, (el) => el.tagName.toLowerCase()),
      ).toEqual(['h5', 'div', 'p']);
      expect(carousel.children[1]).toHaveClass('carousel-inner');
    });

    it('wraps the controls in .carousel-overlay-controls with `overlay`', () => {
      const { carousel } = renderCarousel({
        overlay: true,
        children: [<span key="a">A</span>, ...slides, <span key="b">B</span>],
      });
      expect(carousel.children).toHaveLength(2);
      expect(carousel.children[0]).toHaveClass('carousel-inner');
      expect(carousel.children[1]).toHaveClass('carousel-overlay-controls');
      expect(carousel.children[1]).toHaveTextContent('AB');
    });
  });

  describe('scrolling', () => {
    it('jumps to the initial slide on mount', () => {
      renderCarousel({ activeIndex: 2 });
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
        left: 200,
        behavior: 'instant',
      });
    });

    it('does not scroll when already at the active slide', () => {
      renderCarousel();
      expect(scrollTo).not.toHaveBeenCalled();
    });

    it('smooth-scrolls to the new active slide', () => {
      const { rerender, next, previous } = renderCarousel();
      rerender(
        <Carousel activeIndex={1} next={next} previous={previous}>
          {slides}
        </Carousel>,
      );
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
        left: 100,
        behavior: 'smooth',
      });
      expect(screen.getByTestId('item-1')).toHaveClass('active');
    });

    it('scrolls instantly under prefers-reduced-motion', () => {
      window.matchMedia = vi.fn(() => ({ matches: true })) as any;
      const { rerender, next, previous } = renderCarousel();
      rerender(
        <Carousel activeIndex={1} next={next} previous={previous}>
          {slides}
        </Carousel>,
      );
      expect(scrollTo).toHaveBeenCalledWith({ left: 100, behavior: 'instant' });
      delete (window as Partial<Window>).matchMedia;
    });

    it('reports user scrolls through onSlide', () => {
      const onSlide = vi.fn();
      renderCarousel({ onSlide });
      const io = lastObserver();
      expect(io.options.root).toHaveClass('carousel-inner');
      expect(io.targets).toHaveLength(3);

      io.report([0.2, 1, 0]);
      expect(onSlide).toHaveBeenCalledExactlyOnceWith(1);
      // Still mostly between slides: no change.
      io.report([0.5, 0.5, 0]);
      expect(onSlide).toHaveBeenCalledTimes(1);
    });

    it('ignores intersection changes during a programmatic scroll', () => {
      vi.useFakeTimers();
      const onSlide = vi.fn();
      const { rerender, next, previous } = renderCarousel({ onSlide });
      rerender(
        <Carousel
          activeIndex={2}
          next={next}
          previous={previous}
          onSlide={onSlide}
        >
          {slides}
        </Carousel>,
      );
      lastObserver().report([0, 1, 0]);
      expect(onSlide).not.toHaveBeenCalled();

      act(() => vi.advanceTimersByTime(1000));
      lastObserver().report([1, 0, 0]);
      expect(onSlide).toHaveBeenCalledWith(0);
      vi.useRealTimers();
    });

    it('neither scrolls nor observes in fade mode', () => {
      const { carousel, rerender, next, previous } = renderCarousel({
        fade: true,
      });
      rerender(
        <Carousel fade activeIndex={1} next={next} previous={previous}>
          {slides}
        </Carousel>,
      );
      expect(carousel).toHaveClass('carousel-fade');
      expect(scrollTo).not.toHaveBeenCalled();
      expect(MockIntersectionObserver.instances).toHaveLength(0);
      expect(screen.getByTestId('item-1')).toHaveClass('active');
    });

    it('copes without IntersectionObserver and scrollTo', () => {
      vi.stubGlobal('IntersectionObserver', undefined);
      delete (Element.prototype as Partial<Element>).scrollTo;
      const { rerender, next, previous } = renderCarousel();
      rerender(
        <Carousel activeIndex={2} next={next} previous={previous}>
          {slides}
        </Carousel>,
      );
      expect(screen.getByTestId('item-2')).toHaveClass('active');
    });
  });

  describe('keyboard', () => {
    it('calls previous/next on ArrowLeft/ArrowRight', () => {
      const { carousel, next, previous } = renderCarousel();
      fireEvent.keyDown(carousel, { key: 'ArrowRight' });
      expect(next).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(carousel, { key: 'ArrowLeft' });
      expect(previous).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(carousel, { key: 'ArrowUp' });
      expect(next).toHaveBeenCalledTimes(1);
    });

    it('swaps the arrows in RTL', () => {
      const { carousel, next, previous } = renderCarousel({
        style: { direction: 'rtl' },
      });
      fireEvent.keyDown(carousel, { key: 'ArrowLeft' });
      expect(next).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(carousel, { key: 'ArrowRight' });
      expect(previous).toHaveBeenCalledTimes(1);
    });

    it('listens on the carousel, not the document', () => {
      const { next } = renderCarousel();
      fireEvent.keyDown(document.body, { key: 'ArrowRight' });
      expect(next).not.toHaveBeenCalled();
    });

    it('ignores keys typed into inputs', () => {
      const { next } = renderCarousel({
        children: [...slides, <input key="i" data-testid="input" />],
      });
      fireEvent.keyDown(screen.getByTestId('input'), { key: 'ArrowRight' });
      expect(next).not.toHaveBeenCalled();
    });

    it('does nothing with keyboard={false}', () => {
      const { carousel, next } = renderCarousel({ keyboard: false });
      fireEvent.keyDown(carousel, { key: 'ArrowRight' });
      expect(next).not.toHaveBeenCalled();
      expect(carousel.querySelector('.carousel-inner')).not.toHaveAttribute(
        'tabindex',
      );
    });
  });

  describe('autoplay', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('does not cycle by default', () => {
      const { carousel, next } = renderCarousel();
      act(() => vi.advanceTimersByTime(10000));
      expect(next).not.toHaveBeenCalled();
      expect(carousel).not.toHaveClass('carousel-playing');
    });

    it('calls next every interval', () => {
      function Controlled() {
        const [index, setIndex] = useState(0);
        return (
          <Carousel
            data-testid="carousel"
            autoplay
            interval={1000}
            activeIndex={index}
            next={() => setIndex((i) => (i + 1) % 3)}
            previous={() => {}}
          >
            {slides}
          </Carousel>
        );
      }
      render(<Controlled />);
      const carousel = screen.getByTestId('carousel');
      expect(carousel).toHaveClass('carousel-playing');
      expect(carousel.style.getPropertyValue('--bs-carousel-interval')).toBe(
        '1000ms',
      );

      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByTestId('item-1')).toHaveClass('active');
      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByTestId('item-2')).toHaveClass('active');
    });

    it('accepts a string interval and defaults to 5000ms', () => {
      const { next, rerender, previous } = renderCarousel({ autoplay: true });
      act(() => vi.advanceTimersByTime(4999));
      expect(next).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(next).toHaveBeenCalledTimes(1);

      rerender(
        <Carousel autoplay interval="200" next={next} previous={previous}>
          {slides}
        </Carousel>,
      );
      act(() => vi.advanceTimersByTime(200));
      expect(next).toHaveBeenCalledTimes(2);
    });

    it('does not cycle with interval={false}', () => {
      const { next, carousel } = renderCarousel({
        autoplay: true,
        interval: false,
      });
      act(() => vi.advanceTimersByTime(10000));
      expect(next).not.toHaveBeenCalled();
      expect(carousel).not.toHaveClass('carousel-playing');
    });

    it('pauses while hovered', () => {
      const mouseEnter = vi.fn();
      const { carousel, next } = renderCarousel({
        autoplay: true,
        interval: 1000,
        mouseEnter,
      });
      fireEvent.mouseEnter(carousel);
      expect(mouseEnter).toHaveBeenCalled();
      expect(carousel).not.toHaveClass('carousel-playing');
      act(() => vi.advanceTimersByTime(2000));
      expect(next).not.toHaveBeenCalled();

      fireEvent.mouseLeave(carousel);
      act(() => vi.advanceTimersByTime(1000));
      expect(next).toHaveBeenCalledTimes(1);
    });

    it('keeps cycling on hover with pause={false}', () => {
      const { carousel, next } = renderCarousel({
        autoplay: true,
        interval: 1000,
        pause: false,
      });
      fireEvent.mouseEnter(carousel);
      act(() => vi.advanceTimersByTime(1000));
      expect(next).toHaveBeenCalledTimes(1);
    });

    it.each([
      [
        'a control click',
        () => fireEvent.click(screen.getByRole('button', { name: 'Next' })),
      ],
      [
        'an indicator click',
        () => fireEvent.click(screen.getByRole('button', { name: 'Slide 2' })),
      ],
      [
        'a key press',
        () =>
          fireEvent.keyDown(screen.getByTestId('carousel'), {
            key: 'ArrowLeft',
          }),
      ],
      [
        'a pointer on the track',
        () =>
          fireEvent.pointerDown(
            screen.getByTestId('carousel').querySelector('.carousel-inner')!,
          ),
      ],
    ])('stops for good after %s', (_name, interact) => {
      const next = vi.fn();
      render(
        <Carousel
          data-testid="carousel"
          autoplay
          interval={1000}
          next={next}
          previous={() => {}}
        >
          {slides}
          <CarouselIndicators items={[{}, {}, {}]} onClickHandler={() => {}} />
          <CarouselControl
            direction="next"
            directionText="Next"
            onClickHandler={() => {}}
          />
        </Carousel>,
      );
      interact();
      const callsAfterInteraction = next.mock.calls.length;
      act(() => vi.advanceTimersByTime(5000));
      expect(next).toHaveBeenCalledTimes(callsAfterInteraction);
      expect(screen.getByTestId('carousel')).not.toHaveClass(
        'carousel-playing',
      );
    });

    it('stops when the user scrolls to another slide', () => {
      const { carousel } = renderCarousel({ autoplay: true });
      lastObserver().report([0, 1, 0]);
      expect(carousel).not.toHaveClass('carousel-playing');
    });

    it('is toggled by CarouselPlayPause', () => {
      const { carousel, next } = renderCarousel({
        autoplay: true,
        interval: 1000,
        children: [...slides, <CarouselPlayPause key="pp" />],
      });
      const button = screen.getByRole('button', { name: 'Pause' });
      expect(button).not.toHaveClass('paused');

      fireEvent.click(button);
      expect(button).toHaveClass('paused');
      expect(button).toHaveAccessibleName('Play');
      expect(carousel).not.toHaveClass('carousel-playing');
      act(() => vi.advanceTimersByTime(2000));
      expect(next).not.toHaveBeenCalled();

      fireEvent.click(button);
      expect(button).toHaveAccessibleName('Pause');
      act(() => vi.advanceTimersByTime(1000));
      expect(next).toHaveBeenCalledTimes(1);
    });
  });
});

describe('CarouselItem', () => {
  it('renders div.carousel-item', () => {
    render(<CarouselItem data-testid="item">Hi</CarouselItem>);
    expect(screen.getByTestId('item').tagName).toBe('DIV');
    expect(screen.getByTestId('item')).toHaveClass('carousel-item', {
      exact: true,
    });
  });

  it('renders custom tag, classes and active', () => {
    render(
      <CarouselItem tag="li" className="custom" active data-testid="item" />,
    );
    const item = screen.getByTestId('item');
    expect(item.tagName).toBe('LI');
    expect(item).toHaveClass('custom carousel-item active', { exact: true });
  });
});

describe('CarouselControl', () => {
  it('renders an icon button', () => {
    const onClickHandler = vi.fn();
    render(
      <CarouselControl
        direction="prev"
        directionText="Previous"
        onClickHandler={onClickHandler}
      />,
    );
    const button = screen.getByRole('button', { name: 'Previous' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-bs-slide', 'prev');
    expect(button).toHaveClass('btn-icon btn-sm', { exact: true });
    expect(button.querySelector('.carousel-icon-prev')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(button.querySelector('.visually-hidden')).toHaveTextContent(
      'Previous',
    );

    fireEvent.click(button);
    expect(onClickHandler).toHaveBeenCalledTimes(1);
  });

  it('falls back to the direction as text', () => {
    render(<CarouselControl direction="next" onClickHandler={() => {}} />);
    expect(screen.getByRole('button', { name: 'next' })).toBeInTheDocument();
  });

  it('moves focus to the opposite control when disabled while focused', () => {
    function Example({ atEnd }: { atEnd: boolean }) {
      return (
        <Carousel next={() => {}} previous={() => {}}>
          {slides}
          <CarouselControl direction="prev" onClickHandler={() => {}} />
          <CarouselControl
            direction="next"
            onClickHandler={() => {}}
            disabled={atEnd}
          />
        </Carousel>
      );
    }
    const { rerender } = render(<Example atEnd={false} />);
    act(() => screen.getByRole('button', { name: 'next' }).focus());
    rerender(<Example atEnd />);
    expect(screen.getByRole('button', { name: 'prev' })).toHaveFocus();
  });

  it('falls back to the viewport, else drops focus', () => {
    function Example({
      atEnd,
      keyboard,
    }: {
      atEnd: boolean;
      keyboard: boolean;
    }) {
      return (
        <Carousel next={() => {}} previous={() => {}} keyboard={keyboard}>
          {slides}
          <CarouselControl
            direction="next"
            onClickHandler={() => {}}
            disabled={atEnd}
          />
        </Carousel>
      );
    }
    const { rerender, container } = render(<Example atEnd={false} keyboard />);
    const button = screen.getByRole('button', { name: 'next' });
    act(() => button.focus());
    rerender(<Example atEnd keyboard />);
    expect(container.querySelector('.carousel-inner')).toHaveFocus();

    rerender(<Example atEnd={false} keyboard={false} />);
    act(() => button.focus());
    rerender(<Example atEnd keyboard={false} />);
    expect(button).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });

  it('forwards its ref', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(
      <CarouselControl direction="next" onClickHandler={() => {}} ref={ref} />,
    );
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('renders size, variant and color', () => {
    render(
      <CarouselControl
        direction="next"
        onClickHandler={() => {}}
        size={null}
        variant="subtle"
        color="secondary"
        disabled
      />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('btn-icon btn-subtle theme-secondary', {
      exact: true,
    });
    expect(button).toBeDisabled();
  });
});

describe('CarouselIndicators', () => {
  const items = [{ caption: 'First' }, { key: 'b' }, { key: 'c' }];

  it('renders one button per item', () => {
    const onClickHandler = vi.fn();
    render(
      <CarouselIndicators
        items={items}
        activeIndex={1}
        onClickHandler={onClickHandler}
        className="custom"
        data-testid="indicators"
      />,
    );
    expect(screen.getByTestId('indicators')).toHaveClass(
      'custom carousel-indicators',
      { exact: true },
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
      'First',
      'Slide 2',
      'Slide 3',
    ]);
    buttons.forEach((button, i) => {
      expect(button).toHaveAttribute('type', 'button');
      expect(button).toHaveAttribute('data-bs-target');
      expect(button).toHaveAttribute('data-bs-slide-to', String(i));
    });
    expect(buttons[1]).toHaveClass('active');
    expect(buttons[1]).toHaveAttribute('aria-current', 'true');
    expect(buttons[0]).not.toHaveClass('active');
    expect(buttons[0]).not.toHaveAttribute('aria-current');

    fireEvent.click(buttons[2]);
    expect(onClickHandler).toHaveBeenCalledWith(2);
  });

  it('keys keyless items by position', () => {
    const error = vi.spyOn(console, 'error');
    render(<CarouselIndicators items={[{}, {}]} onClickHandler={() => {}} />);
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("defaults to the carousel's activeIndex", () => {
    render(
      <Carousel activeIndex={2} next={() => {}} previous={() => {}}>
        {slides}
        <CarouselIndicators items={items} onClickHandler={() => {}} />
      </Carousel>,
    );
    expect(screen.getByRole('button', { name: 'Slide 3' })).toHaveClass(
      'active',
    );
  });
});

describe('CarouselPlayPause', () => {
  it('renders the play/pause button', () => {
    render(<CarouselPlayPause />);
    const button = screen.getByRole('button', { name: 'Play' });
    expect(button).toHaveClass(
      'btn-icon btn-sm carousel-control-play-pause paused',
      { exact: true },
    );
    expect(button.querySelector('.carousel-icon-pause')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(button.querySelector('.carousel-icon-play')).toBeInTheDocument();
  });

  it('is controlled by `paused` and reports onToggle', () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <CarouselPlayPause
        paused={false}
        onToggle={onToggle}
        playLabel="Start"
        pauseLabel="Stop"
      />,
    );
    const button = screen.getByRole('button', { name: 'Stop' });
    expect(button).not.toHaveClass('paused');
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(button).not.toHaveClass('paused');

    rerender(
      <CarouselPlayPause paused onToggle={onToggle} playLabel="Start" />,
    );
    expect(button).toHaveAccessibleName('Start');
    fireEvent.click(button);
    expect(onToggle).toHaveBeenLastCalledWith(false);
  });
});

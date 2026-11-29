import { act, fireEvent, render, screen } from '@testing-library/react';
import { PopoverBody, PopoverHeader, UncontrolledPopover } from '..';
import { lastFloating, middleware } from '../testUtils';
import FloatingContent from '../FloatingContent';
import Popover from '../Popover';
import type { Trigger } from '../utils';

describe('Popover', () => {
  let element: HTMLDivElement;
  beforeEach(() => {
    element = document.createElement('div');
    element.setAttribute('id', 'popover-target');
    document.body.appendChild(element);
  });

  afterEach(() => {
    document.body.removeChild(element);
  });

  it('should apply floatingClassName to the floating element', async () => {
    render(
      <Popover target="popover-target" floatingClassName="boba-was-here" isOpen>
        Bo-Katan Kryze
      </Popover>,
    );
    await act(async () => {});

    const popover = screen.getByRole('tooltip');
    expect(popover).toHaveClass('popover', 'show', 'boba-was-here');
    expect(popover).not.toHaveClass('popover-instant');
    expect(screen.getByText('Bo-Katan Kryze')).toBe(popover);
  });

  it.each<Trigger>(['hover', 'focus', 'hover focus'])(
    'should keep the native click action of a %s popover target',
    (trigger) => {
      render(
        <>
          <a href="#next" id="popover-link">
            Link
          </a>
          <UncontrolledPopover target="popover-link" trigger={trigger}>
            Body
          </UncontrolledPopover>
        </>,
      );
      // `fireEvent` returns false when a listener called preventDefault
      expect(fireEvent.click(screen.getByText('Link'))).toBe(true);
    },
  );

  it('should apply arrowClassName to the arrow', () => {
    render(
      <Popover target="popover-target" arrowClassName="boba-was-here" isOpen>
        Bo-Katan Kryze
      </Popover>,
    );

    expect(document.querySelector('.popover-arrow')).toHaveClass(
      'boba-was-here',
    );
  });

  it('should render arrow, header and body as direct children, arrow first', () => {
    render(
      <Popover target="popover-target" isOpen>
        <PopoverHeader>Title</PopoverHeader>
        <PopoverBody>Body</PopoverBody>
      </Popover>,
    );

    const popover = screen.getByRole('tooltip');
    expect(popover.querySelector('.popover-inner')).toBeNull();
    expect(
      Array.from(popover.children).map((c) => c.className.split(' ')[0]),
    ).toEqual(['popover-arrow', 'popover-header', 'popover-body']);
  });

  it('should add popover-instant when fade is false', () => {
    render(
      <Popover target="popover-target" isOpen fade={false}>
        Content
      </Popover>,
    );
    expect(screen.getByRole('tooltip')).toHaveClass('popover-instant');
  });

  // Regression: React 19 ignores defaultProps on function components.
  describe('defaults', () => {
    it('should default offset to 8', () => {
      render(
        <Popover target="popover-target" isOpen>
          Content
        </Popover>,
      );

      expect(middleware('offset')?.options).toEqual(8);
    });

    it('should let an explicit offset win', () => {
      render(
        <Popover
          target="popover-target"
          isOpen
          offset={{ mainAxis: 2, crossAxis: 1 }}
        >
          Content
        </Popover>,
      );

      expect(middleware('offset')?.options).toEqual({
        mainAxis: 2,
        crossAxis: 1,
      });
    });

    it('should keep offset 8 when FloatingContent.defaultProps.offset is patched', () => {
      const original = FloatingContent.defaultProps.offset;
      FloatingContent.defaultProps.offset = 5;
      try {
        render(
          <Popover target="popover-target" isOpen>
            Content
          </Popover>,
        );
        expect(middleware('offset')?.options).toEqual(8);
      } finally {
        FloatingContent.defaultProps.offset = original;
      }
    });

    it('should place right with the bs-popover prefix', () => {
      render(
        <Popover target="popover-target" isOpen>
          Content
        </Popover>,
      );

      expect(lastFloating().placement).toBe('right');
      expect(screen.getByRole('tooltip')).toHaveClass('bs-popover-auto');
    });

    it('should toggle on target click (trigger "click")', () => {
      const toggle = vi.fn();
      vi.useFakeTimers();
      try {
        render(
          <Popover target="popover-target" toggle={toggle}>
            Content
          </Popover>,
        );
        element.click();
        vi.runAllTimers();
        expect(toggle).toHaveBeenCalledTimes(1);
      } finally {
        vi.useRealTimers();
      }
    });
  });
});

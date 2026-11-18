import { act, fireEvent, render, screen } from '@testing-library/react';
import { lastFloating, middleware } from '../testUtils';
import FloatingContent from '../FloatingContent';
import Tooltip from '../Tooltip';

describe('Tooltip', () => {
  let element: HTMLDivElement;
  beforeEach(() => {
    element = document.createElement('div');
    element.setAttribute('id', 'tooltip-target');
    document.body.appendChild(element);
  });

  afterEach(() => {
    document.body.removeChild(element);
  });

  it('should apply floatingClassName to the floating element', async () => {
    render(
      <Tooltip target="tooltip-target" floatingClassName="boba-was-here" isOpen>
        Bo-Katan Kryze
      </Tooltip>,
    );
    await act(async () => {});

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveClass('tooltip', 'show', 'boba-was-here');
    expect(tooltip).not.toHaveClass('fade');
    expect(tooltip).not.toHaveClass('tooltip-instant');
    expect(screen.getByText('Bo-Katan Kryze')).toHaveClass('tooltip-inner');
    expect(screen.getByText('Bo-Katan Kryze').parentElement).toBe(tooltip);
  });

  it('should render the arrow first with arrowClassName', () => {
    render(
      <Tooltip target="tooltip-target" arrowClassName="boba-was-here" isOpen>
        Bo-Katan Kryze
      </Tooltip>,
    );
    const arrow = screen.getByRole('tooltip').firstElementChild;
    expect(arrow).toHaveClass('tooltip-arrow', 'boba-was-here');
    expect(arrow).not.toHaveClass('arrow');
  });

  it('should add tooltip-instant when fade is false', () => {
    render(
      <Tooltip target="tooltip-target" isOpen fade={false}>
        Content
      </Tooltip>,
    );
    expect(screen.getByRole('tooltip')).toHaveClass('tooltip-instant');
  });

  it('should close on Escape anywhere and not let it reach other listeners', () => {
    const toggle = vi.fn();
    const outer = vi.fn();
    document.addEventListener('keydown', outer);
    try {
      render(
        <Tooltip target="tooltip-target" isOpen toggle={toggle}>
          Content
        </Tooltip>,
      );
      fireEvent.keyDown(document.body, { key: 'Escape' });
      expect(toggle).toHaveBeenCalledTimes(1);
      expect(outer).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener('keydown', outer);
    }
  });

  it('should not intercept Escape while closed', () => {
    const toggle = vi.fn();
    const outer = vi.fn();
    document.addEventListener('keydown', outer);
    try {
      render(
        <Tooltip target="tooltip-target" isOpen={false} toggle={toggle}>
          Content
        </Tooltip>,
      );
      fireEvent.keyDown(document.body, { key: 'Escape' });
      expect(toggle).not.toHaveBeenCalled();
      expect(outer).toHaveBeenCalledTimes(1);
    } finally {
      document.removeEventListener('keydown', outer);
    }
  });

  // Regression: React 19 ignores defaultProps on function components.
  describe('defaults', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should place top with the bs-tooltip prefix', () => {
      render(
        <Tooltip target="tooltip-target" isOpen>
          Content
        </Tooltip>,
      );

      expect(lastFloating().placement).toBe('top');
      expect(screen.getByRole('tooltip')).toHaveClass('bs-tooltip-auto');
    });

    it('should open on hover and focus, not on click (trigger "hover focus")', () => {
      const toggle = vi.fn();
      render(
        <Tooltip target="tooltip-target" toggle={toggle}>
          Content
        </Tooltip>,
      );

      element.click();
      act(() => vi.runAllTimers());
      expect(toggle).not.toHaveBeenCalled();

      fireEvent.mouseOver(element);
      act(() => vi.runAllTimers());
      expect(toggle).toHaveBeenCalledTimes(1);

      fireEvent.focusIn(element);
      expect(toggle).toHaveBeenCalledTimes(2);
    });

    it('should stay open while the pointer is on the tooltip (autohide false)', () => {
      const toggle = vi.fn();
      render(
        <Tooltip target="tooltip-target" toggle={toggle} isOpen>
          Content
        </Tooltip>,
      );

      fireEvent.mouseOut(element);
      fireEvent.mouseOver(screen.getByText('Content'));
      act(() => vi.runAllTimers());
      expect(toggle).not.toHaveBeenCalled();

      fireEvent.mouseLeave(screen.getByRole('tooltip'));
      act(() => vi.runAllTimers());
      expect(toggle).toHaveBeenCalledTimes(1);
    });

    it('should hide when the pointer moves onto the tooltip with autohide', () => {
      const toggle = vi.fn();
      render(
        <Tooltip target="tooltip-target" toggle={toggle} isOpen autohide>
          Content
        </Tooltip>,
      );

      fireEvent.mouseOut(element);
      fireEvent.mouseOver(screen.getByText('Content'));
      act(() => vi.runAllTimers());
      expect(toggle).toHaveBeenCalledTimes(1);
    });

    it('should use the FloatingContent default offset', () => {
      render(
        <Tooltip target="tooltip-target" isOpen>
          Content
        </Tooltip>,
      );

      expect(middleware('offset')?.options).toEqual(
        FloatingContent.defaultProps.offset,
      );
    });

    it('should honor a patched FloatingContent.defaultProps.offset', () => {
      const original = FloatingContent.defaultProps.offset;
      FloatingContent.defaultProps.offset = 5;
      try {
        render(
          <Tooltip target="tooltip-target" isOpen>
            Content
          </Tooltip>,
        );
        expect(middleware('offset')?.options).toEqual(5);
      } finally {
        FloatingContent.defaultProps.offset = original;
      }
    });
  });
});

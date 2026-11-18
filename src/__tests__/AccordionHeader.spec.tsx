import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccordionHeader, AccordionContext, AccordionItem } from '..';
import { testForCustomClass } from '../testUtils';

describe('AccordionHeader', () => {
  it('renders a <summary class="accordion-header"> with the chevron', () => {
    render(<AccordionHeader data-testid="head">Heading</AccordionHeader>);
    const head = screen.getByTestId('head');
    expect(head.tagName).toBe('SUMMARY');
    expect(head).toHaveClass('accordion-header', { exact: true });
    expect(head).toHaveTextContent('Heading');
    const icon = head.querySelector('svg.accordion-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon?.querySelector('path')).toHaveAttribute('d', 'm2 5 6 6 6-6');
  });

  it('renders additional classes', () => {
    testForCustomClass(AccordionHeader);
  });

  it('renders a custom icon or none', () => {
    const { rerender } = render(
      <AccordionHeader data-testid="head" icon={<i className="my-icon" />}>
        Heading
      </AccordionHeader>,
    );
    const head = screen.getByTestId('head');
    expect(head.querySelector('.my-icon')).toBeInTheDocument();
    expect(head.querySelector('.accordion-icon')).toBeNull();

    rerender(
      <AccordionHeader data-testid="head" icon={false}>
        Heading
      </AccordionHeader>,
    );
    expect(head.querySelector('svg')).toBeNull();
  });

  it('toggles the enclosing item', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    render(
      <AccordionContext.Provider value={{ open: '', toggle }}>
        <AccordionItem targetId="cool">
          <AccordionHeader>Heading</AccordionHeader>
        </AccordionItem>
      </AccordionContext.Provider>,
    );

    await user.click(screen.getByText('Heading'));
    expect(toggle).toHaveBeenCalledExactlyOnceWith('cool');
  });

  it('skips the toggle when onClick prevents default', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    render(
      <AccordionContext.Provider value={{ open: '', toggle }}>
        <AccordionItem targetId="cool">
          <AccordionHeader onClick={(e) => e.preventDefault()}>
            Heading
          </AccordionHeader>
        </AccordionItem>
      </AccordionContext.Provider>,
    );

    await user.click(screen.getByText('Heading'));
    expect(toggle).not.toHaveBeenCalled();
  });
});

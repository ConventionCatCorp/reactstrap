import { useContext } from 'react';
import { render, screen } from '@testing-library/react';
import { AccordionContext, AccordionItem, AccordionItemContext } from '..';
import { testForCustomClass } from '../testUtils';

function Probe() {
  const { targetId, isOpen } = useContext(AccordionItemContext);
  return <span data-testid="probe">{`${targetId}:${isOpen}`}</span>;
}

describe('AccordionItem', () => {
  it('renders a <details class="accordion-item">', () => {
    render(<AccordionItem targetId="1" data-testid="item" />);
    const item = screen.getByTestId('item');
    expect(item.tagName).toBe('DETAILS');
    expect(item).toHaveClass('accordion-item', { exact: true });
    expect(item).not.toHaveAttribute('open');
  });

  it('renders additional classes', () => {
    testForCustomClass(AccordionItem, { targetId: '1' });
  });

  it('is open when its id is in the accordion `open`', () => {
    render(
      <AccordionContext.Provider value={{ open: ['a', 'b'] }}>
        <AccordionItem targetId="b" data-testid="item">
          <Probe />
        </AccordionItem>
      </AccordionContext.Provider>,
    );
    expect(screen.getByTestId('item')).toHaveAttribute('open');
    expect(screen.getByTestId('probe')).toHaveTextContent('b:true');
  });

  it('forwards ref to the <details>', () => {
    const ref = { current: null as HTMLDetailsElement | null };
    render(<AccordionItem targetId="1" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDetailsElement);
  });
});

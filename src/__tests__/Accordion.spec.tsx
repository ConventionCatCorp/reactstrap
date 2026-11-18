import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Accordion, AccordionItem, AccordionHeader, AccordionBody } from '..';
import { testForCustomClass, testForCustomTag } from '../testUtils';

const items = ['1', '2', '3'].map((id) => (
  <AccordionItem targetId={id} data-testid={`item-${id}`} key={id}>
    <AccordionHeader data-testid={`head-${id}`}>Item {id}</AccordionHeader>
    <AccordionBody data-testid={`body-${id}`}>Body {id}</AccordionBody>
  </AccordionItem>
));

describe('Accordion', () => {
  it('renders a div with "accordion" class', () => {
    render(<Accordion open="" toggle={() => {}} data-testid="test" />);
    const node = screen.getByTestId('test');
    expect(node.tagName).toBe('DIV');
    expect(node).toHaveClass('accordion', { exact: true });
  });

  it('renders the modifier classes', () => {
    render(
      <Accordion
        open=""
        toggle={() => {}}
        flush
        size="sm"
        gap
        color="primary"
        data-testid="test"
      />,
    );
    expect(screen.getByTestId('test')).toHaveClass(
      'accordion accordion-flush accordion-sm accordion-gap theme-primary',
      { exact: true },
    );
  });

  it('renders custom tag', () => {
    testForCustomTag(Accordion, { open: '', toggle: () => {} });
  });

  it('renders custom classes', () => {
    testForCustomClass(Accordion, { open: '', toggle: () => {} });
  });

  it('renders <details> items open per `open`', () => {
    render(
      <Accordion open="2" toggle={() => {}}>
        {items}
      </Accordion>,
    );
    const item2 = screen.getByTestId('item-2');
    expect(item2.tagName).toBe('DETAILS');
    expect(item2).toHaveClass('accordion-item');
    expect(item2).toHaveAttribute('open');
    expect(screen.getByTestId('item-1')).not.toHaveAttribute('open');
    expect(screen.getByTestId('item-3')).not.toHaveAttribute('open');
    expect(item2).not.toHaveAttribute('name');
  });

  it('opens several items for an array `open`', () => {
    render(
      <Accordion open={['1', '3']} toggle={() => {}}>
        {items}
      </Accordion>,
    );
    expect(screen.getByTestId('item-1')).toHaveAttribute('open');
    expect(screen.getByTestId('item-2')).not.toHaveAttribute('open');
    expect(screen.getByTestId('item-3')).toHaveAttribute('open');
  });

  it('calls toggle with the item id and keeps <details> controlled', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    render(
      <Accordion open="1" toggle={toggle}>
        {items}
      </Accordion>,
    );

    await user.click(screen.getByTestId('head-2'));
    expect(toggle).toHaveBeenCalledExactlyOnceWith('2');
    // The parent didn't update `open`, so nothing changed.
    expect(screen.getByTestId('item-2')).not.toHaveAttribute('open');
    expect(screen.getByTestId('item-1')).toHaveAttribute('open');
  });

  it('follows `open` on rerender', () => {
    const { rerender } = render(
      <Accordion open="1" toggle={() => {}}>
        {items}
      </Accordion>,
    );
    rerender(
      <Accordion open="2" toggle={() => {}}>
        {items}
      </Accordion>,
    );
    expect(screen.getByTestId('item-1')).not.toHaveAttribute('open');
    expect(screen.getByTestId('item-2')).toHaveAttribute('open');
  });

  it('opens and closes through parent state', async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = useState('');
      return (
        <Accordion open={open} toggle={(id) => setOpen(open === id ? '' : id)}>
          {items}
        </Accordion>
      );
    }
    render(<Example />);

    await user.click(screen.getByTestId('head-1'));
    expect(screen.getByTestId('item-1')).toHaveAttribute('open');
    await user.click(screen.getByTestId('head-3'));
    expect(screen.getByTestId('item-1')).not.toHaveAttribute('open');
    expect(screen.getByTestId('item-3')).toHaveAttribute('open');
    await user.click(screen.getByTestId('head-3'));
    expect(screen.getByTestId('item-3')).not.toHaveAttribute('open');
  });

  it('forwards a native toggle that bypassed the header to `toggle`', () => {
    const toggle = vi.fn();
    render(
      <Accordion open="1" toggle={toggle}>
        {items}
      </Accordion>,
    );
    const item = screen.getByTestId('item-1') as HTMLDetailsElement;
    item.open = false;
    fireEvent(item, new Event('toggle'));
    expect(toggle).toHaveBeenCalledExactlyOnceWith('1');
  });
});

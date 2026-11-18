import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  UncontrolledAccordion,
  AccordionItem,
  AccordionHeader,
  AccordionBody,
} from '..';

const items = ['1', '2'].map((id) => (
  <AccordionItem targetId={id} data-testid={`item-${id}`} key={id}>
    <AccordionHeader>Item {id}</AccordionHeader>
    <AccordionBody>Body {id}</AccordionBody>
  </AccordionItem>
));

describe('UncontrolledAccordion', () => {
  it('opens one item at a time', async () => {
    const user = userEvent.setup();
    render(
      <UncontrolledAccordion
        data-testid="accordion"
        defaultOpen="1"
        className="other-class"
      >
        {items}
      </UncontrolledAccordion>,
    );

    expect(screen.getByTestId('accordion')).toHaveClass(
      'accordion other-class',
    );
    expect(screen.getByTestId('item-1')).toHaveAttribute('open');
    expect(screen.getByTestId('item-2')).not.toHaveAttribute('open');

    await user.click(screen.getByText('Item 2'));
    expect(screen.getByTestId('item-1')).not.toHaveAttribute('open');
    expect(screen.getByTestId('item-2')).toHaveAttribute('open');

    await user.click(screen.getByText('Item 2'));
    expect(screen.getByTestId('item-2')).not.toHaveAttribute('open');
  });

  it('keeps items open with `stayOpen`', async () => {
    const user = userEvent.setup();
    render(
      <UncontrolledAccordion defaultOpen="1" stayOpen>
        {items}
      </UncontrolledAccordion>,
    );

    await user.click(screen.getByText('Item 2'));
    expect(screen.getByTestId('item-1')).toHaveAttribute('open');
    expect(screen.getByTestId('item-2')).toHaveAttribute('open');

    await user.click(screen.getByText('Item 1'));
    expect(screen.getByTestId('item-1')).not.toHaveAttribute('open');
    expect(screen.getByTestId('item-2')).toHaveAttribute('open');
  });
});

import { render, screen } from '@testing-library/react';
import { AccordionBody } from '..';
import { testForCustomClass, testForCustomTag } from '../testUtils';

describe('AccordionBody', () => {
  it('renders a div.accordion-body', () => {
    render(<AccordionBody data-testid="body">Content</AccordionBody>);
    const body = screen.getByTestId('body');
    expect(body.tagName).toBe('DIV');
    expect(body).toHaveClass('accordion-body', { exact: true });
    expect(body).toHaveTextContent('Content');
  });

  it('renders additional classes', () => {
    testForCustomClass(AccordionBody);
  });

  it('renders custom tag', () => {
    testForCustomTag(AccordionBody, {}, 'section');
  });
});

import { render, screen } from '@testing-library/react';
import { Row } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForDefaultClass,
} from '../testUtils';

describe('Row', () => {
  it('should render .row markup', () => {
    testForDefaultClass(Row, 'row');
  });

  it('should render children', () => {
    testForChildrenInComponent(Row);
  });

  it('should pass additional classNames', () => {
    testForCustomClass(Row);
  });

  it('should pass row col size specific classes as strings', () => {
    render(<Row sm="6" data-testid="row" />);
    expect(screen.getByTestId('row')).toHaveClass('sm:row-cols-6');
  });

  it('should pass row col size specific classes as numbers', () => {
    render(<Row sm={6} data-testid="row" />);
    expect(screen.getByTestId('row')).toHaveClass('sm:row-cols-6');
  });

  it('should render unprefixed xs row cols and 2xl: for xxl', () => {
    render(<Row xs={1} md="auto" xxl={4} data-testid="row" />);
    const row = screen.getByTestId('row');
    expect(row).toHaveClass(
      'row',
      'row-cols-1',
      'md:row-cols-auto',
      '2xl:row-cols-4',
    );
    expect(row).not.toHaveClass('row-cols-md-auto');
  });

  it('should support custom widths', () => {
    render(
      <Row
        widths={['base', 'jumbo']}
        {...({ base: 2, jumbo: 3 } as object)}
        data-testid="row"
      />,
    );
    expect(screen.getByTestId('row')).toHaveClass(
      'row-cols-2',
      'jumbo:row-cols-3',
    );
  });
});

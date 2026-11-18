import { screen, render } from '@testing-library/react';
import { Table } from '..';
import {
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
} from '../testUtils';

describe('Table', () => {
  it('should render with "table" class', () => {
    testForDefaultClass(Table, 'table');
  });

  it('should render additional classes', () => {
    testForCustomClass(Table);
  });

  it('should render custom tag', () => {
    testForCustomTag(Table);
  });

  it('should render modifier classes', () => {
    render(
      <Table
        data-testid="table"
        size="sm"
        bordered
        striped
        stripedColumns
        hover
        color="info"
      />,
    );
    const node = screen.getByTestId('table');
    expect(node).toHaveClass('table');
    expect(node).toHaveClass('table-sm');
    expect(node).toHaveClass('table-bordered');
    expect(node).toHaveClass('table-striped');
    expect(node).toHaveClass('table-hover');
    expect(node).toHaveClass('table-striped-columns');
    expect(node).toHaveClass('theme-info');
  });

  it('should render dark as a color mode attribute', () => {
    render(<Table data-testid="table" dark />);
    const node = screen.getByTestId('table');
    expect(node).toHaveAttribute('data-bs-theme', 'dark');
    expect(node).not.toHaveClass('table-dark');
  });

  it('should render stacked classes', () => {
    render(<Table data-testid="a" stacked />);
    render(<Table data-testid="b" stacked="md" />);
    render(<Table data-testid="c" stacked="xxl" />);
    expect(screen.getByTestId('a')).toHaveClass('table-stacked');
    expect(screen.getByTestId('b')).toHaveClass('md:table-stacked');
    expect(screen.getByTestId('c')).toHaveClass('2xl:table-stacked');
  });

  it('should wrap the table in a .table-card', () => {
    render(<Table data-testid="table" card />);
    expect(screen.getByTestId('table').parentElement).toHaveClass('table-card');
  });

  it('should put the responsive wrapper inside the .table-card', () => {
    render(<Table data-testid="table" card responsive="lg" />);
    const wrapper = screen.getByTestId('table').parentElement!;
    expect(wrapper).toHaveClass('lg:table-responsive');
    expect(wrapper.parentElement).toHaveClass('table-card');
  });

  it('should render a borderless table', () => {
    render(<Table data-testid="table" borderless />);
    expect(screen.getByTestId('table')).toHaveClass('table');
    expect(screen.getByTestId('table')).toHaveClass('table-borderless');
  });

  it('should render responsive wrapper class', () => {
    render(<Table data-testid="table" responsive />);
    expect(screen.getByTestId('table')).toHaveClass('table');
    expect(screen.getByTestId('table').parentNode).toHaveClass(
      'table-responsive',
    );
  });

  it('should render responsive wrapper class for md', () => {
    render(<Table data-testid="table" responsive="md" />);
    expect(screen.getByTestId('table')).toHaveClass('table');
    expect(screen.getByTestId('table').parentNode).toHaveClass(
      'md:table-responsive',
    );
  });

  it('should render responsive wrapper cssModule', () => {
    const cssModule = {
      table: 'scopedTable',
      'table-responsive': 'scopedResponsive',
    };
    render(<Table data-testid="table" responsive cssModule={cssModule} />);
    expect(screen.getByTestId('table')).toHaveClass('scopedTable');
    expect(screen.getByTestId('table').parentNode).toHaveClass(
      'scopedResponsive',
    );
  });
});

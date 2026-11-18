import { render, screen } from '@testing-library/react';
import { Container } from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
} from '../testUtils';

describe('Container', () => {
  it('should render .container markup', () => {
    render(<Container data-testid="container" />);
    expect(screen.getByTestId('container')).toHaveClass('container');
  });

  it('should render .container-fluid markup', () => {
    render(<Container fluid data-testid="container" />);
    expect(screen.getByTestId('container')).toHaveClass('container-fluid');
  });

  it('should render children', () => {
    testForChildrenInComponent(Container);
  });

  it('should pass additional classNames', () => {
    testForCustomClass(Container);
  });

  it('should render custom tag', () => {
    testForCustomTag(Container);
  });

  it('should render responsive breakpoints with string fluid props', () => {
    render(<Container fluid="md" data-testid="container" />);
    expect(screen.getByTestId('container')).toHaveClass('md:container');
    expect(screen.getByTestId('container')).not.toHaveClass('container-fluid');
  });

  it('should map xxl and 2xl to the 2xl: prefix', () => {
    render(<Container fluid="xxl" data-testid="a" />);
    render(<Container fluid="2xl" data-testid="b" />);
    expect(screen.getByTestId('a')).toHaveClass('2xl:container');
    expect(screen.getByTestId('b')).toHaveClass('2xl:container');
  });

  it('should treat fluid="xs" as a plain container', () => {
    render(<Container fluid="xs" data-testid="container" />);
    expect(screen.getByTestId('container').className).toBe('container');
  });
});

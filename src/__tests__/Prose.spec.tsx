import { render, screen } from '@testing-library/react';
import { Prose } from '..';
import {
  testForChildrenInComponent,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('Prose', () => {
  it('should render a div by default', () => {
    testForDefaultTag(Prose, 'div');
  });

  it('should have the prose class', () => {
    testForDefaultClass(Prose, 'prose');
  });

  it('should render a custom tag', () => {
    testForCustomTag(Prose, {}, 'article');
  });

  it('should render children', () => {
    testForChildrenInComponent(Prose);
  });

  it('should render .not-prose with not', () => {
    render(<Prose data-testid="p" not className="x" />);
    expect(screen.getByTestId('p').className).toBe('x not-prose');
  });
});

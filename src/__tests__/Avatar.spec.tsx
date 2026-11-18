import { fireEvent, render, screen } from '@testing-library/react';
import { Avatar, AvatarStack } from '..';
import {
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('Avatar', () => {
  it('should render a span.avatar by default', () => {
    testForDefaultTag(Avatar, 'span');
  });

  it('should have the avatar class', () => {
    testForDefaultClass(Avatar, 'avatar');
  });

  it('should render a custom tag', () => {
    testForCustomTag(Avatar);
  });

  it('should render a custom class', () => {
    testForCustomClass(Avatar);
  });

  it('should add size, subtle and theme classes', () => {
    render(
      <Avatar data-testid="a" size="lg" subtle color="primary">
        AB
      </Avatar>,
    );
    expect(screen.getByTestId('a')).toHaveClass(
      'avatar avatar-lg avatar-subtle theme-primary',
    );
    expect(screen.getByTestId('a')).toHaveTextContent('AB');
  });

  it('should render no theme class by default', () => {
    render(<Avatar data-testid="a" />);
    expect(screen.getByTestId('a').className).toBe('avatar');
  });

  it('should render an img.avatar-img for src and fall back to children on error', () => {
    const onError = vi.fn();
    render(
      <Avatar src="/me.png" alt="Me" imgProps={{ onError, loading: 'lazy' }}>
        ME
      </Avatar>,
    );
    const img = screen.getByRole('img', { name: 'Me' });
    expect(img).toHaveClass('avatar-img');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(screen.queryByText('ME')).not.toBeInTheDocument();

    fireEvent.error(img);
    expect(onError).toHaveBeenCalled();
    expect(screen.queryByRole('img', { name: 'Me' })).not.toBeInTheDocument();
    expect(screen.getByText('ME')).toBeInTheDocument();
  });

  it('should retry the image when src changes', () => {
    const { rerender } = render(<Avatar src="/a.png" alt="A" />);
    fireEvent.error(screen.getByRole('img', { name: 'A' }));
    rerender(<Avatar src="/b.png" alt="A" />);
    expect(screen.getByRole('img', { name: 'A' })).toHaveAttribute(
      'src',
      '/b.png',
    );
  });

  it('should render a labelled status indicator', () => {
    const { rerender } = render(<Avatar status="online" />);
    expect(screen.getByRole('img', { name: 'Online' })).toHaveClass(
      'avatar-status status-online',
    );
    rerender(<Avatar status="busy" statusLabel="Do not disturb" />);
    expect(screen.getByRole('img', { name: 'Do not disturb' })).toHaveClass(
      'status-busy',
    );
  });

  it('should forward innerRef', () => {
    const ref = { current: null as HTMLElement | null };
    render(<Avatar innerRef={ref} />);
    expect(ref.current).toHaveClass('avatar');
  });
});

describe('AvatarStack', () => {
  it('should render a div by default', () => {
    testForDefaultTag(AvatarStack, 'div');
  });

  it('should have the avatar-stack class', () => {
    testForDefaultClass(AvatarStack, 'avatar-stack');
  });

  it('should render a custom tag', () => {
    testForCustomTag(AvatarStack);
  });

  it('should add the size class', () => {
    render(<AvatarStack data-testid="s" size="sm" />);
    expect(screen.getByTestId('s')).toHaveClass('avatar-stack avatar-stack-sm');
  });
});

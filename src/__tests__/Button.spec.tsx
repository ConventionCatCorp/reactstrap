import type { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, InputGroup } from '..';
import {
  testForChildrenInComponent,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('Button', () => {
  it('should render children', () => {
    testForChildrenInComponent(Button);
  });

  it('should render custom element', () => {
    function Link(props: ComponentProps<'a'>) {
      return (
        <a href="/home" {...props}>
          {props.children}
        </a>
      );
    }
    render(<Button tag={Link}>Home</Button>);
    expect(screen.getByText(/home/i).tagName.toLowerCase()).toBe('a');
  });

  it('should render a button by default', () => {
    testForDefaultTag(Button, 'button');
  });

  it('should render an anchor element if href exists', () => {
    render(<Button href="/home">Home</Button>);
    expect(screen.getByText(/home/i).tagName.toLowerCase()).toBe('a');
  });

  it('should render type as undefined by default when tag is "button"', () => {
    render(<Button>Home</Button>);
    expect(screen.getByText(/home/i)).not.toHaveAttribute('type');
  });

  it('should render type as "button" by default when tag is "button" and onClick is provided', () => {
    render(<Button onClick={() => {}}>Home</Button>);
    expect(screen.getByText(/home/i)).toHaveAttribute('type', 'button');
  });

  it('should render type as user defined when defined by the user', () => {
    const TYPE = 'submit';
    render(<Button type={TYPE}>Home</Button>);
    expect(screen.getByText(/home/i)).toHaveAttribute('type', TYPE);
  });

  it('should not render type by default when the type is not defined and the tag is not "button"', () => {
    render(<Button tag="a">Home</Button>);
    expect(screen.getByText(/home/i)).not.toHaveAttribute('type');
  });

  it('should not render type by default when the type is not defined and the href is defined', () => {
    render(<Button href="#">Home</Button>);
    expect(screen.getByText(/home/i)).not.toHaveAttribute('type');
  });

  it('should render solid secondary buttons by default', () => {
    testForDefaultClass(Button, 'btn');
    render(<Button>Home</Button>);
    expect(screen.getByText(/home/i)).toHaveClass(
      'btn',
      'btn-solid',
      'theme-secondary',
    );
    expect(screen.getByText(/home/i)).not.toHaveClass('btn-secondary');
  });

  it('should render buttons with other colors', () => {
    render(<Button color="danger">Home</Button>);
    expect(screen.getByText(/home/i)).toHaveClass('btn-solid', 'theme-danger');
  });

  it('should render a neutral button when color is null', () => {
    render(<Button color={null}>Home</Button>);
    const node = screen.getByText(/home/i);
    expect(node).toHaveClass('btn', 'btn-solid');
    expect(node.className).not.toMatch(/theme-/);
  });

  it.each(['outline', 'subtle', 'text'] as const)(
    'should render the %s variant with a theme',
    (variant) => {
      render(
        <Button variant={variant} color="info">
          Home
        </Button>,
      );
      const node = screen.getByText(/home/i);
      expect(node).toHaveClass('btn', `btn-${variant}`, 'theme-info');
      expect(node).not.toHaveClass('btn-solid');
    },
  );

  it('should render the link variant without a theme class', () => {
    render(
      <Button variant="link" color="primary">
        Home
      </Button>,
    );
    const node = screen.getByText(/home/i);
    expect(node).toHaveClass('btn', 'btn-link');
    expect(node.className).not.toMatch(/theme-/);
  });

  it('should render styled and icon modifiers', () => {
    render(
      <Button styled icon aria-label="Add">
        +
      </Button>,
    );
    expect(screen.getByLabelText('Add')).toHaveClass('btn-styled', 'btn-icon');
  });

  it('should render buttons at different sizes', () => {
    render(
      <>
        <Button size="xs">Tiny Button</Button>
        <Button size="sm">Small Button</Button>
        <Button size="lg">Large Button</Button>
      </>,
    );

    expect(screen.getByText(/tiny/i)).toHaveClass('btn-xs');
    expect(screen.getByText(/small/i)).toHaveClass('btn-sm');
    expect(screen.getByText(/large/i)).toHaveClass('btn-lg');
  });

  it('should add .input-group-btn only inside an InputGroup', () => {
    render(
      <>
        <Button>Plain</Button>
        <InputGroup>
          <Button>Grouped</Button>
        </InputGroup>
      </>,
    );
    expect(screen.getByText('Plain')).not.toHaveClass('input-group-btn');
    expect(screen.getByText('Grouped')).toHaveClass('input-group-btn');
  });

  it('should render block level buttons with w-100 only', () => {
    render(<Button block>Block Level Button</Button>);
    expect(screen.getByText(/block/i)).toHaveClass('w-100');
    expect(screen.getByText(/block/i)).not.toHaveClass('d-block');
  });

  it('should render close icon with custom child and props', () => {
    const testChild = 'close this thing';
    render(<Button close>{testChild}</Button>);
    expect(screen.getByText(testChild)).toHaveClass('btn-close');
  });

  describe('onClick', () => {
    it('calls props.onClick if it exists', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Button onClick={onClick}>Testing Click</Button>);
      await user.click(screen.getByText(/testing click/i));
      expect(onClick).toHaveBeenCalled();
    });

    it('is not called when disabled', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button onClick={onClick} disabled>
          Testing Click
        </Button>,
      );

      await user.click(screen.getByText(/testing click/i));
      expect(onClick).not.toHaveBeenCalled();
    });
  });
});

import { createRef, type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { Input } from '..';
import { testForDefaultTag } from '../testUtils';

describe('Input', () => {
  it('should render with "input" tag when no type is provided', () => {
    testForDefaultTag(Input, 'input');
  });

  it('should render with "type" tag when type is "select"', () => {
    const { container } = render(<Input type="select">Yo!</Input>);
    expect(container.querySelector('select')).toBeInTheDocument();
  });

  it('should render with "textarea" tag when type is "textarea"', () => {
    render(<Input type="textarea" data-testid="input" />);

    expect(screen.getByTestId('input').tagName.toLowerCase()).toMatch(
      'textarea',
    );
  });

  it('should render with "input" tag when plaintext prop is truthy', () => {
    render(<Input type="select" plaintext data-testid="input" />);

    expect(screen.getByTestId('input').tagName.toLowerCase()).toMatch('input');
  });

  it('should render with "form-control-plaintext" class when plaintext prop is truthy', () => {
    render(<Input type="select" plaintext data-testid="input" />);

    expect(screen.getByTestId('input')).toHaveClass('form-control-plaintext');
  });

  it('should not render with "form-control" class when plaintext prop is truthy', () => {
    render(<Input type="select" plaintext data-testid="input" />);
    expect(screen.getByTestId('input')).not.toHaveClass('form-control');
  });

  it('should render with custom tag when plaintext prop is truthy and tag is provided', () => {
    render(<Input type="select" plaintext tag="div" data-testid="input" />);
    expect(screen.getByTestId('input').tagName.toLowerCase()).toMatch('div');
  });

  it('should render with custom tag when plaintext prop is not truthy and tag is provided', () => {
    render(<Input tag="div" data-testid="input" />);
    expect(screen.getByTestId('input').tagName.toLowerCase()).toMatch('div');
  });

  it('should render with "input" tag when type is not a special case', () => {
    render(<Input type="email" data-testid="input" />);
    expect(screen.getByTestId('input').tagName.toLowerCase()).toMatch('input');
  });

  it('should not render children', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<Input>Yo!</Input>);
    expect(screen.queryByText('Yo!')).not.toBeInTheDocument();
    expect(spy).toHaveBeenCalledWith(
      'Input with a type of "text" cannot have children. Please use "value"/"defaultValue" instead.',
    );
    spy.mockRestore();
  });

  it('should render without children when type is "textarea"', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<Input type="textarea">Yo!</Input>);
    expect(screen.queryByText('Yo!')).not.toBeInTheDocument();
    expect(spy).toHaveBeenCalledWith(
      'Input with a type of "textarea" cannot have children. Please use "value"/"defaultValue" instead.',
    );
    spy.mockRestore();
  });

  it('should render children when type is select', () => {
    render(<Input type="select">Yo!</Input>);
    expect(screen.getByText('Yo!')).toBeInTheDocument();
  });

  it('should render children when tag is select', () => {
    render(<Input tag="select">Yo!</Input>);
    expect(screen.getByText('Yo!')).toBeInTheDocument();
  });

  it('should pass children when tag is a custom component', () => {
    render(
      <Input tag={(props: { children?: ReactNode }) => props.children}>
        Yo!
      </Input>,
    );
    expect(screen.getByText('Yo!')).toBeInTheDocument();
  });

  it('should not render with "is-invalid" class when valid is false', () => {
    render(<Input valid={false} data-testid="input" />);
    expect(screen.getByTestId('input')).not.toHaveClass('is-invalid');
  });

  it('should not render with "is-valid" class when invalid is false', () => {
    render(<Input invalid={false} data-testid="input" />);
    expect(screen.getByTestId('input')).not.toHaveClass('is-valid');
  });

  it('should render with "is-invalid" class when invalid is true', () => {
    render(<Input invalid data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('is-invalid');
  });

  it('should render with "is-valid" class when valid is true', () => {
    render(<Input valid data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('is-valid');
  });

  it('should render with "form-control-${bsSize}" class when bsSize is "lg" or "sm"', () => {
    render(<Input bsSize="lg" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('form-control-lg');
  });

  it('should render select with "form-control form-control-${bsSize}"', () => {
    render(<Input type="select" bsSize="lg" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass(
      'form-control form-control-lg',
    );
    expect(screen.getByTestId('input')).not.toHaveClass('form-select');
    expect(screen.getByTestId('input')).not.toHaveClass('form-select-lg');
  });

  it('should render with "form-control" class by default', () => {
    render(<Input data-testid="input" />);
    expect(screen.getByTestId('input').className).toBe('form-control');
  });

  it('should render with "form-control" class when type is file', () => {
    render(<Input type="file" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('form-control');
  });

  it('should render plaintext sizes', () => {
    render(<Input plaintext bsSize="sm" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass(
      'form-control-plaintext form-control-sm',
    );
  });

  it('should render "form-ghost" instead of "form-control" when ghost', () => {
    render(<Input ghost invalid data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('form-ghost is-invalid');
    expect(screen.getByTestId('input')).not.toHaveClass('form-control');
  });

  describe('checkbox and radio', () => {
    it('should render "check" on a checkbox without a wrapper', () => {
      const { container } = render(<Input type="checkbox" />);
      const input = container.firstElementChild!;
      expect(input.tagName).toBe('INPUT');
      expect(input.className).toBe('check');
    });

    it('should render "radio" on a radio', () => {
      render(<Input type="radio" data-testid="input" />);
      expect(screen.getByTestId('input').className).toBe('radio');
    });

    it('should map bsSize and color', () => {
      render(
        <>
          <Input type="checkbox" bsSize="sm" color="success" data-testid="c" />
          <Input type="radio" bsSize="lg" color="danger" data-testid="r" />
        </>,
      );
      expect(screen.getByTestId('c')).toHaveClass(
        'check check-sm theme-success',
      );
      expect(screen.getByTestId('r')).toHaveClass(
        'radio radio-lg theme-danger',
      );
      expect(screen.getByTestId('c')).not.toHaveClass('form-control-sm');
    });

    it('should keep valid/invalid on the input', () => {
      render(<Input type="checkbox" invalid data-testid="input" />);
      expect(screen.getByTestId('input')).toHaveClass('check is-invalid');
      expect(screen.getByTestId('input')).toHaveAttribute(
        'aria-invalid',
        'true',
      );
    });

    it('should not render removed v5 classes', () => {
      render(<Input type="checkbox" data-testid="input" />);
      expect(screen.getByTestId('input')).not.toHaveClass('form-check-input');
      expect(screen.getByTestId('input')).not.toHaveClass('form-control');
    });

    it('should set and clear indeterminate', () => {
      const { rerender } = render(
        <Input type="checkbox" indeterminate data-testid="input" />,
      );
      const input = screen.getByTestId<HTMLInputElement>('input');
      expect(input.indeterminate).toBe(true);
      rerender(
        <Input type="checkbox" indeterminate={false} data-testid="input" />,
      );
      expect(input.indeterminate).toBe(false);
    });

    it('should leave indeterminate alone when undefined', () => {
      const ref = createRef<HTMLInputElement>();
      const { rerender } = render(<Input type="checkbox" innerRef={ref} />);
      ref.current!.indeterminate = true;
      rerender(<Input type="checkbox" innerRef={ref} className="x" />);
      expect(ref.current!.indeterminate).toBe(true);
    });
  });

  describe('switch', () => {
    it('should render div.switch > input[type=checkbox][role=switch][switch]', () => {
      const { container } = render(<Input type="switch" data-testid="input" />);
      const wrapper = container.firstElementChild!;
      const input = screen.getByTestId('input');
      expect(wrapper.tagName).toBe('DIV');
      expect(wrapper.className).toBe('switch');
      expect(input.parentElement).toBe(wrapper);
      expect(input).toHaveAttribute('type', 'checkbox');
      expect(input).toHaveAttribute('role', 'switch');
      expect(input).toHaveAttribute('switch', '');
      expect(input).not.toHaveAttribute('class');
      expect(screen.getByRole('switch')).toBe(input);
    });

    it('should put bsSize, color and wrapperClassName on the wrapper', () => {
      render(
        <Input
          type="switch"
          bsSize="lg"
          color="success"
          wrapperClassName="w"
          className="i"
          data-testid="input"
        />,
      );
      const input = screen.getByTestId('input');
      expect(input.parentElement).toHaveClass(
        'switch switch-lg theme-success w',
      );
      expect(input.className).toBe('i');
    });

    it('should put valid/invalid and the ref on the input', () => {
      const ref = createRef<HTMLInputElement>();
      render(
        <Input type="switch" invalid innerRef={ref} data-testid="input" />,
      );
      const input = screen.getByTestId('input');
      expect(input).toHaveClass('is-invalid');
      expect(input.parentElement).not.toHaveClass('is-invalid');
      expect(ref.current).toBe(input);
    });
  });

  describe('range', () => {
    it('should delegate to Range', () => {
      const { container } = render(
        <Input
          type="range"
          className="i"
          wrapperClassName="w"
          color="success"
          invalid
          data-testid="input"
        />,
      );
      const wrapper = container.firstElementChild!;
      const input = screen.getByTestId('input');
      expect(wrapper).toHaveClass('form-range w theme-success');
      expect(input).toHaveClass('form-range-input i is-invalid');
      expect(input).toHaveAttribute('type', 'range');
      expect(input).not.toHaveClass('form-control');
    });

    it('should forward the ref to the input', () => {
      const ref = createRef<HTMLInputElement>();
      render(<Input type="range" innerRef={ref} />);
      expect(ref.current).toBe(screen.getByRole('slider'));
    });
  });

  it('should render additional classes', () => {
    render(<Input className="other" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('other');
  });

  it('should render "select" and "textarea" without type property', () => {
    render(<Input type="select">Yo!</Input>);
    render(<Input type="textarea" data-testid="input" />);

    expect(screen.getByTestId('input')).not.toHaveAttribute('type');
    expect(screen.getByText('Yo!')).not.toHaveAttribute('type');
  });
});

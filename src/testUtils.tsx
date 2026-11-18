import type { ComponentType, ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { useFloating } from '@floating-ui/react-dom';
import { DropdownContext, type DropdownContextValue } from './DropdownContext';

type AnyComponent = ComponentType<any>;

export function testForCustomClass(Component: AnyComponent, props = {}) {
  render(<Component {...props} data-testid="test" className="custom-class" />);
  expect(screen.getByTestId('test')).toHaveClass('custom-class');
}

export function testForCustomTag(
  Component: AnyComponent,
  props = {},
  tag = 'h1',
) {
  render(<Component {...props} tag={tag} data-testid="test" />);
  expect(screen.getByTestId('test').tagName.toLowerCase()).toMatch(tag);
}

export function testForCustomAttribute(Component: AnyComponent, props = {}) {
  render(
    <Component {...props} data-testid="test" custom-attribute="custom-value" />,
  );
  expect(screen.getByTestId('test')).toHaveAttribute(
    'custom-attribute',
    'custom-value',
  );
}

export function testForDefaultTag(Component: AnyComponent, tag: string) {
  render(<Component data-testid="test" />);
  expect(screen.getByTestId('test').tagName.toLowerCase()).toMatch(tag);
}

export function testForDefaultClass(
  Component: AnyComponent,
  className: string,
) {
  render(<Component data-testid="test" />);
  expect(screen.getByTestId('test')).toHaveClass(className);
}

export function testForChildrenInComponent(Component: AnyComponent) {
  render(<Component>Yo!</Component>);
  expect(screen.getByText('Yo!')).toBeInTheDocument();
}

/** Render with a DropdownContext provider. */
export const customDropdownRender = (
  ui: ReactNode,
  providerProps: Partial<DropdownContextValue>,
) =>
  render(
    <DropdownContext.Provider value={providerProps as DropdownContextValue}>
      {ui}
    </DropdownContext.Provider>,
  );

/** Options of the last `useFloating` call (spied in `__tests__/setup.ts`). */
export const lastFloating = () =>
  vi.mocked(useFloating).mock.calls.at(-1)?.[0] ?? {};

/** The named middleware of the last `useFloating` call, with its options. */
export function middleware(name: string) {
  const m = lastFloating().middleware?.find((x) => x && x.name === name);
  return m ? { options: (m.options as [unknown])[0] } : undefined;
}

/**
 * Escape on an open `<dialog>`: jsdom never turns Escape into `cancel`, so dispatch it and close
 * unless a handler prevented it (the browser's behavior).
 */
export function pressEscape(dialog: HTMLDialogElement) {
  const cancel = new Event('cancel', { cancelable: true });
  if (dialog.dispatchEvent(cancel)) dialog.close();
}

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DialogBody,
  DialogFooter,
  DialogHeader,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
} from '..';
import {
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe.each([
  ['Dialog', DialogHeader, DialogBody, DialogFooter],
  ['Drawer', DrawerHeader, DrawerBody, DrawerFooter],
] as const)('%s parts', (prefix, Header, Body, Footer) => {
  const base = prefix.toLowerCase();

  describe(`${prefix}Header`, () => {
    it(`renders .${base}-header with an h5.${base}-title`, () => {
      render(<Header data-testid="test">Title</Header>);
      const header = screen.getByTestId('test');
      expect(header.tagName).toBe('DIV');
      expect(header).toHaveClass(`${base}-header`);
      const title = screen.getByText('Title');
      expect(title.tagName).toBe('H5');
      expect(title).toHaveClass(`${base}-title`);
    });

    it('renders additional classes', () => {
      testForCustomClass(Header);
    });

    it('renders a .btn-close calling toggle', async () => {
      const toggle = vi.fn();
      render(
        <Header toggle={toggle} closeAriaLabel="Dismiss">
          Title
        </Header>,
      );
      const button = screen.getByRole('button', { name: 'Dismiss' });
      expect(button).toHaveClass('btn-close');
      await userEvent.click(button);
      expect(toggle).toHaveBeenCalledTimes(1);
    });

    it('renders a custom close element instead', () => {
      render(
        <Header toggle={() => {}} close={<span>custom</span>}>
          Title
        </Header>,
      );
      expect(screen.getByText('custom')).toBeInTheDocument();
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('renders custom title and wrapper tags', () => {
      render(
        <Header data-testid="test" tag="h2" wrapTag="header">
          Title
        </Header>,
      );
      expect(screen.getByTestId('test').tagName).toBe('HEADER');
      expect(screen.getByText('Title').tagName).toBe('H2');
    });
  });

  describe.each([
    ['Body', Body, 'body'],
    ['Footer', Footer, 'footer'],
  ] as const)(`${prefix}%s`, (_, Part, part) => {
    it('renders a div', () => {
      testForDefaultTag(Part, 'div');
    });

    it(`renders .${base}-${part}`, () => {
      testForDefaultClass(Part, `${base}-${part}`);
    });

    it('renders additional classes', () => {
      testForCustomClass(Part);
    });

    it('renders a custom tag', () => {
      testForCustomTag(Part);
    });
  });
});

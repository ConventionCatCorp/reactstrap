import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MenuItem,
  NavOverflow,
  NavOverflowItem,
  type NavOverflowProps,
} from '..';

// Layout stubs: every nav item is 100px wide, the "More" item 50px, the nav gap 10px, and the
// wrapper `wrapperWidth` px.
let wrapperWidth = 1000;
let observers: (() => void)[] = [];
const originalGetComputedStyle = window.getComputedStyle;

beforeEach(() => {
  wrapperWidth = 1000;
  observers = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      cb: () => void;
      constructor(cb: () => void) {
        this.cb = cb;
      }
      observe(target: Element) {
        // Floating UI observes too; only drive the NavOverflow wrapper.
        if (target.classList.contains('nav-overflow')) observers.push(this.cb);
      }
      unobserve() {}
      disconnect() {
        observers = observers.filter((o) => o !== this.cb);
      }
    },
  );
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
    function (this: HTMLElement) {
      if (this.classList.contains('nav-overflow-item')) return 50;
      if (this.classList.contains('nav-item')) return 100;
      return 0;
    },
  );
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
    function (this: HTMLElement) {
      return this.classList.contains('nav-overflow') ? wrapperWidth : 0;
    },
  );
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
    const style = originalGetComputedStyle(el, pseudo);
    return new Proxy(style, {
      get(target, prop) {
        if (prop === 'columnGap' && el.classList.contains('nav')) {
          return '10px';
        }
        if (prop === 'getPropertyValue') {
          return (name: string) =>
            name === '--bs-breakpoint-md'
              ? '768px'
              : target.getPropertyValue(name);
        }
        const value = Reflect.get(target, prop, target);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const resize = (width: number) => {
  wrapperWidth = width;
  act(() => {
    for (const o of observers) o();
  });
};

const renderNav = (props: Partial<NavOverflowProps> = {}) =>
  render(
    <NavOverflow {...props}>
      {props.children ?? (
        <>
          <NavOverflowItem href="#1" active>
            One
          </NavOverflowItem>
          <NavOverflowItem href="#2">Two</NavOverflowItem>
          <NavOverflowItem href="#3" disabled>
            Three
          </NavOverflowItem>
          <NavOverflowItem href="#4">Four</NavOverflowItem>
          <NavOverflowItem href="#5">Five</NavOverflowItem>
        </>
      )}
    </NavOverflow>,
  );

const navItem = (text: string) =>
  within(document.querySelector('ul.nav') as HTMLElement)
    .getAllByText(text)[0]
    .closest('li') as HTMLElement;
const overflowed = () =>
  [...document.querySelectorAll('[data-bs-nav-overflow="true"]')].map(
    (li) => li.textContent,
  );
const moreItem = () =>
  document.querySelector('li.nav-overflow-item') as HTMLElement;
const moreMenu = () => document.querySelector('.nav-overflow-menu');

describe('NavOverflow', () => {
  it('renders the wrapper, nav, items and a hidden "More" item when everything fits', () => {
    const { container } = renderNav({ navProps: { pills: true } });
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveClass('nav-overflow', 'nav-overflow-initialized');
    const nav = wrapper.firstElementChild as HTMLElement;
    expect(nav.tagName).toBe('UL');
    expect(nav).toHaveClass('nav', 'nav-pills');
    expect(navItem('One')).toHaveClass('nav-item');
    expect(screen.getByText('One')).toHaveClass('nav-link', 'active');
    expect(screen.getByText('Three')).toHaveClass('nav-link', 'disabled');
    expect(overflowed()).toEqual([]);

    const more = moreItem();
    expect(more).toBe(nav.lastElementChild);
    expect(more).toHaveClass('nav-item', 'nav-overflow-item', 'd-none');
    const toggle = more.querySelector('button') as HTMLElement;
    expect(toggle).toHaveClass('nav-link', 'nav-overflow-toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle.children[0]).toHaveClass('nav-overflow-icon');
    expect(toggle.children[1]).toHaveClass('nav-overflow-text');
    expect(toggle.children[1]).toHaveTextContent('More');
  });

  it('moves the items that do not fit into the menu', async () => {
    const user = userEvent.setup();
    const onOverflow = vi.fn();
    wrapperWidth = 400;
    renderNav({ onOverflow });
    // 550 > 400 + 10, so the toggle shows: limit = 410 − (50 + 10) = 350: 110, 220, 330 fit;
    // 440 doesn't.
    expect(overflowed()).toEqual(['Four', 'Five']);
    expect(moreItem()).not.toHaveClass('d-none');
    expect(onOverflow).toHaveBeenLastCalledWith({
      overflowCount: 2,
      visibleCount: 3,
    });

    await user.click(within(moreItem()).getByText('More'));
    const menu = moreMenu() as HTMLElement;
    expect(menu).toHaveClass('menu', 'show');
    const items = within(menu).getAllByRole('menuitem');
    expect(items.map((i) => i.textContent)).toEqual(['Four', 'Five']);
    expect(items[0]).toHaveClass('menu-item');
    expect(items[0]).toHaveAttribute('href', '#4');
  });

  it('reserves no room for the toggle when every item fits', () => {
    // 5 × (100 + 10) = 550 fits in 540 + the last item's unused gap; reserving the toggle's 60
    // up front would have moved Five.
    wrapperWidth = 540;
    renderNav();
    expect(overflowed()).toEqual([]);
    expect(moreItem()).toHaveClass('d-none');
    // 550 > 538 + 10 + 1: the toggle shows, limit = 548 − 60 = 488
    resize(538);
    expect(overflowed()).toEqual(['Five']);
    expect(moreItem()).not.toHaveClass('d-none');
  });

  it('re-measures on wrapper resize and closes the menu when the set changes', async () => {
    const user = userEvent.setup();
    const onOverflow = vi.fn();
    wrapperWidth = 400;
    renderNav({ onOverflow });
    await user.click(within(moreItem()).getByText('More'));
    expect(moreMenu()).toHaveClass('show');

    resize(300); // limit 240: 110, 220 fit
    expect(overflowed()).toEqual(['Three', 'Four', 'Five']);
    expect(moreMenu()).toBeNull();
    expect(onOverflow).toHaveBeenLastCalledWith({
      overflowCount: 3,
      visibleCount: 2,
    });

    resize(1000);
    expect(overflowed()).toEqual([]);
    expect(moreItem()).toHaveClass('d-none');
    expect(onOverflow).toHaveBeenLastCalledWith({
      overflowCount: 0,
      visibleCount: 5,
    });
  });

  it('carries active/disabled into the menu', async () => {
    const user = userEvent.setup();
    wrapperWidth = 100;
    renderNav();
    expect(overflowed()).toEqual(['One', 'Two', 'Three', 'Four', 'Five']);
    await user.click(within(moreItem()).getByText('More'));
    const menu = moreMenu() as HTMLElement;
    expect(within(menu).getByText('One')).toHaveClass('menu-item', 'active');
    expect(within(menu).getByText('Three')).toHaveClass('disabled');
  });

  it('keep items never overflow', () => {
    wrapperWidth = 400;
    renderNav({
      children: (
        <>
          <NavOverflowItem href="#1">One</NavOverflowItem>
          <NavOverflowItem href="#2">Two</NavOverflowItem>
          <NavOverflowItem href="#3">Three</NavOverflowItem>
          <NavOverflowItem href="#4">Four</NavOverflowItem>
          <NavOverflowItem href="#5" keep>
            Five
          </NavOverflowItem>
        </>
      ),
    });
    // limit = 400 − 110 + 10 − 60 = 240: One, Two fit.
    expect(overflowed()).toEqual(['Three', 'Four']);
    expect(navItem('Five')).toHaveClass('nav-overflow-keep');
  });

  it('threshold keeps a minimum of visible items', () => {
    wrapperWidth = 400;
    renderNav({ threshold: 4 });
    expect(overflowed()).toEqual(['Five']);
  });

  it('collapseBelow (px or breakpoint) moves everything into the menu', () => {
    wrapperWidth = 700;
    const { unmount } = renderNav({ collapseBelow: 'md' });
    expect(overflowed()).toHaveLength(5);
    unmount();
    renderNav({ collapseBelow: 600 });
    expect(overflowed()).toHaveLength(0);
  });

  it('items with a menu become a menu toggle in the nav and a Submenu in "More"', async () => {
    const user = userEvent.setup();
    wrapperWidth = 50;
    renderNav({
      children: (
        <NavOverflowItem
          menu={
            <>
              <MenuItem>Sub A</MenuItem>
              <MenuItem>Sub B</MenuItem>
            </>
          }
        >
          Products
        </NavOverflowItem>
      ),
    });
    const navToggle = within(navItem('Products')).getByText('Products');
    expect(navToggle).toHaveClass('nav-link');
    expect(navToggle).toHaveAttribute('aria-haspopup', 'true');

    await user.click(within(moreItem()).getByText('More'));
    const submenu = (moreMenu() as HTMLElement).querySelector('.submenu');
    expect(submenu).not.toBeNull();
    expect(within(submenu as HTMLElement).getByText('Products')).toHaveClass(
      'menu-item',
    );
  });

  it('nav menus work while visible', async () => {
    const user = userEvent.setup();
    renderNav({
      children: (
        <NavOverflowItem menu={<MenuItem>Sub A</MenuItem>}>
          Products
        </NavOverflowItem>
      ),
    });
    await user.click(screen.getByText('Products'));
    expect(screen.getByText('Sub A')).toHaveClass('menu-item');
  });

  it('icon-only toggle and icon placement', () => {
    const { unmount } = renderNav({ moreText: false });
    const toggle = moreItem().querySelector('button') as HTMLElement;
    expect(toggle).toHaveAttribute('aria-label', 'More');
    expect(toggle.querySelector('.nav-overflow-text')).toBeNull();
    unmount();

    renderNav({ iconPlacement: 'end', moreText: 'Rest', moreIcon: '+' });
    const t = moreItem().querySelector('button') as HTMLElement;
    expect(t).not.toHaveAttribute('aria-label');
    expect(t.children[0]).toHaveClass('nav-overflow-text');
    expect(t.children[0]).toHaveTextContent('Rest');
    expect(t.children[1]).toHaveClass('nav-overflow-icon');
    expect(t.children[1]).toHaveTextContent('+');
  });

  it('calls item onClick from the menu', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    wrapperWidth = 50;
    renderNav({
      children: <NavOverflowItem onClick={onClick}>Act</NavOverflowItem>,
    });
    await user.click(within(moreItem()).getByText('More'));
    await user.click(within(moreMenu() as HTMLElement).getByText('Act'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(moreMenu()).toBeNull();
  });

  it('falls back to window resize without ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    renderNav();
    expect(overflowed()).toEqual([]);
    wrapperWidth = 400;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(overflowed()).toEqual(['Four', 'Five']);
  });

  it('forwards className, attributes and refs to the wrapper', () => {
    const ref = vi.fn();
    const { container } = renderNav({
      className: 'x',
      id: 'nav',
      innerRef: ref,
    });
    const wrapper = container.firstElementChild;
    expect(wrapper).toHaveClass('x', 'nav-overflow');
    expect(wrapper).toHaveAttribute('id', 'nav');
    expect(ref).toHaveBeenCalledWith(wrapper);
  });
});

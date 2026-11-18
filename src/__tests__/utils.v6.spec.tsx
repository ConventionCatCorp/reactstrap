import * as Utils from '../utils';

describe('Bootstrap 6 helpers', () => {
  describe('responsiveClass', () => {
    it('omits the prefix for xs and true', () => {
      expect(Utils.responsiveClass('xs', 'col-6')).toBe('col-6');
      expect(Utils.responsiveClass(true, 'navbar-expand')).toBe(
        'navbar-expand',
      );
    });

    it('prefixes other breakpoints, mapping xxl to 2xl', () => {
      expect(Utils.responsiveClass('md', 'col-6')).toBe('md:col-6');
      expect(Utils.responsiveClass('xxl', 'container')).toBe('2xl:container');
      expect(Utils.responsiveClass('2xl', 'container')).toBe('2xl:container');
      expect(Utils.responsiveClass('jumbo', 'col')).toBe('jumbo:col');
    });
  });

  it('responsiveDownClass uses the -down prefix', () => {
    expect(Utils.responsiveDownClass('sm', 'dialog-fullscreen')).toBe(
      'sm-down:dialog-fullscreen',
    );
    expect(Utils.responsiveDownClass('xxl', 'dialog-fullscreen')).toBe(
      '2xl-down:dialog-fullscreen',
    );
  });

  it('themeClass maps a color and skips null', () => {
    expect(Utils.themeClass('primary')).toBe('theme-primary');
    expect(Utils.themeClass(null)).toBeUndefined();
    expect(Utils.themeClass(undefined)).toBeUndefined();
  });

  it('mapToCssModules maps prefixed class names', () => {
    expect(
      Utils.mapToCssModules('row md:col-6', { 'md:col-6': 'hashed' }),
    ).toBe('row hashed');
  });

  describe('afterTransition', () => {
    afterEach(() => vi.useRealTimers());

    it('calls back immediately without a transition duration', () => {
      const cb = vi.fn();
      Utils.afterTransition(document.createElement('div'), cb);
      expect(cb).toHaveBeenCalledTimes(1);
    });

    it('calls back immediately without an element', () => {
      const cb = vi.fn();
      Utils.afterTransition(null, cb);
      expect(cb).toHaveBeenCalledTimes(1);
    });

    it('waits for transitionend on the element', () => {
      vi.useFakeTimers();
      const el = document.createElement('div');
      el.style.transitionDuration = '0.3s';
      document.body.appendChild(el);
      const cb = vi.fn();
      Utils.afterTransition(el, cb);
      expect(cb).not.toHaveBeenCalled();

      // A bubbling transitionend from a child doesn't count.
      const child = document.createElement('span');
      el.appendChild(child);
      child.dispatchEvent(new Event('transitionend', { bubbles: true }));
      expect(cb).not.toHaveBeenCalled();

      el.dispatchEvent(new Event('transitionend'));
      expect(cb).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(1000);
      expect(cb).toHaveBeenCalledTimes(1);
      el.remove();
    });

    it('falls back to a timeout and can be cancelled', () => {
      vi.useFakeTimers();
      const el = document.createElement('div');
      el.style.transitionDuration = '0.2s';
      el.style.transitionDelay = '0.1s';
      document.body.appendChild(el);
      const cb = vi.fn();
      Utils.afterTransition(el, cb);
      vi.advanceTimersByTime(300);
      expect(cb).not.toHaveBeenCalled();
      vi.advanceTimersByTime(10);
      expect(cb).toHaveBeenCalledTimes(1);

      const cancelled = vi.fn();
      const cancel = Utils.afterTransition(el, cancelled);
      cancel();
      vi.advanceTimersByTime(1000);
      el.dispatchEvent(new Event('transitionend'));
      expect(cancelled).not.toHaveBeenCalled();
      el.remove();
    });
  });

  describe('resolveContainer', () => {
    it('uses an open dialog ancestor instead of body', () => {
      const dialog = document.createElement('dialog');
      const button = document.createElement('button');
      dialog.appendChild(button);
      document.body.appendChild(dialog);
      expect(Utils.resolveContainer(document.body, button)).toBe(document.body);
      dialog.setAttribute('open', '');
      expect(Utils.resolveContainer(document.body, button)).toBe(dialog);
      dialog.remove();
    });

    it('keeps an explicit non-body container', () => {
      const container = document.createElement('div');
      expect(Utils.resolveContainer(container, null)).toBe(container);
    });
  });
});

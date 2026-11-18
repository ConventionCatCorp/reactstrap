import '@testing-library/jest-dom/vitest'; // oxlint-disable-line import/no-unassigned-import -- registers matchers
import { act, cleanup } from '@testing-library/react';

// RTL only detects fake timers through a global `jest`; without it, user-event under
// vi.useFakeTimers() hangs on RTL's internal setTimeout(0).
// https://github.com/testing-library/react-testing-library/issues/1197
Object.assign(globalThis, {
  jest: { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) },
});

// Real implementation, spied so specs can assert positioning options (see `lastFloating`).
vi.mock('@floating-ui/react-dom', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@floating-ui/react-dom')>();
  return { ...mod, useFloating: vi.fn(mod.useFloating) };
});

// useFloating applies positions in `computePosition().then(setState)`, a microtask outside
// act(), so every floating render warns. Run that callback inside act().
vi.mock('@floating-ui/dom', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@floating-ui/dom')>();
  const computePosition: typeof mod.computePosition = (...args) => {
    const result = mod.computePosition(...args);
    return {
      // oxlint-disable-next-line unicorn/no-thenable -- intercepts useFloating's .then(); still a valid thenable
      then: (onFulfilled, onRejected) =>
        result.then(
          onFulfilled &&
            ((data) => {
              let value!: ReturnType<typeof onFulfilled>;
              act(() => {
                value = onFulfilled(data);
              });
              return value;
            }),
          onRejected,
        ),
    } as typeof result;
  };
  return { ...mod, computePosition };
});

// jsdom has `HTMLDialogElement` but none of its methods. Minimal stand-ins: `showModal` marks the
// dialog (`data-test-modal`) so specs can tell modal from non-modal; `close` fires `close`.
const dialogProto = HTMLDialogElement.prototype;
dialogProto.show ??= function show(this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
dialogProto.showModal ??= function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
  this.dataset.testModal = '';
};
dialogProto.close ??= function close(this: HTMLDialogElement) {
  if (!this.open) return;
  this.removeAttribute('open');
  delete this.dataset.testModal;
  this.dispatchEvent(new Event('close'));
};

// jsdom has no ResizeObserver; components fall back gracefully, specs can override.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(() => cleanup());

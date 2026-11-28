# AGENTS.md

Guidance for coding agents working in this repo.

## What this is

`reactstrap` v12 (fork): stateless-ish React 19 components rendering Bootstrap 6 (`6.0.0-alpha.2`) markup. No Bootstrap JS,
no jQuery. Bootstrap's plugin behaviour is reimplemented in React.
Positioning via Floating UI (`@floating-ui/react-dom`, `useFloating` called directly; no Popper). Source of truth for
class names is `node_modules/bootstrap/dist/css/bootstrap.css`; grep it before emitting a class (prefix classes are
escaped there: `.md\:col-6`, `.\32 xl\:container`).

## Stack

- Node 26 (`.nvmrc`), npm (no yarn). TypeScript 7 (`tsc` is the native compiler, no JS API).
- Library build: Vite 8 lib mode (oxc, no Babel), ESM only, `preserveModules` → `dist/`; `.d.ts` from `tsc -p tsconfig.build.json`.
- Tests: Vitest + jsdom + Testing Library (user-event 14, async). Lint: oxlint. Format: Prettier. Docs: Storybook 10 (Vite).

## Commands

```sh
npm ci
npm test              # vitest watch
npm run test:ci       # vitest run
npm run cover         # with coverage (lcov → coveralls in CI)
npm run typecheck     # tsc, whole repo incl. tests + stories
npm run lint          # oxlint --deny-warnings
npm run format        # prettier --write .
npm run build         # dist/
npm start             # storybook on :8080
npm run build:docs    # storybook static build → build/
```

Single test: `npx vitest run src/__tests__/Dialog.spec.tsx -t "closes"`.
CI (`.github/workflows/ci.yml`) runs lint, format:check, typecheck, cover, build, build:docs — keep all green.

## Layout

- `src/<Component>.tsx` — one component per file: `export interface <Component>Props` + `export default`.
- `src/index.ts` — the public barrel. Anything not exported here is internal.
- `src/utils.ts` — shared helpers and shared types (`CSSModule`, `Tag`, `Target`, `InnerRef`). Exposed as `Util`.
- `src/Transition.tsx` — internal replacement for `react-transition-group` (`Transition`, `useNodeRef`).
- `src/FloatingContent.tsx` — positioned tooltip/popover body; `MenuList` floats against the toggle from `MenuContext`.
- `src/hooks.ts` — `usePresence` (CSS-driven enter/exit), `useControllableState`, `useMergedRef`.
- `src/useDialogBase.ts` — native `<dialog>` lifecycle shared by `Dialog` and `Drawer`.
- `src/datepicker.ts` — second entry point (`@conventioncatcorp/reactstrap/datepicker`), not in the barrel; needs the
  optional peer `vanilla-calendar-pro`.
- `src/*Context.ts` — typed React contexts.
- `src/__tests__/*.spec.tsx` — Vitest specs; `typings.tsx` and `polymorphic.*.tsx` are compile-only type tests.
- `src/__tests__/setup.ts` spies `useFloating` (real implementation); assert options with `lastFloating()` / `middleware(name)` from `src/testUtils.tsx`.
  It also runs `computePosition`'s callback inside `act` (hence `@floating-ui/react-dom` in `server.deps.inline`).
- `stories/` — Storybook docs; `@conventioncatcorp/reactstrap` resolves to `src/index.ts` (tsconfig `paths` + Storybook alias).

## Conventions

- No `prop-types`, no `defaultProps` on function components (React 19 ignores them). Defaults live in destructuring.
  Class components may keep `static defaultProps`; `FloatingContent.defaultProps` is public API (apps patch `offset`).
- Positioned elements set `data-bs-placement` (Bootstrap 6 CSS keys arrows and transform-origin on it). The v5
  `data-popper-placement` / `data-bs-popper` attributes are gone.
- No index signatures on props. Components with `tag`: `XOwnProps` + `XProps<T = default tag> = XOwnProps &
PolymorphicExtras<XOwnProps, T>` (spell `XOwnProps` out, or Storybook docgen loses the props table);
  classes use `PolymorphicClassExtras` and `declare props: XProps<T>`. Add ok/`@ts-expect-error` cases to
  `src/__tests__/polymorphic.*.tsx`.
- `innerRef` is public API; function components render `ref={innerRef ?? ref}` so React 19 `ref` works too.
- `Transition` (only `Fade` uses it) takes a `nodeRef` (never `findDOMNode`). Callbacks receive `(node, isAppearing)`.
- Use `import type` for types (`verbatimModuleSyntax`). Named React imports, no `import React` unless needed.
- Class names go through `mapToCssModules(classNames(...), cssModule)`.
- Bootstrap 6 only: don't add Bootstrap 4/5 classes or props back.
- Colors: `themeClass(color)` → `theme-*` (`color={null}` = neutral). Responsive classes: `responsiveClass(bp, cls)` →
  `md:cls` (xs unprefixed; the `xxl` prop name maps to `2xl`). Both in `src/utils.ts`.
- Transitions live in Bootstrap's CSS (`@starting-style`, `.show`/`.hiding`). Use `usePresence` + `afterTransition`
  to unmount after the CSS transition; `Transition` is only for `Fade`.
- Value components take `value`/`defaultValue`/`onChange` via `useControllableState` (no new `Uncontrolled*` pairs).
- Workflow actions are pinned: full version (`@v7.1.0`) if the release is immutable, else commit SHA + `# vX.Y.Z`
  comment (Dependabot keeps both updated). Check with `gh api repos/<owner>/<repo>/releases --jq '.[].immutable'`.
- Commits: Conventional Commits. Releases are published locally (`npm version` + `npm publish`, see README); no CI release.

## Gotchas

- `tsc` has no JS API in TS 7: tools needing the TS compiler API (e.g. vite-plugin-dts, react-docgen-typescript) won't work.
  Declarations come from `tsc`; Storybook uses `react-docgen`.
- Specs must leave stderr clean (no act/React warnings). Vitest's agent reporter hides console output of passing tests:
  check with `npm run cover -- --reporter=default`. Assert intentional `warnOnce` output with a `console.error` spy.
- Fake timers + user-event: `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })` and wrap timer advances in `act`.
- `npm run typecheck` covers tests and stories too — they must compile.
- jsdom has `HTMLDialogElement` without methods and no `ResizeObserver`: `src/__tests__/setup.ts` stubs them
  (`showModal` marks the dialog with `data-test-modal`). jsdom never turns Escape into `cancel`; use `pressEscape` from
  `src/testUtils.tsx`. It has no CSS transitions, so `afterTransition` completes immediately in specs.
- `.npmrc` sets `min-release-age=3`: `npm install`/`npm update` won't resolve versions published <3 days ago (Dependabot
  `cooldown` mirrors it). Don't bypass it to grab a fresh release.

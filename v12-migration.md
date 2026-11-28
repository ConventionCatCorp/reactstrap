# v12 migration guide

`@conventioncatcorp/reactstrap` 11.x (Bootstrap 5) → 12.0.0 (Bootstrap 6). Branch: `bootstrap-6`, unreleased.

Bootstrap 6 is only published as prereleases. This port targets `6.0.0-alpha.2`; later Bootstrap prereleases may
change markup again. Read Bootstrap's own [migration guide](https://getbootstrap.com/docs/6.0/guides/migration/)
for the CSS side (utilities, Sass, color modes); this document covers what changes in the React components.

## TL;DR

|                    | v11                                   | v12                                                              |
| ------------------ | ------------------------------------- | ---------------------------------------------------------------- |
| Bootstrap CSS      | 5.3                                   | 6.0.0-alpha.2                                                    |
| Colors             | `btn-primary`, `alert-danger`, `bg-*` | variant + `.theme-*` (`btn btn-solid theme-primary`)             |
| Responsive classes | `col-md-6`, `navbar-expand-lg`        | prefix syntax `md:col-6`, `lg:navbar-expand`; `xxl` → `2xl`      |
| Modal / Offcanvas  | portal + wrapper divs + JS focus trap | `Dialog` / `Drawer` on native `<dialog>`, rendered inline        |
| Dropdown           | `Dropdown*`                           | `Menu*` (no wrapper element) + `Submenu`                         |
| Accordion          | Collapse-driven buttons               | native `<details>` / `<summary>`                                 |
| Carousel           | class-juggling transitions            | CSS scroll-snap, opt-in `autoplay`                               |
| Transitions        | `Transition` timeouts in JS           | CSS (`@starting-style`, `.hiding`); JS waits for `transitionend` |
| Positioning attr   | `data-popper-placement`               | `data-bs-placement`                                              |
| New components     | —                                     | see [New components](#new-components)                            |

## Install

```sh
npm i @conventioncatcorp/reactstrap@12 bootstrap@6.0.0-alpha.2
# only if you use the Datepicker:
npm i vanilla-calendar-pro@^3.4.0
```

`import 'bootstrap/dist/css/bootstrap.css'` is unchanged. Bootstrap 6 needs Chrome/Edge 130, Firefox 132, Safari 18.

## Global changes

- **Theme colors.** `ThemeColor` is `primary | accent | secondary | success | danger | warning | info | inverse`
  (plus custom names). `light` and `dark` are gone: use `inverse`, neutral surfaces (`bg-1`…`bg-4`), or
  `data-bs-theme="dark"`. Every `color` prop now emits `theme-${color}`; `color={null}` gives Bootstrap 6's neutral
  look. Defaults are unchanged (Button/Badge `secondary`, Alert `success`).
- **Breakpoints.** `xxl` is now `2xl`. JSX props can't start with a digit, so `Col`/`Row`/`Placeholder` keep the
  `xxl` _prop_ and emit `2xl:` classes. String values accept `'2xl'` (and `'xxl'` as an alias).
- **Container queries.** Horizontal `ListGroup`, `CardGroup`, `Table stacked`, `Stepper horizontal` and navbar
  expansion respond to a query container, not the viewport: add `className="contains-inline"` to a parent.
- **Utilities in your own markup** follow Bootstrap's renames (`text-*` → `fg-*`, spacing scale, `fs-*`, …). The
  components only emit v6 classes.
- **`data-popper-placement` / `data-bs-popper` → `data-bs-placement`** on menus, tooltips and popovers. Update
  any CSS or tests that select on the old attributes.
- **`Util` exports removed:** `getScrollbarWidth`, `setScrollbarWidth`, `isBodyOverflowing`,
  `getOriginalBodyPadding`, `conditionallyUpdateScrollbar`, `TransitionTimeouts.Modal`/`.Offcanvas`.

## Renamed components (no aliases)

| v11                                                  | v12                                                       |
| ---------------------------------------------------- | --------------------------------------------------------- |
| `Modal`, `ModalHeader`, `ModalBody`, `ModalFooter`   | `Dialog`, `DialogHeader`, `DialogBody`, `DialogFooter`    |
| `Offcanvas`, `OffcanvasHeader`, `OffcanvasBody`      | `Drawer`, `DrawerHeader`, `DrawerBody` (+ `DrawerFooter`) |
| `Dropdown`                                           | `Menu` (context only, renders no element)                 |
| `DropdownToggle`                                     | `MenuToggle`                                              |
| `DropdownMenu`                                       | `MenuList`                                                |
| `DropdownItem`                                       | `MenuItem` (+ `MenuHeader`, `MenuDivider`)                |
| `ButtonDropdown`                                     | `ButtonMenu`                                              |
| `UncontrolledDropdown`, `UncontrolledButtonDropdown` | `UncontrolledMenu`, `UncontrolledButtonMenu`              |
| `DropdownContext`, `DropdownDirection`               | `MenuContext`, `MenuPlacement`                            |

## Removed components

- `CardLink` — Bootstrap 6 has no `.card-link`; use plain links.
- `CarouselCaption` — captions are gone; compose slide content yourself.
- `InputGroup type="dropdown"` — put `Menu` + `MenuToggle` + `MenuList` inside `InputGroup`.

## Component changes

### Buttons, badges, cards

- **Button:** `btn btn-${variant} theme-${color}`. `variant: 'solid' | 'outline' | 'subtle' | 'text' | 'link'`
  (default `solid`) replaces `outline` and `color="link"`. New `size="xs"`, `icon` (square `btn-icon`), `styled`.
  `block` only adds `w-100`. Inside `InputGroup`, buttons get `input-group-btn`.
  `<Button outline color="primary">` → `<Button variant="outline" color="primary">`.
- **ButtonGroup:** `size: 'xs' | 'sm' | 'lg'`, new `divider`. **ButtonToggle** sets `aria-pressed`.
- **Badge:** `badge theme-*`, new `variant: 'solid' | 'subtle' | 'outline'`, `size="lg"`.
- **CloseButton:** `variant` removed (`btn-close-white` is gone; the icon follows `currentColor`).
- **Card:** `theme-*`; `outline` removed; new `variant: 'subtle' | 'translucent'`, `row`; `inverse` sets
  `data-bs-theme="dark"`. **CardImg** adds `start`/`end`.
- **Pagination** `color`, **Progress** bar `color`, **ListGroupItem** `color`: `theme-*`.
- **Spinner:** `size="sm"` → `spinner-sm`; `color` → `fg-*`.
- **Placeholder:** `animation: 'glow' | 'pulse' | 'wave'`.

### Layout

- **Col / Row / Container:** prefix classes (`md:col-6`, `md:offset-2`, `md:row-cols-3`, `md:container`).
- **Table:** `responsive` → `md:table-responsive`; `dark` sets `data-bs-theme="dark"`; new `color`,
  `stripedColumns`, `stacked`, `card`.
- **Nav:** `vertical` → `md:flex-column`; new `underline`, `color`; vertical pills add `nav-pills-vertical`;
  `card` only affects tabs (no `card-header-pills`).
- **ListGroup:** `horizontal` → `md:list-group-horizontal` (needs a query container).
- **Breadcrumb:** inserts `li.breadcrumb-divider` between items (`divider` prop; `null` turns it off).
  `BreadcrumbItem active` sets only `aria-current="page"`. New `BreadcrumbLink` (`.breadcrumb-link`) and
  `BreadcrumbDivider`.

### Navbar

- `light` / `dark` removed: use `data-bs-theme` and a background utility.
- `expand` → `md:navbar-expand`. The collapsible region is a `Drawer`, not `Collapse` (`Collapse navbar` is gone):

  ```tsx
  <Navbar expand="md">
    <NavbarBrand href="/">App</NavbarBrand>
    <NavbarToggler
      onClick={toggle}
      aria-expanded={isOpen}
      aria-controls="nav"
    />
    <Drawer id="nav" isOpen={isOpen} toggle={toggle} direction="end">
      <DrawerHeader toggle={toggle}>Menu</DrawerHeader>
      <DrawerBody>
        <Nav navbar>…</Nav>
      </DrawerBody>
    </Drawer>
  </Navbar>
  ```

  Inside a Navbar, a Drawer stays mounted while closed and closes itself once the navbar expands.

- `NavbarToggler` renders `btn-icon navbar-toggler` with an `aria-hidden` icon.

### Dialog (was Modal) and Drawer (was Offcanvas)

- Render a native `<dialog>` **in place**; the browser provides the backdrop (`::backdrop`), focus trap and
  top-layer stacking. Pass `container` to portal (e.g. to escape a `<form>` or a `display: none` ancestor).
- Kept: `isOpen`, `toggle`, `onOpened`, `onClosed`, `unmountOnClose`, `returnFocusAfterClose` (best effort: the
  browser also restores focus), `labelledBy`, `keyboard`, `backdrop` (`true | false | 'static'`; `false` only
  disables click-to-dismiss), Dialog `size`/`scrollable`/`fullscreen` (`true` or a breakpoint →
  `md-down:dialog-fullscreen`), Drawer `direction` (+ `'fullscreen'`)/`scrollable`.
- New: Dialog `modal` (default true), `animation: 'fade' | 'slide-up' | 'slide-down' | false`; Drawer
  `animation: boolean`, `responsive`, `sheet`, `translucent`, `DrawerFooter`.
- Removed: `modalTransition`, `backdropTransition`, `offcanvasTransition`, `fade`, `backdropClassName`,
  `wrapClassName`, `modalClassName`, `contentClassName`, `external`, `centered` (always centered), `zIndex`,
  `trapFocus`, `role`, `autoFocus` (`showModal()` focuses natively), `onEnter`, `onExit`.
- `innerRef` / `ref` point at the `<dialog>`. Scroll lock is `.dialog-open` on `<html>`.

### Menu (was Dropdown)

- No wrapper element: `Menu` provides context; `MenuToggle` and `MenuList` render as siblings.
- `direction`/`dropup`/`end` → `placement` (default `'bottom-start'`; logical `start`/`end` follow RTL).
- `dark` → `data-bs-theme="dark"` on `MenuList`; `caret`, `group`, `size`, `nav`, `active`, `setActiveFromChild`,
  `tag` (on `Menu`) removed. `MenuToggle nav` renders a `nav-link`; `split` → `menu-toggle-split`.
- New: `autoClose: true | 'inside' | 'outside' | false`, `MenuItem selected`/`icon`/`description`/`check`,
  `MenuList translucent`/`scrollable`, `Submenu` (`trigger: 'hover' | 'click' | 'both'`, `delay`).
- `MenuList` stays mounted until its exit transition ends; `persist` keeps it mounted while closed.

### Tooltip, Popover

- `autohide` defaults to **false**: a hover tooltip stays open while the pointer is on it (WCAG 1.4.13).
- Escape closes the tip without also closing an enclosing dialog.
- Markup: arrow first, no `.fade`/`.arrow`/`.popover-inner`. `fade={false}` → `tooltip-instant` /
  `popover-instant`. `transition` removed. `FloatingContent.defaultProps.offset` still works.

### Alert, Toast, Collapse, Tabs

- **Alert:** `alert theme-*`; close button after the content; no `alert-dismissible`; fades out with `.hiding`
  (`fade={false}` → `alert-instant`). `transition` → `onExited`.
- **Toast:** `transition` removed; new `unmountOnExit` (default true), `translucent`, `onEntered`, `onExited`;
  `fade={false}` → `toast-instant`.
- **Collapse:** only toggles `.show` (CSS animates the size); `Transition` props and `navbar` removed;
  `onEntered`/`onExited` remain.
- **TabPane:** default `role="tabpanel"`, new `instant`.

### Accordion

- Items are `<details>`: `AccordionItem` takes the required `targetId` (moved from `AccordionHeader` /
  `AccordionBody`) and is no longer polymorphic. `AccordionHeader` renders `<summary>` with an `icon`
  (`false` hides it). `AccordionBody` drops `accordionId`.
- New `Accordion size="sm"`, `gap`, `color`.
- Find-in-page / `#hash` opening an item calls your `toggle(targetId)`.

### Carousel

- Built on CSS scroll-snap. `ride` → `autoplay` (default **false**; any interaction stops it, WCAG 2.2.2).
- New `onSlide(index)` (user scrolled/swiped), `overlay`, `center`, `auto`, `itemsPerView`, `CarouselPlayPause`.
- Removed `slide`, `enableTouch` (native scrolling), `dark` (use `data-bs-theme`), `CarouselCaption`.
- `CarouselItem` takes `active` (was `in`). `CarouselControl` is a `<button>`.
- `UncontrolledCarousel`: `autoPlay` → `autoplay` (now default false), `ends: 'wrap' | 'stop'`, `playPause`;
  item `caption` only labels the indicator.

### Forms

- **Checkbox / radio:** `<Input type="checkbox">` renders `.check` (radio `.radio`), sizes via `bsSize`,
  `color`, new `indeterminate`. `addon` removed (put the input in `InputGroupText`).
- **Switch:** renders `div.switch > input[role=switch]`; `wrapperClassName` styles the wrapper.
- **Select:** `.form-control` (no `.form-select`).
- **Range:** `<Input type="range">` renders the new `Range` (filled track; `bubble`, `ticks`).
- **FormGroup** is now Bootstrap 6's `fieldset.form-group` that groups fields; its old jobs moved:
  - single field (label + control + help + feedback) → `FormField` (`card`), with `FormFieldContent` beside checks;
  - `floating` → `FormFloating` (**label first**, then the control);
  - `check` / `switch` / `inline` / `row` / `noMargin` → `FormField` + grid utilities.
- **Label:** `check` renders no class (use it for check/radio/switch labels).
- **FormFeedback tooltip** → `tooltip invalid-tooltip`. Feedback for input groups goes inside `FormField`,
  after the `InputGroup`.
- **FormText:** no default color; `color` → `fg-*`.
- **Form:** new `validate` (`true` | `'valid'`) → `data-bs-validate` (styles `:user-invalid`); `noValidate`
  defaults to true. `.was-validated` is gone.
- **Input `ghost`** renders `.form-ghost` (inside `FormAdorn`).

## New components

| Component                                       | Notes                                                                                  |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Range`                                         | filled track, value bubble, `<datalist>` ticks                                         |
| `ButtonCheck`                                   | toggle button: `<label class="btn-check">` wrapping the input                          |
| `FormField`, `FormFieldContent`, `FormFloating` | v6 field layout                                                                        |
| `FormAdorn`, `FormAdornIcon`, `FormAdornText`   | icon/text inside an input (`<Input ghost>`)                                            |
| `Avatar`, `AvatarStack`                         | sizes, status dot, image fallback                                                      |
| `Chip`, `ChipInput`                             | tags; ChipInput adds/removes with keyboard, paste and selection                        |
| `Stepper`, `StepperItem`                        | `horizontal` at a breakpoint, `current` step                                           |
| `Prose`                                         | `.prose` / `.not-prose`                                                                |
| `PasswordStrength`                              | + `scorePassword()`, `usePasswordStrength()`                                           |
| `OtpInput`                                      | one input drawn as slots; `mask`, `groups`, `onComplete`                               |
| `Submenu`                                       | nested `Menu`                                                                          |
| `Combobox`, `ComboboxItem`                      | searchable single/multi select built on `Menu` (listbox ARIA, hidden input for `name`) |
| `NavOverflow`, `NavOverflowItem`                | collapses nav items that don't fit into a "More" menu                                  |
| `Datepicker`, `DatepickerCalendar`              | `@conventioncatcorp/reactstrap/datepicker`; needs `vanilla-calendar-pro`               |

Value components (`OtpInput`, `ChipInput`, `Combobox`, `Datepicker`) take `value` / `defaultValue` / `onChange` in one
component instead of an `Uncontrolled*` pair.

Bootstrap's **Toggler** plugin has no React counterpart: it toggles classes on elements imperatively, which React
would overwrite. Keep the state in React instead:

```tsx
const [on, setOn] = useState(false);
<button aria-pressed={on} onClick={() => setOn(!on)}>Toggle</button>
<div className={on ? 'bg-primary' : undefined}>…</div>
```

## Not covered

- Visual regression tests; behaviour is verified in jsdom, which has no layout or CSS transitions.
- Carousel `ends: 'loop'`, per-slide intervals, Drawer swipe-to-dismiss, responsive menu placement strings.
- Firefox has no `interpolate-size`, so Collapse and Accordion open/close without animation there (as in Bootstrap).

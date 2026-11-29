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
- **Utilities in your own markup** follow Bootstrap's renames (`text-*` → `fg-*`, spacing scale, `fs-*`, …;
  color opacity is `bg-opacity-20` / `fg-opacity-*` / `border-opacity-*` / `underline-opacity-*`). The components
  only emit v6 classes.
- **Browsers.** Bootstrap 6 alpha 2 needs Chrome/Edge 138, Firefox 147, Safari 26.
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
  Rows use CSS `gap` instead of column padding and negative margins; keep `g-*` / `gx-*` / `gy-*` on the `Row`
  (not `gap-*`), move content padding to an inner wrapper and drop wrappers that only clipped gutter overflow.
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
  browser also restores focus; skipped if the user moved focus elsewhere), `labelledBy`, `keyboard`, `backdrop`
  (`true | false | 'static'`; `false` renders `.dialog-no-backdrop`: transparent backdrop, no click-to-dismiss,
  page still inert), Dialog `size` (+ `'2xl'`)/`scrollable`/`fullscreen` (`true` or a breakpoint →
  `md-down:dialog-fullscreen`), Drawer `direction` (+ `'fullscreen'`)/`scrollable`.
- New: Dialog `modal` (default true), `animation: 'fade' | 'slide-up' | 'slide-down' | false`; Drawer
  `animation: boolean`, `responsive`, `sheet`, `translucent`, `DrawerFooter`. Drawers close on a touch/pen swipe
  towards their edge (from the `DrawerHeader` if there is one). `closedby` is rendered (`closerequest` for a modal
  with `keyboard`, else `none`).
- Backdrop clicks only count when the primary button is pressed and released outside the dialog box (not on its
  padding, not keyboard clicks).
- Removed: `modalTransition`, `backdropTransition`, `offcanvasTransition`, `fade`, `backdropClassName`,
  `wrapClassName`, `modalClassName`, `contentClassName`, `external`, `centered` (always centered), `zIndex`,
  `trapFocus`, `role`, `autoFocus` (`showModal()` focuses natively), `onEnter`, `onExit`.
- `innerRef` / `ref` point at the `<dialog>`. Scroll lock is `.dialog-open` on `<html>`, plus padding for the
  scrollbar width on `<html>` and a matching margin on `.fixed-top` / `.fixed-bottom` / `.is-fixed` (Bootstrap no
  longer sets `scrollbar-gutter: stable`); remove your own scrollbar compensation.
- Animated drawers keep `[open]` until the exit transition ends (the backdrop fades out); `onClosed` fires after.
- A `responsive` drawer outside a `Navbar` still unmounts while closed by default; pass `unmountOnClose={false}` to
  keep its inline content.

### Menu (was Dropdown)

- No wrapper element: `Menu` provides context; `MenuToggle` and `MenuList` render as siblings.
- `direction`/`dropup`/`end` → `placement` (default `'bottom-start'`; logical `start`/`end` follow RTL).
- `dark` → `data-bs-theme="dark"` on `MenuList`; `caret`, `group`, `size`, `nav`, `active`, `setActiveFromChild`,
  `tag` (on `Menu`) removed. `MenuToggle nav` renders a `nav-link`; `split` → `menu-toggle-split`.
- New: `autoClose: true | 'inside' | 'outside' | false`, `MenuItem selected`/`icon`/`description`/`check`,
  `MenuList translucent`/`scrollable`, `Submenu` (`trigger: 'hover' | 'click' | 'both'`, `delay`).
- `MenuList` stays mounted until its exit transition ends; `persist` keeps it mounted while closed.
- Below 576px, and in menus that scroll (including `scrollable`), submenus open in place with a **Back** item;
  translate it with `backLabel` on `Menu` / `ButtonMenu` / `Submenu`. Taps open submenus there even with
  `trigger="hover"`.
- The root list caps its size to the available space (`--bs-menu-available-width` / `-height`, a `size`
  middleware you can replace by name); `flip` uses Floating UI's default fallback.
- Form controls inside a menu keep their own arrow/Home/End keys. A menu with `container` stays in the Tab order
  right after its toggle.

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
  `onEntered`/`onExited` remain. New `instant` (`.collapse-instant`, no transition).
- **CloseButton:** the icon uses the body text color (`--bs-btn-close-color`), not `currentcolor`, except inside an
  `Alert`. On dark surfaces set `data-bs-theme="dark"` on the button or an ancestor.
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
- `CarouselItem` takes `active` (was `in`). `CarouselControl` is a `<button>` (forwards `ref`). In RTL, ArrowLeft
  goes to the next slide.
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

| Component                                       | Notes                                                                          |
| ----------------------------------------------- | ------------------------------------------------------------------------------ |
| `Range`                                         | filled track, value bubble, `<datalist>` ticks                                 |
| `ButtonCheck`                                   | toggle button: `<label class="btn-check">` wrapping the input                  |
| `FormField`, `FormFieldContent`, `FormFloating` | v6 field layout                                                                |
| `FormAdorn`, `FormAdornIcon`, `FormAdornText`   | icon/text inside an input (`<Input ghost>`)                                    |
| `Avatar`, `AvatarStack`                         | sizes, status dot, image fallback                                              |
| `Chip`                                          | standalone tag; for tag input use `Combobox multiple editable allowCustom`     |
| `Stepper`, `StepperItem`                        | `horizontal` at a breakpoint, `current` step                                   |
| `Prose`                                         | `.prose` / `.not-prose`                                                        |
| `PasswordStrength`                              | + `scorePassword()`, `usePasswordStrength()`                                   |
| `OtpInput`                                      | one input drawn as slots; `mask`, `groups`, `onComplete`                       |
| `Submenu`                                       | nested `Menu`                                                                  |
| `Combobox`, `ComboboxItem`                      | single/multi select on `Menu`; `editable` input, chips, free entry (see below) |
| `NavOverflow`, `NavOverflowItem`                | collapses nav items that don't fit into a "More" menu                          |
| `Datepicker`, `DatepickerCalendar`              | `@conventioncatcorp/reactstrap/datepicker`; needs `vanilla-calendar-pro`       |

Value components (`OtpInput`, `Combobox`, `Datepicker`) take `value` / `defaultValue` / `onChange` in one
component instead of an `Uncontrolled*` pair.

**Combobox** follows Bootstrap 6 alpha 2, where chip input became the editable combobox:

- `multiple` → `value: V[]` (single: `V | null`); `editable` renders an input (`.combobox` /
  `.combobox-control` with chips) instead of the toggle button; `allowCustom` (string values only) accepts free
  entry; `maxItems`, `separator`, `createOnBlur`, `onAdd` / `onRemove` (return `false` to cancel),
  `onChipSelectionChange`.
- With `name`, multiple selection submits one hidden field per value (read with `FormData.getAll`), nothing when
  empty. Selection changes fire bubbling native `input`/`change` events; form reset restores the initial selection.
- There was a `ChipInput` during the v12 prereleases; it is removed. `maxChips` → `maxItems`; `separator` and
  `createOnBlur` now default to off; `color` → `className="theme-*"`; `allowDuplicates`, `renderChip`,
  `dismissible`, `dismissIcon`, `dismissLabel`, `announce` are gone.

**OtpInput** edits natively (undo works, typing over selected slots replaces them), ignores edits when `readOnly` /
disabled, adds `minLength` to the default `pattern`, lets explicit `pattern` / `inputMode` win, restores
`defaultValue` on form reset, and has new `badgeSpace` and `pasteTransformer`. **PasswordStrength** counts any
symbol, punctuation or space as special; the label color comes from `.strength-text[data-bs-strength]`. **Range**
follows native form reset; its bubble is a `<div>`. **NavOverflow** reserves room for "More" only when items
overflow.

**Datepicker** follows Bootstrap 6 alpha 2: the popup is the calendar itself (`role="dialog"`, `popover`, top
layer, no wrapper; `popupClassName` lands on it), positioned with `strategy: 'fixed'` and capped to the viewport.
The input shows the locale date while the hidden `name` field submits ISO. In `single` mode the input accepts typed
dates (ISO or the numeric locale format; pass `readOnly` to prevent typing); invalid or unavailable dates clear the
selection and block submission (`invalidDateMessage`). Ranges call `onChange` only once complete
(`rangeEndMessage`, `rangeEndPlaceholder`). Native form reset restores the initial selection. New `showOnFocus`,
`toggleButton` / `toggleButtonProps` (separate calendar button), `icon`; the popup is named after the field label
unless `calendarLabel` is set, and `vcpOptions.locale` overrides `locale` for month/weekday names.

Bootstrap's **Toggler** plugin has no React counterpart: it toggles classes on elements imperatively, which React
would overwrite. Keep the state in React instead:

```tsx
const [on, setOn] = useState(false);
<button aria-pressed={on} onClick={() => setOn(!on)}>Toggle</button>
<div className={on ? 'bg-primary' : undefined}>…</div>
```

## Not covered

- Visual regression tests; behaviour is verified in jsdom, which has no layout or CSS transitions.
- Carousel `ends: 'loop'`, per-slide intervals, responsive menu placement strings.
- Bootstrap's `data-bs-hash` (open a tab or collapse from the URL fragment): control `activeTab` / `isOpen` from
  your router instead.
- Firefox has no `interpolate-size`, so Collapse and Accordion open/close without animation there (as in Bootstrap).

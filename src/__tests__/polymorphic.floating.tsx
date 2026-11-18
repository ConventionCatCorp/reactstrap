// Compile-only: polymorphic `tag` typing (floating, menu, carousel groups).
import type { ReactNode } from 'react';
import {
  ButtonMenu,
  CarouselItem,
  Menu,
  MenuDivider,
  MenuHeader,
  MenuItem,
  MenuList,
  MenuToggle,
  Submenu,
  PopoverBody,
  PopoverHeader,
  FloatingContent,
  UncontrolledButtonMenu,
  UncontrolledMenu,
  type PopoverProps,
  type UncontrolledTooltipProps,
} from '..';

const Link = (props: {
  to: string;
  replace?: boolean;
  children?: ReactNode;
}) => <a href={props.to}>{props.children}</a>;
const cond = Math.random() > 0.5;

export const popoverProps: PopoverProps = { target: 'x', isOpen: true };
export const tooltipProps: UncontrolledTooltipProps = { target: 'x' };

export const ok = (
  <>
    <MenuItem tag={Link} to="/" replace />
    <MenuItem href="/x" onClick={(e) => e.preventDefault()} />
    <MenuItem tag="a" href="/x" target="_blank" />
    <MenuItem ref={(el: HTMLButtonElement | null) => void el} />
    <MenuItem selected check description="x" icon={<svg />} />
    <MenuToggle tag={Link} to="/" />
    <MenuToggle tag={cond ? 'button' : 'a'} onClick={() => {}} />
    <MenuToggle color="primary" variant="outline" size="sm" href="/x" split />
    <MenuToggle nav data-testid="x" />
    <MenuList tag="ul" translucent scrollable data-testid="x" />
    <MenuList tag={Link} to="/" />
    <MenuList persist container="body" onOpened={() => {}} />
    <MenuHeader tag="h5" id="x" />
    <MenuDivider tag="div" />
    <Menu isOpen toggle={() => {}} placement="end-start" autoClose="inside" />
    <Menu menuRole="listbox" inNavbar a11y={false} />
    <Submenu
      label="More"
      trigger="click"
      delay={200}
      menuProps={{ translucent: true }}
    />
    <ButtonMenu placement="top-start" isOpen toggle={() => {}} size="sm" />
    <ButtonMenu tag="span" vertical />
    <UncontrolledMenu onToggle={(_e, isOpen) => void isOpen} />
    <UncontrolledButtonMenu defaultOpen tag="span" />
    <PopoverBody tag={Link} to="/" />
    <PopoverHeader tag="h5" id="x" />
    <FloatingContent tag="span" target="x" id="x">
      x
    </FloatingContent>
    <FloatingContent tag={Link} to="/" target="x">
      x
    </FloatingContent>
    <FloatingContent
      target="x"
      role="tooltip"
      innerRef={(el: HTMLElement | null) => void el}
      onMouseOver={() => {}}
    >
      x
    </FloatingContent>
    <CarouselItem tag="li" ref={(el: HTMLElement | null) => void el} />
  </>
);

export const bad = (
  <>
    {/* @ts-expect-error typo on Link prop */}
    <MenuItem tag={Link} too="/" />
    {/* @ts-expect-error `to` is required by Link */}
    <MenuItem tag={Link} />
    {/* @ts-expect-error unknown prop */}
    <MenuItem colour="x" />
    {/* @ts-expect-error typo on Link prop */}
    <MenuToggle tag={Link} too="/" />
    {/* @ts-expect-error unknown prop */}
    <MenuToggle colour="x" />
    {/* @ts-expect-error `caret` was removed */}
    <MenuToggle caret />
    {/* @ts-expect-error typo on DOM prop */}
    <MenuToggle tag={cond ? 'button' : 'a'} onClik={() => {}} />
    {/* @ts-expect-error typo on Link prop */}
    <MenuList tag={Link} too="/" />
    {/* @ts-expect-error `end` was removed (use placement) */}
    <MenuList end />
    {/* @ts-expect-error Menu renders no element: no tag */}
    <Menu tag="li" />
    {/* @ts-expect-error `direction` was replaced by `placement` */}
    <Menu direction="up" />
    {/* @ts-expect-error invalid autoClose */}
    <Menu autoClose="always" />
    {/* @ts-expect-error typo on Link prop */}
    <ButtonMenu tag={Link} too="/" />
    {/* @ts-expect-error unknown prop */}
    <UncontrolledMenu defaultopen />
    {/* @ts-expect-error unknown prop */}
    <PopoverBody colour="x" />
    {/* @ts-expect-error typo on Link prop */}
    <FloatingContent tag={Link} too="/" target="x">
      x
    </FloatingContent>
    {/* @ts-expect-error `transition` was removed */}
    <FloatingContent target="x" transition={{}}>
      x
    </FloatingContent>
  </>
);

export const badStringTag = (
  <>
    {/* @ts-expect-error typo on DOM prop */}
    <MenuToggle tag="a" onClik={() => {}} />
    {/* @ts-expect-error typo on DOM prop */}
    <MenuList tag="ul" onClik={() => {}} />
    {/* @ts-expect-error typo on DOM prop */}
    <MenuItem tag="a" onClik={() => {}} />
    {/* @ts-expect-error typo on DOM prop */}
    <ButtonMenu tag="span" onClik={() => {}} />
    {/* @ts-expect-error typo on DOM prop */}
    <UncontrolledButtonMenu tag="span" onClik={() => {}} />
    {/* @ts-expect-error typo on DOM prop */}
    <FloatingContent tag="span" target="x" onClik={() => {}}>
      x
    </FloatingContent>
  </>
);

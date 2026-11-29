// Compile-only: typing of the Menu-based components (Combobox, NavOverflow).
import type { ReactNode } from 'react';
import { offset } from '@floating-ui/react-dom';
import {
  Combobox,
  ComboboxItem,
  MenuItem,
  NavOverflow,
  NavOverflowItem,
  type ComboboxSelection,
  type NavOverflowInfo,
} from '..';

const Link = (props: {
  to: string;
  replace?: boolean;
  children?: ReactNode;
}) => <a href={props.to}>{props.children}</a>;

export const ok = (
  <>
    <Combobox
      value="a"
      onChange={(v: string | null) => v}
      placeholder="Pick"
      search={{ placeholder: 'Find', normalize: true }}
      noResults="Nothing"
      name="f"
      bsSize="lg"
      valid
      placement="top-end"
      offset={4}
      middleware={[offset(8)]}
      container="body"
      isOpen
      onToggle={(e, open: boolean) => void [e, open]}
      menuProps={{ className: 'x', translucent: true }}
      aria-label="Fruit"
      innerRef={(el: HTMLButtonElement | null) => void el}
    >
      <ComboboxItem value="a" icon="★" description="d" textValue="A">
        A
      </ComboboxItem>
      <ComboboxItem value="b" disabled check={false} data-x="1">
        B
      </ComboboxItem>
    </Combobox>
    <Combobox
      multiple
      defaultValue={['a']}
      onChange={(v: string[]) => v}
      renderValue={(s: ComboboxSelection[]) => s.length}
    />
    <Combobox<number> value={1} onChange={(v: number | null) => v}>
      <ComboboxItem<number> value={1}>One</ComboboxItem>
    </Combobox>
    <Combobox
      editable
      placeholder="Type"
      value={null}
      onChange={(v: string | null) => v}
      allowCustom
      inputClassName="x"
      style={{ width: 1 }}
      innerRef={(el: HTMLInputElement | null) => void el}
      onAdd={(v: string) => v !== 'x'}
      onRemove={(v: string) => {
        void v;
      }}
    />
    <Combobox
      editable
      multiple
      defaultValue={['a']}
      onChange={(v: string[]) => v}
      allowCustom
      separator=","
      createOnBlur
      maxItems={3}
      onChipSelectionChange={(v: string[]) => v}
      name="tags"
      required
      onPaste={(e) => void e.clipboardData}
    />
    <Combobox<number> editable multiple maxItems={2} value={[1]} />
    <NavOverflow
      navProps={{ pills: true, className: 'x' }}
      moreText={false}
      moreLabel="Rest"
      moreIcon={<span />}
      iconPlacement="end"
      menuPlacement="bottom-start"
      menuStrategy="fixed"
      threshold={2}
      collapseBelow="md"
      onOverflow={({ overflowCount, visibleCount }: NavOverflowInfo) =>
        void [overflowCount, visibleCount]
      }
      id="nav"
    >
      <NavOverflowItem href="#" active keep itemClassName="y">
        Home
      </NavOverflowItem>
      <NavOverflowItem tag={Link} to="/x" replace>
        Router
      </NavOverflowItem>
      <NavOverflowItem menu={<MenuItem>Sub</MenuItem>}>Menu</NavOverflowItem>
    </NavOverflow>
    <NavOverflow collapseBelow={600} />
  </>
);

export const bad = (
  <>
    {/* @ts-expect-error single onChange receives a value, not an array */}
    <Combobox onChange={(v: string[]) => v} />
    {/* @ts-expect-error multiple value is an array */}
    <Combobox multiple value="a" />
    {/* @ts-expect-error value type follows the generic */}
    <Combobox<number> value="a" />
    {/* @ts-expect-error free entry only for string values */}
    <Combobox<number> editable allowCustom />
    {/* @ts-expect-error editable placeholder is a string */}
    <Combobox editable placeholder={<b>x</b>} />
    {/* @ts-expect-error renderValue is for the toggle */}
    <Combobox editable renderValue={() => null} />
    {/* @ts-expect-error toggle ref is a button */}
    <Combobox innerRef={(el: HTMLInputElement | null) => void el} />
    {/* @ts-expect-error maxItems needs multiple */}
    <Combobox maxItems={2} />
    {/* @ts-expect-error no xs control size */}
    <Combobox bsSize="xs" />
    {/* @ts-expect-error ComboboxItem needs a value */}
    <ComboboxItem>A</ComboboxItem>
    {/* @ts-expect-error unknown icon placement */}
    <NavOverflow iconPlacement="middle" />
    {/* @ts-expect-error collapseBelow is px or a breakpoint name */}
    <NavOverflow collapseBelow={true} />
    {/* @ts-expect-error Link requires `to` */}
    <NavOverflowItem tag={Link}>Router</NavOverflowItem>
  </>
);

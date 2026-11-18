// Compile-only: polymorphic `tag` typing for form/nav/breadcrumb/pagination components.
import type { ChangeEvent, ReactNode } from 'react';
import {
  Breadcrumb,
  BreadcrumbDivider,
  BreadcrumbItem,
  BreadcrumbLink,
  ButtonCheck,
  Form,
  FormAdorn,
  FormAdornIcon,
  FormAdornText,
  FormFeedback,
  FormField,
  FormFieldContent,
  FormFloating,
  FormGroup,
  FormText,
  Input,
  InputGroup,
  InputGroupText,
  Label,
  Nav,
  NavItem,
  NavLink,
  Navbar,
  NavbarBrand,
  NavbarText,
  NavbarToggler,
  Pagination,
  PaginationItem,
  PaginationLink,
  Range,
} from '..';

const Link = (props: {
  to: string;
  replace?: boolean;
  children?: ReactNode;
}) => <a href={props.to}>{props.children}</a>;

export const ok = (
  <>
    <Form tag={Link} to="/" />
    <Form onSubmit={(e) => e.preventDefault()} noValidate />
    <FormFeedback tag={Link} to="/" valid tooltip />
    <Form validate="valid" noValidate={false} />
    <Form validate />
    <FormGroup disabled />
    <FormGroup tag="div" aria-label="x" />
    <FormGroup tag={Link} to="/" />
    <FormField card tag={Link} to="/" />
    <FormField tag="li" />
    <FormFieldContent tag={Link} to="/" />
    <FormFloating always invalid tag={Link} to="/" />
    <FormAdorn end bsSize="sm" tag={Link} to="/" />
    <FormAdornIcon tag="span" />
    <FormAdornText tag={Link} to="/" />
    <ButtonCheck
      type="radio"
      name="r"
      color="primary"
      variant="solid"
      size="sm"
    />
    <ButtonCheck
      innerRef={(el: HTMLInputElement | null) => void el}
      defaultChecked
      onChange={(e) => e.currentTarget.checked}
    />
    <Range
      min={0}
      max={10}
      step={0.5}
      bubble
      formatter={(n) => `${n}%`}
      ticks={[0, { value: 5, label: 'Mid' }, 10]}
      color="success"
      invalid
      onValueChange={(n: number) => n}
      onChange={(e) => e.currentTarget.valueAsNumber}
      ref={(el: HTMLInputElement | null) => void el}
    />
    <Input type="switch" bsSize="lg" color="success" wrapperClassName="x" />
    <Input type="checkbox" indeterminate color="danger" bsSize="sm" />
    <Input type="range" min={0} max={5} wrapperClassName="x" />
    <Input ghost placeholder="x" />
    <FormText tag={Link} to="/" color="danger" />
    <Input type="email" placeholder="x" bsSize="sm" invalid />
    <Input type="select" multiple>
      <option>1</option>
    </Input>
    <Input ref={(el: HTMLInputElement | null) => void el} />
    <Input tag={Link} to="/" />
    <InputGroup size="lg" tag={Link} to="/" />
    <InputGroupText tag={Link} to="/" />
    <Label for="x" sm={2} md={{ size: 4, offset: 1 }} />
    <Label tag={Link} to="/" hidden />
    <Nav tag={Link} to="/" tabs vertical="md" />
    <NavItem tag={Link} to="/" active />
    <NavLink href="#" active disabled onClick={(e) => e.preventDefault()} />
    <NavLink tag={Link} to="/" replace active />
    <Navbar
      tag={Link}
      to="/"
      expand="md"
      container={false}
      data-bs-theme="dark"
    />
    <NavbarBrand tag={Link} to="/" />
    <NavbarBrand href="/" />
    <NavbarText tag={Link} to="/" />
    <NavbarToggler tag={Link} to="/" />
    <NavbarToggler onClick={() => {}} />
    <Breadcrumb tag={Link} to="/" listTag="div" listClassName="x" />
    <BreadcrumbItem tag={Link} to="/" active />
    <Breadcrumb divider="/" />
    <Breadcrumb divider={null} />
    <BreadcrumbLink href="/x" target="_blank" active />
    <BreadcrumbLink tag={Link} to="/" replace />
    <BreadcrumbLink ref={(el: HTMLAnchorElement | null) => void el} />
    <BreadcrumbDivider>/</BreadcrumbDivider>
    <BreadcrumbDivider tag="span" />
    <Pagination size="sm" aria-label="x" tag="main" listTag="div" />
    <Pagination color="primary" />
    <Pagination color={null} />
    <PaginationItem tag={Link} to="/" active disabled />
    <PaginationLink tag={Link} to="/" previous />
    <PaginationLink href="/x" next target="_blank" />
  </>
);

export const bad = (
  <>
    {/* @ts-expect-error removed in v6: use FormField */}
    <FormGroup check />
    {/* @ts-expect-error removed in v6 */}
    <FormGroup row />
    {/* @ts-expect-error removed in v6: use a plain <label> */}
    <Label check />
    {/* @ts-expect-error removed in v6: wrap the input in InputGroupText */}
    <Input type="checkbox" addon />
    {/* @ts-expect-error validate is boolean | 'valid' */}
    <Form validate="invalid" />
    {/* @ts-expect-error ButtonCheck is a checkbox or radio */}
    <ButtonCheck type="text" />
    {/* @ts-expect-error ButtonCheck has no link variant */}
    <ButtonCheck variant="link" />
    {/* @ts-expect-error ticks are numbers */}
    <Range ticks={['a']} />
    {/* @ts-expect-error Range is always type="range" */}
    <Range type="text" />
    {/* @ts-expect-error form has no href */}
    <Form href="/" />
    {/* @ts-expect-error unknown type */}
    <Input type="txt" />
    {/* @ts-expect-error `to` is required by Link */}
    <Input tag={Link} />
    {/* @ts-expect-error typo on Link prop */}
    <InputGroup tag={Link} too="/" />
    {/* @ts-expect-error unknown prop */}
    <Label colour="x" />
    {/* @ts-expect-error unknown prop */}
    <Nav tab />
    {/* @ts-expect-error typo on Link prop */}
    <NavLink tag={Link} too="/" />
    {/* @ts-expect-error `to` is required by Link */}
    <NavbarBrand tag={Link} />
    {/* @ts-expect-error unknown prop */}
    <Breadcrumb lisTag="ul" />
    {/* @ts-expect-error typo on Link prop */}
    <BreadcrumbLink tag={Link} too="/" />
    {/* @ts-expect-error li has no href */}
    <BreadcrumbDivider href="/x" />
    {/* @ts-expect-error `to` is required by Link */}
    <PaginationLink tag={Link} />
    {/* @ts-expect-error typo on Link prop */}
    <PaginationLink tag={Link} too="/" next />
    {/* @ts-expect-error unknown prop */}
    <PaginationItem activ />
    {/* @ts-expect-error unknown prop */}
    <Pagination sise="sm" />
  </>
);

// `type` picks the element's attributes and event types.
export const inputByType = (
  <>
    <Input type="textarea" rows={5} onChange={(e) => e.currentTarget.value} />
    <Input
      type="select"
      multiple
      onChange={(e) => Array.from(e.currentTarget.selectedOptions)}
    />
    <Input type="checkbox" onChange={(e) => e.currentTarget.checked} />
    {/* @ts-expect-error `rows` is a textarea attribute */}
    <Input type="text" rows={5} />
  </>
);

declare const isLong: boolean;

// Non-literal `type`: attributes of every possible element, events on the element union.
export const inputMixed = (
  <>
    <Input
      type={isLong ? 'textarea' : 'text'}
      rows={isLong ? 15 : undefined}
      onChange={(e) => e.currentTarget.value}
    />
    {/* React handler types are bivariant, so input-typed handlers still fit the union */}
    <Input
      type={isLong ? 'textarea' : 'text'}
      onChange={(e: ChangeEvent<HTMLInputElement>) => e.currentTarget.value}
    />
  </>
);

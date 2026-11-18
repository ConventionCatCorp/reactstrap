// Compile-only: string-union props accept Bootstrap values and reject typos.
import {
  Button,
  Col,
  Container,
  FormText,
  InputGroup,
  List,
  Dialog,
  Nav,
  Navbar,
  Placeholder,
  Popover,
  Row,
  Spinner,
  Table,
  Tooltip,
} from '..';

export const ok = (
  <>
    <Button color="primary" size="lg" />
    <Button variant="link" size="sm" />
    <Button variant="outline" size="xs" color={null} />
    {/* Custom `$theme-colors` / `$grid-breakpoints` entries stay allowed. */}
    <Button color="brand" />
    <Container fluid="3xl" />
    <Container fluid="2xl" />
    <Navbar color="inverse" expand="md" fixed="top" sticky="bottom" />
    <Navbar container="2xl" />
    <Navbar container="xxl" />
    <Navbar expand />
    <Nav horizontal="between" vertical="lg" />
    <Nav pills vertical underline color="primary" />
    <Table size="sm" responsive="xxl" />
    <Table responsive="2xl" stacked="lg" />
    <Dialog size="xl" fullscreen="xxl" role="alertdialog" />
    <Spinner type="grow" size="sm" color="info" />
    <Spinner color="white" />
    <Placeholder animation="wave" size="xs" xs={6} />
    <Placeholder animation="pulse" />
    <List type="unstyled" />
    <FormText color="" />
    <FormText color="muted" />
    <InputGroup size="sm" />
    <Row xs={2} md="auto" />
    <Col xs="auto" md={{ size: 4, order: 'last', offset: 1 }} />
    <Col xxl={3} />
    <Tooltip target="a" trigger="hover focus" />
    <Popover target="a" trigger="legacy" />
  </>
);

export const bad = (
  <>
    {/* @ts-expect-error not a button size */}
    <Button size="md" />
    {/* @ts-expect-error not a dialog size */}
    <Dialog size="md" />
    {/* @ts-expect-error not a table size */}
    <Table size="lg" />
    {/* @ts-expect-error not a spinner type */}
    <Spinner type="dots" />
    {/* @ts-expect-error not a placeholder animation */}
    <Placeholder animation="shimmer" />
    {/* @ts-expect-error not a button variant */}
    <Button variant="primary" />
    {/* @ts-expect-error spinners only have a small size */}
    <Spinner size="lg" />
    {/* @ts-expect-error not a navbar container */}
    <Navbar container="3xl" />
    {/* @ts-expect-error not a navbar position */}
    <Navbar fixed="left" />
    {/* @ts-expect-error not a justify-content value */}
    <Nav horizontal="middle" />
    {/* @ts-expect-error not a list type */}
    <List type="ordered" />
    {/* @ts-expect-error not a trigger event */}
    <Tooltip target="a" trigger="hover blur" />
  </>
);

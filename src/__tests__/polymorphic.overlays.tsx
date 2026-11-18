// Compile-only: polymorphic `tag` typing for overlays, transitions, accordion, tabs.
import { useRef, type ReactNode } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Alert,
  Collapse,
  Fade,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  TabContent,
  TabPane,
  Toast,
  ToastBody,
  ToastHeader,
  UncontrolledAccordion,
  UncontrolledAlert,
  UncontrolledCollapse,
} from '..';

const Link = (props: {
  to: string;
  replace?: boolean;
  children?: ReactNode;
}) => <a href={props.to}>{props.children}</a>;

function Ok() {
  const divRef = useRef<HTMLDivElement>(null);
  return (
    <>
      <Fade tag={Link} to="/" timeout={100} onEntered={(node) => void node} />
      <Fade ref={divRef} data-testid="x" baseClass="b" />
      <Collapse tag={Link} to="/" isOpen horizontal />
      <Collapse tag="ul" isOpen style={{ color: 'red' }} />
      <UncontrolledCollapse tag={Link} to="/" toggler="#t" />
      <Alert tag={Link} to="/" color="danger" toggle={() => {}} />
      <Alert color={null} fade={false} onExited={() => {}} />
      <Toast fade={false} translucent unmountOnExit={false} />
      <Collapse onEntered={(node) => void node.scrollHeight} />
      <UncontrolledAlert tag={Link} to="/" />
      <Toast tag={Link} to="/" isOpen />
      <ToastBody tag={Link} to="/" />
      <DialogBody tag={Link} to="/" />
      <DialogFooter tag={Link} to="/" />
      <DrawerBody tag={Link} to="/" />
      <DrawerFooter tag="footer" />
      <Accordion tag={Link} to="/" open="1" toggle={() => {}} />
      <UncontrolledAccordion tag={Link} to="/" defaultOpen="1" />
      <Accordion open="1" toggle={() => {}} size="sm" gap color="primary" />
      <AccordionItem targetId="1" name="group" />
      <AccordionHeader icon={false} />
      <AccordionBody tag={Link} to="/" />
      <AccordionBody tag="section" />
      <TabContent tag={Link} to="/" activeTab="1" />
      <TabPane tag={Link} to="/" tabId="1" />
      <DialogHeader tag="h1" wrapTag="header" toggle={() => {}} />
      <DrawerHeader tag="h1" toggle={() => {}} />
      <ToastHeader icon="primary" tag="span" />
      <Dialog isOpen animation="slide-up" fullscreen="md" aria-label="m" />
      <Drawer
        isOpen
        direction="fullscreen"
        responsive="lg"
        sheet
        data-testid="o"
      />
    </>
  );
}

export const bad = (
  <>
    {/* @ts-expect-error `to` is required by Link */}
    <Fade tag={Link} />
    {/* @ts-expect-error typo on Link prop */}
    <Collapse tag={Link} too="/" />
    {/* @ts-expect-error unknown prop */}
    <Collapse isopen />
    {/* @ts-expect-error typo on Link prop */}
    <Alert tag={Link} too="/" />
    {/* @ts-expect-error unknown prop */}
    <Alert colour="danger" />
    {/* @ts-expect-error -- `transition` was removed */}
    <Alert transition={{ timeout: 10 }} />
    {/* @ts-expect-error -- `navbar` was removed */}
    <Collapse navbar />
    {/* @ts-expect-error -- `transition` was removed */}
    <Toast transition={{}} />
    {/* @ts-expect-error `to` is required by Link */}
    <Toast tag={Link} />
    {/* @ts-expect-error typo on Link prop */}
    <DialogBody tag={Link} too="/" />
    {/* @ts-expect-error `toggle` is required */}
    <Accordion open="1" />
    {/* @ts-expect-error `targetId` is required */}
    <AccordionItem />
    {/* @ts-expect-error not polymorphic */}
    <AccordionItem tag="div" targetId="1" />
    {/* @ts-expect-error `targetId` moved to AccordionItem */}
    <AccordionHeader targetId="1" />
    {/* @ts-expect-error unknown size */}
    <Accordion open="1" toggle={() => {}} size="lg" />
    {/* @ts-expect-error typo on Link prop */}
    <TabPane tag={Link} too="/" />
    {/* @ts-expect-error unknown prop */}
    <Dialog isopen />
    {/* @ts-expect-error unknown prop */}
    <Drawer directon="end" />
    {/* @ts-expect-error not a drawer direction */}
    <Drawer direction="left" />
    {/* @ts-expect-error not a dialog animation */}
    <Dialog animation="zoom" />
    {/* @ts-expect-error removed: dialogs are always centered */}
    <Dialog centered />
    {/* @ts-expect-error typo on Link prop */}
    <DrawerFooter tag={Link} too="/" />
    {/* @ts-expect-error unknown prop */}
    <DialogHeader closeAriaLabl="x" />
    {/* @ts-expect-error `accordionId` removed (item owns `targetId`) */}
    <AccordionBody accordionId="1" />
  </>
);

export { Ok };

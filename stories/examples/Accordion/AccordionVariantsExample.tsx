import {
  UncontrolledAccordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex flex-column gap-5">
      <UncontrolledAccordion defaultOpen="1" size="sm">
        <AccordionItem targetId="1">
          <AccordionHeader>Small accordion</AccordionHeader>
          <AccordionBody>
            <code>size=&quot;sm&quot;</code> tightens the padding.
          </AccordionBody>
        </AccordionItem>
        <AccordionItem targetId="2">
          <AccordionHeader>Second item</AccordionHeader>
          <AccordionBody>Second body.</AccordionBody>
        </AccordionItem>
      </UncontrolledAccordion>
      <UncontrolledAccordion defaultOpen="1" gap color="primary">
        <AccordionItem targetId="1">
          <AccordionHeader>Gap + theme color</AccordionHeader>
          <AccordionBody>
            <code>gap</code> separates the items; <code>color</code> adds a{' '}
            <code>.theme-*</code> class.
          </AccordionBody>
        </AccordionItem>
        <AccordionItem targetId="2">
          <AccordionHeader icon={false}>No icon</AccordionHeader>
          <AccordionBody>
            <code>icon=&#123;false&#125;</code> drops the chevron.
          </AccordionBody>
        </AccordionItem>
      </UncontrolledAccordion>
    </div>
  );
}

export default Example;

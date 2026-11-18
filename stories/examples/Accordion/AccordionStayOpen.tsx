import {
  UncontrolledAccordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <UncontrolledAccordion defaultOpen={['1', '2']} stayOpen>
      <AccordionItem targetId="1">
        <AccordionHeader>Accordion Item 1</AccordionHeader>
        <AccordionBody>
          <strong>This is the first item&#39;s accordion body.</strong>
          You can modify any of this with custom CSS or overriding our default
          variables. It&#39;s also worth noting that just about any HTML can go
          within the <code>.accordion-body</code>.
        </AccordionBody>
      </AccordionItem>
      <AccordionItem targetId="2">
        <AccordionHeader>Accordion Item 2</AccordionHeader>
        <AccordionBody>
          <strong>This is the second item&#39;s accordion body.</strong>
          You can modify any of this with custom CSS or overriding our default
          variables. It&#39;s also worth noting that just about any HTML can go
          within the <code>.accordion-body</code>.
        </AccordionBody>
      </AccordionItem>
      <AccordionItem targetId="3">
        <AccordionHeader>Accordion Item 3</AccordionHeader>
        <AccordionBody>
          <strong>This is the third item&#39;s accordion body.</strong>
          You can modify any of this with custom CSS or overriding our default
          variables. It&#39;s also worth noting that just about any HTML can go
          within the <code>.accordion-body</code>.
        </AccordionBody>
      </AccordionItem>
    </UncontrolledAccordion>
  );
}

Example.parameters = {
  docs: {
    description: {
      story:
        'Add `stayOpen` to make accordion items stay open when another item is opened.',
    },
  },
};

export default Example;

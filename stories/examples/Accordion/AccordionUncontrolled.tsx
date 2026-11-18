import {
  UncontrolledAccordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <UncontrolledAccordion defaultOpen="1">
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

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Or if you hate messing with states, you can always use an `UncontrolledAccordion`',
    },
  },
};

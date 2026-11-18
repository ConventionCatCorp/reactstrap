import {
  Breadcrumb,
  BreadcrumbDivider,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      <Breadcrumb divider="/">
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Library</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem active>
          <BreadcrumbLink active>Data</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb divider={null}>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbDivider>›</BreadcrumbDivider>
        <BreadcrumbItem active>
          <BreadcrumbLink active>Data</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
    </>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Pass `divider` to put custom content in every divider, or `divider={null}` to place `BreadcrumbDivider`s yourself.',
    },
  },
};

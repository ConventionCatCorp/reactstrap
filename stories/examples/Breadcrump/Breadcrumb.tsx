import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      <Breadcrumb>
        <BreadcrumbItem active>
          <BreadcrumbLink active>Home</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem active>
          <BreadcrumbLink active>Library</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb>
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
    </>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`Breadcrumb` inserts an empty `.breadcrumb-divider` (a CSS chevron) between items. Wrap each label in a `BreadcrumbLink`; mark the current page with `active` on both the item (`aria-current`) and the link.',
    },
  },
};

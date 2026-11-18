import type { Meta } from '@storybook/react-vite';
import {
  Breadcrumb,
  BreadcrumbDivider,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  subcomponents: { BreadcrumbItem, BreadcrumbLink, BreadcrumbDivider },
  parameters: {
    docs: {
      description: {
        component: `
[Bootstrap Breadcrumb](https://getbootstrap.com/docs/6.0/components/breadcrumb/)

Indicate the current page’s location within a navigational hierarchy that automatically adds separators.
        `,
      },
    },
  },
} satisfies Meta<typeof Breadcrumb>;

export { default as Breadcrumb } from './examples/Breadcrump/Breadcrumb';
export { default as Dividers } from './examples/Breadcrump/NoList';

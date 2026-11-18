import type { Meta } from '@storybook/react-vite';
import { NavOverflow, NavOverflowItem } from '@conventioncatcorp/reactstrap';

export default {
  title: 'Components/NavOverflow',
  component: NavOverflow,
  subcomponents: { NavOverflowItem },
  parameters: {
    docs: {
      description: {
        component: `
Bootstrap 6 nav overflow: a \`Nav\` whose items move into a "More" menu when they don't fit. A
\`ResizeObserver\` on the \`.nav-overflow\` wrapper re-measures; each \`NavOverflowItem\` renders in the
nav (\`[data-bs-nav-overflow]\` hides it once overflowed) and as a menu item (a \`Submenu\` when it
has a \`menu\`) in the "More" menu. \`keep\` pins items, \`threshold\` keeps a minimum visible,
\`collapseBelow\` moves everything below a width or breakpoint.
        `,
      },
    },
  },
} satisfies Meta<typeof NavOverflow>;

export { default as NavOverflow } from './examples/NavOverflow/NavOverflow';
export { default as Options } from './examples/NavOverflow/Options';

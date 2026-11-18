import { UncontrolledCarousel } from '@conventioncatcorp/reactstrap';

const items = [
  {
    src: 'https://picsum.photos/id/123/1200/600',
    altText: 'Slide 1',
    caption: 'Slide 1',
    key: 1,
  },
  {
    src: 'https://picsum.photos/id/456/1200/600',
    altText: 'Slide 2',
    caption: 'Slide 2',
    key: 2,
  },
  {
    src: 'https://picsum.photos/id/678/1200/600',
    altText: 'Slide 3',
    caption: 'Slide 3',
    key: 3,
  },
];

function Example() {
  return <UncontrolledCarousel items={items} ends="stop" />;
}

Example.parameters = {
  docs: {
    description: {
      story:
        '`UncontrolledCarousel` keeps the active index itself. `ends="stop"` halts at the first/last slide and disables the controls there; pass `autoplay` to cycle (a play/pause button is added).',
    },
  },
};

export default Example;

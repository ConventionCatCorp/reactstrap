import { Chip } from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

const star = (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 1.5l2 4.2 4.5.6-3.3 3.1.8 4.5L8 11.8l-4 2.1.8-4.5L1.5 6.3 6 5.7z" />
  </svg>
);

function Example() {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex flex-wrap gap-2">
        <Chip>Neutral</Chip>
        {colors.map((color) => (
          <Chip key={color} color={color}>
            {color}
          </Chip>
        ))}
      </div>
      <div className="d-flex flex-wrap gap-2">
        <Chip icon={star}>With icon</Chip>
        <Chip>
          <img
            className="chip-img"
            src="https://i.pravatar.cc/40?img=5"
            alt=""
          />
          With image
        </Chip>
        <Chip tag="button" type="button" active>
          Active
        </Chip>
        <Chip disabled>Disabled</Chip>
      </div>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`color` adds a `.theme-*` class; `icon` renders in `span.chip-icon`, an `img.chip-img` child shows an image. `active` and `disabled` add the matching classes.',
    },
  },
};

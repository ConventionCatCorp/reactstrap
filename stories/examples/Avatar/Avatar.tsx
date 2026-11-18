import { Avatar } from '@conventioncatcorp/reactstrap';
import { colors } from '../options';

function Example() {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex align-items-center gap-2">
        <Avatar size="xs">XS</Avatar>
        <Avatar size="sm">SM</Avatar>
        <Avatar>MD</Avatar>
        <Avatar size="lg">LG</Avatar>
        <Avatar size="xl">XL</Avatar>
      </div>
      <div className="d-flex flex-wrap gap-2">
        {colors.map((color) => (
          <Avatar key={color} color={color}>
            {color.slice(0, 2)}
          </Avatar>
        ))}
      </div>
      <div className="d-flex flex-wrap gap-2">
        {colors.map((color) => (
          <Avatar key={color} color={color} subtle>
            {color.slice(0, 2)}
          </Avatar>
        ))}
      </div>
      <div className="d-flex gap-2">
        <Avatar src="https://i.pravatar.cc/80?img=12" alt="User" />
        <Avatar src="/does-not-exist.png" alt="Broken" color="secondary">
          FB
        </Avatar>
      </div>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`size` is `xs`, `sm`, `lg` or `xl`; `color` adds a `.theme-*` class and `subtle` the subtle look. With `src`, an `img.avatar-img` renders; if it fails to load, the children are shown instead.',
    },
  },
};

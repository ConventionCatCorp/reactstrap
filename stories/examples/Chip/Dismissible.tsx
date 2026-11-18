import { useState } from 'react';
import { Button, Chip } from '@conventioncatcorp/reactstrap';

const initial = ['React', 'TypeScript', 'Bootstrap'];

function Example() {
  const [tags, setTags] = useState(initial);
  return (
    <div className="d-flex flex-wrap align-items-center gap-2">
      {tags.map((tag) => (
        <Chip
          key={tag}
          color="primary"
          onDismiss={() => setTags((t) => t.filter((x) => x !== tag))}
          dismissLabel={`Remove ${tag}`}
        >
          {tag}
        </Chip>
      ))}
      {tags.length < initial.length && (
        <Button size="sm" variant="link" onClick={() => setTags(initial)}>
          Reset
        </Button>
      )}
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`onDismiss` renders a `button.chip-dismiss`; label it with `dismissLabel` (default `Remove`) and replace the icon with `dismissIcon`.',
    },
  },
};

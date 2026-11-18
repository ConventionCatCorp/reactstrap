import { Avatar, AvatarStack } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="d-flex flex-column gap-3">
      <AvatarStack>
        <Avatar color="primary">AB</Avatar>
        <Avatar color="success">CD</Avatar>
        <Avatar color="danger">EF</Avatar>
        <Avatar subtle>+3</Avatar>
      </AvatarStack>
      <AvatarStack size="sm">
        <Avatar color="info">GH</Avatar>
        <Avatar color="warning">IJ</Avatar>
        <Avatar color="accent">KL</Avatar>
      </AvatarStack>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`AvatarStack` overlaps its avatars; `size` sizes all of them (`.avatar-stack-*`).',
    },
  },
};

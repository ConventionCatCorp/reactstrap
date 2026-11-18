import { useId, useState } from 'react';
import { Input, Label, PasswordStrength } from '@conventioncatcorp/reactstrap';

function Example() {
  const id = useId();
  const [password, setPassword] = useState('');
  return (
    <div style={{ maxWidth: 360 }}>
      <Label htmlFor={id}>Password</Label>
      <Input
        id={id}
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.currentTarget.value)}
      />
      <PasswordStrength value={password} />
      <PasswordStrength value={password} variant="bar" showText={false} />
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        'Segments (default) or `variant="bar"`. The `span.strength-text` label is an `aria-live` region; hide it with `showText={false}` or relabel levels with `messages`.',
    },
  },
};

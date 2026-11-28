import { useState } from 'react';
import { OtpInput } from '@conventioncatcorp/reactstrap';

function Example() {
  const [code, setCode] = useState('');
  const [completed, setCompleted] = useState<string | null>(null);
  return (
    <div className="d-flex flex-column gap-2">
      <OtpInput
        aria-label="Verification code"
        value={code}
        onChange={(value) => {
          setCode(value);
          setCompleted(null);
        }}
        onComplete={setCompleted}
        valid={completed !== null}
      />
      <small>
        Value: <code>{code || '—'}</code>
        {completed && ` (complete: ${completed})`}
      </small>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`value`/`onChange` receive the sanitized string; `onComplete` fires when an edit fills every slot with a new code.',
    },
  },
};

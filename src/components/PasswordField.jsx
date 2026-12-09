import { useState } from 'react';
import FormField from './FormField';

// FormField with a Show / Hide toggle. Visibility is local UI state, not Redux.
export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password">
      <FormField {...props} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className="password__toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

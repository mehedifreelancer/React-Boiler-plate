// Label + input + error message. Works for any <input> type and for <textarea>.
export default function FormField({ label, name, error, as = 'input', hint, className = '', ...inputProps }) {
  const Control = as;
  const id = `field-${name}`;
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <Control
        id={id}
        name={name}
        className="field__control"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {error ? (
        <span id={`${id}-error`} className="field__error">
          {error}
        </span>
      ) : (
        hint && <span className="field__hint">{hint}</span>
      )}
    </div>
  );
}

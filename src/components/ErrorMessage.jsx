export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error" role="alert">
      <p>⚠ {message || 'Something went wrong.'}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

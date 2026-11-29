export default function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{Array.isArray(error) ? error[0] : error}</small>}
    </label>
  );
}

export default function Field({ label, hint, error, required, children, htmlFor }) {
  return (
    <div className={`ui-field ${error ? 'ui-field-error' : ''}`}>
      {label && (
        <label htmlFor={htmlFor}>
          {label}
          {required && <span className="ui-field-req" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="ui-field-hint">{hint}</p>}
      {error && <p className="ui-field-error-msg" role="alert">{error}</p>}
    </div>
  )
}
export default function Button({ variant = 'primary', size = 'md', loading = false, className = '', children, disabled, ...props }) {
  const cls = ['ui-btn', `ui-btn-${variant}`, `ui-btn-${size}`, className].filter(Boolean).join(' ')
  return (
    <button className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <span className="ui-btn-spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}
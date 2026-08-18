export default function Alert({ tone = 'error', title, children, action, className = '' }) {
  const cls = ['ui-alert', `ui-alert-${tone}`, className].filter(Boolean).join(' ')
  return (
    <div className={cls} role={tone === 'error' ? 'alert' : 'status'}>
      <div className="ui-alert-body">
        {title && <strong className="ui-alert-title">{title}</strong>}
        {children && <p>{children}</p>}
      </div>
      {action && <div className="ui-alert-action">{action}</div>}
    </div>
  )
}
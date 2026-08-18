export default function Card({ variant = 'default', className = '', children, interactive = false, ...props }) {
  const cls = ['ui-card', `ui-card-${variant}`, interactive ? 'ui-card-interactive' : '', className].filter(Boolean).join(' ')
  return (
    <div className={cls} {...props}>
      {children}
    </div>
  )
}
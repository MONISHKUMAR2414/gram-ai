export default function Badge({ tone = 'neutral', className = '', children }) {
  const cls = ['ui-badge', `ui-badge-${tone}`, className].filter(Boolean).join(' ')
  return <span className={cls}>{children}</span>
}
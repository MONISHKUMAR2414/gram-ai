import { FileText } from 'lucide-react'

export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="ui-empty-state">
      <div className="ui-empty-icon" role="img" aria-hidden="true">
        {icon || <FileText size={32} />}
      </div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="ui-empty-action">{action}</div>}
    </div>
  )
}
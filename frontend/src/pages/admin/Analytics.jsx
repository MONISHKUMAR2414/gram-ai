import { useEffect, useState } from 'react'
import { ChartColumn, Bot, Users, Timer, MessageSquare } from 'lucide-react'
import { api } from '../../api/client'
import Alert from '../../components/ui/Alert.jsx'

export default function Analytics() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.admin.analytics().then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="docs-page"><Alert tone="error">{error}</Alert></div>
  if (!data) return <div className="docs-page"><div className="typing">Loading analytics...</div></div>

  const days = [...data.daily_questions].reverse()
  const max = Math.max(1, ...days.map((d) => d.count))
  const avgLatency = data.avg_response_ms ? (data.avg_response_ms / 1000).toFixed(2) : '—'
  const languages = Object.entries(data.language_usage || {})

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Analytics</h1>
          <p className="sub">Usage trends across the platform</p>
        </div>
      </header>

      <div className="stat-grid">
        <div className="stat-card card-teal"><div className="stat-icon"><Bot size={28} /></div><div className="stat-value">{data.total_questions}</div><div className="stat-label">Total Questions</div></div>
        <div className="stat-card card-orange"><div className="stat-icon"><Users size={28} /></div><div className="stat-value">{data.active_users}</div><div className="stat-label">Active Users</div></div>
        <div className="stat-card card-gold"><div className="stat-icon"><Timer size={28} /></div><div className="stat-value">{avgLatency}s</div><div className="stat-label">Avg Response</div></div>
      </div>

      <div className="dash-panel">
        <h3><ChartColumn size={16} /> Questions per Day (last {days.length} days)</h3>
        <div className="chart">
          {days.map((d) => (
            <div key={d.date} className="chart-col">
              <div className="chart-bar" style={{ height: `${Math.max(4, (d.count / max) * 120)}px` }} title={`${d.count} questions`}></div>
              <span className="chart-label">{new Date(d.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-panel">
          <h3>Topics</h3>
          {data.topics.length === 0 && <div className="typing">No data</div>}
          {data.topics.map((t) => (
            <div className="topic-row" key={t.topic}>
              <span className="topic-name">{t.topic}</span>
              <div className="topic-bar"><div style={{ width: `${Math.min(100, t.percentage)}%` }}></div></div>
              <span className="topic-count">{t.percentage.toFixed(0)}%</span>
            </div>
          ))}
        </div>
        <div className="dash-panel">
          <h3>Language Usage</h3>
          {languages.length === 0 && <div className="typing">No data</div>}
          {languages.map(([lang, count]) => (
            <div className="info-row" key={lang}>
              <span><MessageSquare size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} /> {lang}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
import { useEffect, useState } from 'react'
import { Star, ThumbsUp, ThumbsDown } from 'lucide-react'
import { api } from '../../api/client'
import Alert from '../../components/ui/Alert.jsx'

export default function Feedback() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.admin.feedback().then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="docs-page"><Alert tone="error">{error}</Alert></div>
  if (!data) return <div className="docs-page"><div className="typing">Loading feedback...</div></div>

  const { stats } = data

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Feedback</h1>
          <p className="sub">How users rate GramAI's answers</p>
        </div>
      </header>

      <div className="fb-summary">
        <div className="fb-total">
          <div className="fb-total-num">{stats.total}</div>
          <div className="stat-label">Total feedback</div>
        </div>
        <div className="fb-gauge">
          <div className="fb-gauge-bar">
            <div className="fb-helpful" style={{ width: `${stats.helpful_pct}%` }}></div>
          </div>
          <div className="fb-legend">
            <span><ThumbsUp size={14} style={{ verticalAlign: 'middle' }} /> Helpful {stats.helpful_pct.toFixed(0)}%</span>
            <span><ThumbsDown size={14} style={{ verticalAlign: 'middle' }} /> Not helpful {stats.not_helpful_pct.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <div className="fb-list">
        {data.items.length === 0 && <div className="empty-state"><span className="farm-emoji"><Star size={32} /></span><h2>No feedback yet</h2><p>Feedback will appear once users rate answers.</p></div>}
        {data.items.map((f) => (
          <div key={f.message_id} className={`fb-item ${f.rating}`}>
            <div className="fb-head">
              <span className={`badge fb-badge ${f.rating}`}>{f.rating === 'helpful' ? <><ThumbsUp size={12} style={{ verticalAlign: 'middle' }} /> Helpful</> : <><ThumbsDown size={12} style={{ verticalAlign: 'middle' }} /> Not Helpful</>}</span>
              <span className="fb-time">{new Date(f.created_at).toLocaleString()}</span>
            </div>
            {f.question && <div className="fb-question"><strong>Q:</strong> {f.question}</div>}
            <div className="fb-answer"><strong>A:</strong> {f.answer}</div>
            {f.reason && <div className="fb-reason"><strong>Reason:</strong> {f.reason}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
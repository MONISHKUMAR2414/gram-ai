import { useEffect, useState } from 'react'
import { MessageSquare, User } from 'lucide-react'
import { api } from '../../api/client'
import Alert from '../../components/ui/Alert.jsx'

export default function Conversations() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    api.admin.conversations().then((res) => {
      setData(res)
      if (res.recent_questions.length) setSelected(res.recent_questions[0])
    }).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="docs-page"><Alert tone="error">{error}</Alert></div>
  if (!data) return <div className="docs-page"><div className="typing">Loading conversations...</div></div>

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Conversation Monitoring</h1>
          <p className="sub">Recent questions across all users ({data.total_conversations} conversations, {data.total_messages} messages)</p>
        </div>
      </header>

      {data.recent_questions.length === 0 ? (
        <div className="empty-state"><span className="farm-emoji"><MessageSquare size={32} /></span><h2>No conversations yet</h2></div>
      ) : (
        <div className="kb-layout">
          <aside className="kb-doclist">
            {data.recent_questions.map((q) => (
              <button key={q.id} className={`kb-doc ${selected?.id === q.id ? 'active' : ''}`} onClick={() => setSelected(q)}>
                <span className="kb-doc-title">{q.question.slice(0, 60)}{q.question.length > 60 ? '…' : ''}</span>
                <span className="kb-doc-count">{new Date(q.created_at).toLocaleString()}</span>
              </button>
            ))}
          </aside>

          <section className="kb-chunks">
            {!selected && <div className="empty-state"><span className="farm-emoji"><MessageSquare size={32} /></span><h2>Select a question</h2></div>}
            {selected && (
              <div className="convo-detail">
                <div className="fb-item">
                  <div className="fb-head">
                    <span className="badge status-completed">Question</span>
                    <span className="fb-time">{new Date(selected.created_at).toLocaleString()} · <User size={12} style={{ verticalAlign: 'middle' }} /> {selected.username}</span>
                  </div>
                  <div className="fb-question"><strong>Q:</strong> {selected.question}</div>
                  {selected.answer && (
                    <>
                      <div className="fb-answer"><strong>A:</strong> {selected.answer}</div>
                      {selected.latency_ms && <div className="fb-reason"><strong>Latency:</strong> {(selected.latency_ms / 1000).toFixed(2)}s</div>}
                    </>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
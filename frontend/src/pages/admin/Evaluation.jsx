import { useEffect, useState } from 'react'
import { FlaskConical, RotateCcw, Check, X } from 'lucide-react'
import { api } from '../../api/client'
import Alert from '../../components/ui/Alert.jsx'

export default function Evaluation() {
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  function load() {
    setLoading(true)
    api.admin.evaluation().then(setReport).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }

  useEffect(load, [])

  if (error) return <div className="docs-page"><Alert tone="error">{error}</Alert></div>
  if (!report) return <div className="docs-page"><div className="typing">Running evaluation...</div></div>

  const s = report.summary
  const metrics = [
    { label: 'Retrieval Accuracy (hit rate)', value: s.hit_rate, pct: s.hit_rate * 100 },
    { label: 'Answer Relevance (precision@k)', value: s.precision_at_k, pct: s.precision_at_k * 100 },
    { label: 'Recall@k', value: s.recall_at_k, pct: s.recall_at_k * 100 },
    { label: 'MRR', value: s.mrr, pct: s.mrr * 100 },
    { label: 'NDCG@k', value: s.ndcg_at_k, pct: s.ndcg_at_k * 100 },
    { label: 'Context Precision', value: s.context_found_rate, pct: s.context_found_rate * 100 },
    { label: 'Domain Accuracy', value: s.domain_accuracy, pct: s.domain_accuracy * 100 },
  ]

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>RAG Evaluation</h1>
          <p className="sub">Benchmark of retrieval + routing quality on {report.dataset_size} test questions</p>
        </div>
        <button className="secondary" onClick={load} disabled={loading}><RotateCcw size={14} /> Re-run</button>
      </header>

      <div className="metric-grid">
        {metrics.map((m) => (
          <div key={m.label} className="metric-card">
            <div className="metric-value">{m.value.toFixed(3)}</div>
            <div className="metric-bar"><div style={{ width: `${m.pct}%` }}></div></div>
            <div className="metric-label">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table className="doc-table eval-table">
          <thead>
            <tr>
              <th>Question</th>
              <th>Expected</th>
              <th>Predicted</th>
              <th>Domain ✓</th>
              <th>Context ✓</th>
              <th>hit</th>
              <th>p@k</th>
              <th>MRR</th>
            </tr>
          </thead>
          <tbody>
            {report.items.map((it, i) => (
              <tr key={i}>
                <td className="doc-name">{it.question}</td>
                <td><span className="badge">{it.expected_domain}</span></td>
                <td><span className={`badge ${it.domain_correct ? 'status-completed' : 'status-failed'}`}>{it.predicted_domain}</span></td>
                <td>{it.domain_correct ? <Check size={16} color="var(--color-success-700)" /> : <X size={16} color="var(--color-danger-600)" />}</td>
                <td>{it.context_found ? <Check size={16} color="var(--color-success-700)" /> : <X size={16} color="var(--color-danger-600)" />}</td>
                <td>{it.hit_rate.toFixed(2)}</td>
                <td>{it.precision_at_k.toFixed(2)}</td>
                <td>{it.mrr.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
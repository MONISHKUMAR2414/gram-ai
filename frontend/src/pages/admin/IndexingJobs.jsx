import { useEffect, useState } from 'react'
import { RefreshCw, FileText, CheckCircle2, XCircle, Settings, Clock, RotateCcw } from 'lucide-react'
import { api } from '../../api/client'
import Button from '../../components/ui/Button.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Badge from '../../components/ui/Badge.jsx'

export default function IndexingJobs() {
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')
  const [retrying, setRetrying] = useState(null)

  function load() {
    api.admin.indexJobs().then(setJobs).catch((e) => setError(e.message))
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 4000)
    return () => clearInterval(t)
  }, [])

  async function retry(id) {
    setRetrying(id)
    try { await api.admin.retryJob(id); load() } catch (e) { setError(e.message) } finally { setRetrying(null) }
  }

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Indexing Jobs</h1>
          <p className="sub">Live status of document processing (auto-refreshes)</p>
        </div>
      </header>

      {error && <Alert tone="error">{error}</Alert>}

      {jobs.length === 0 ? (
        <div className="empty-state"><span className="farm-emoji"><RefreshCw size={32} /></span><h2>No jobs yet</h2></div>
      ) : (
        <div className="job-list">
          {jobs.map((j) => (
            <div key={j.id} className="job-card">
              <div className="job-head">
                <div className="job-name"><FileText size={14} style={{ verticalAlign: 'middle' }} /> {j.filename}</div>
                <Badge tone="neutral">{j.status}</Badge>
              </div>
              <div className="progress-bar big">
                <div style={{ width: `${j.progress}%` }}></div>
              </div>
              <div className="job-foot">
                <span className="job-stage">
                  {j.status === 'completed' ? <><CheckCircle2 size={14} style={{ verticalAlign: 'middle' }} /> Completed</> :
                   j.status === 'failed' ? <><XCircle size={14} style={{ verticalAlign: 'middle' }} /> Failed</> :
                   j.stage ? <><Settings size={14} style={{ verticalAlign: 'middle' }} /> {j.stage}...</> : <><Clock size={14} style={{ verticalAlign: 'middle' }} /> Queued</>} · {j.progress}%
                </span>
                <span className="job-chunks">{j.chunk_count} chunks</span>
              </div>
              {j.error_message && <div className="error job-error">{j.error_message}</div>}
              {j.status === 'failed' && (
                <Button variant="secondary" size="sm" disabled={retrying === j.id} onClick={() => retry(j.id)}>
                  {retrying === j.id ? 'Retrying...' : <><RotateCcw size={14} /> Retry</>}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
import { useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import { api } from '../../api/client'
import Button from '../../components/ui/Button.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Badge from '../../components/ui/Badge.jsx'

export default function RagTester() {
  const [query, setQuery] = useState('')
  const [topK, setTopK] = useState(10)
  const [result, setResult] = useState(null)
  const [answer, setAnswer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  async function test() {
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    setAnswer(null)
    try {
      const res = await api.admin.ragTest({ query, top_k: topK })
      setResult(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function generateAnswer() {
    setGenerating(true)
    setError('')
    try {
      const res = await api.chat({ message: query })
      setAnswer(res.answer)
    } catch (e) {
      setError(e.message)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>RAG Retrieval Tester</h1>
          <p className="sub">Test what the retriever finds before the LLM sees it</p>
        </div>
      </header>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="tester-box">
        <input
          placeholder="Enter a question... e.g. Who is eligible for PM Kisan?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && test()}
        />
        <div className="tester-controls">
          <label>Top K: <select value={topK} onChange={(e) => setTopK(Number(e.target.value))}>
            {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}
          </select></label>
          <Button onClick={test} disabled={loading || !query.trim()} loading={loading}>
            {loading ? 'Searching...' : 'Test Retrieval'}
          </Button>
        </div>
      </div>

      {result && (
        <>
          <div className="rag-steps">
            <span>Query</span> → <span>Embedding</span> → <span>Vector Search</span> → <span>Top {result.total}</span>
          </div>
          <div className="retrieval-results">
            {result.results.map((r) => (
              <div key={r.chunk_id} className="retrieval-item">
                <div className="retrieval-head">
                  <span className="retrieval-rank">#{r.rank}</span>
                  <Badge tone={r.score >= 0.5 ? 'success' : r.score >= 0.3 ? 'warning' : 'danger'}>
                    Score: {r.score.toFixed(3)}
                  </Badge>
                  <span className="retrieval-doc">doc-{r.document_id.slice(0, 8)}</span>
                </div>
                <p className="retrieval-content">{r.content}</p>
              </div>
            ))}
          </div>
          <Button variant="secondary" onClick={generateAnswer} disabled={generating} loading={generating}>
            {generating ? 'Generating...' : <><Sparkles size={14} /> Generate Answer</>}
          </Button>
          {answer && (
            <div className="answer-box">
              <h3>Generated Answer</h3>
              <p>{answer}</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
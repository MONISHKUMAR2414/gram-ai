import { useEffect, useState } from 'react'
import { BookOpen } from 'lucide-react'
import { api } from '../../api/client'
import Alert from '../../components/ui/Alert.jsx'

export default function KnowledgeBase() {
  const [docs, setDocs] = useState([])
  const [selected, setSelected] = useState(null)
  const [chunks, setChunks] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.admin.documents().then((res) => setDocs(res.documents)).catch((e) => setError(e.message))
  }, [])

  async function selectDoc(d) {
    setSelected(d)
    setChunks([])
    try {
      const res = await api.admin.documentChunks(d.id)
      setChunks(res)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Knowledge Base Explorer</h1>
          <p className="sub">Inspect the actual text chunks stored for each document</p>
        </div>
      </header>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="kb-layout">
        <aside className="kb-doclist">
          {docs.map((d) => (
            <button key={d.id} className={`kb-doc ${selected?.id === d.id ? 'active' : ''}`} onClick={() => selectDoc(d)}>
              <span className="kb-doc-title">{d.title}</span>
              <span className="kb-doc-count">{d.chunk_count} chunks</span>
            </button>
          ))}
        </aside>

        <section className="kb-chunks">
          {!selected && <div className="empty-state"><span className="farm-emoji"><BookOpen size={32} /></span><h2>Select a document</h2></div>}
          {selected && chunks.length === 0 && <div className="typing">Loading chunks...</div>}
          {chunks.map((c) => (
            <div key={c.id} className="chunk-card">
              <div className="chunk-head">
                <span className="chunk-num">Chunk #{c.chunk_index}</span>
                <span className="chunk-page">{c.page_number ? `Page: ${c.page_number}` : 'Page: —'}</span>
              </div>
              <p className="chunk-content">{c.content}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
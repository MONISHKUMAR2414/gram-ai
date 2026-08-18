import { useEffect, useRef, useState } from 'react'
import { Sprout, FileText, Settings, Trash2 } from 'lucide-react'
import { api } from '../api/client'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'

export default function Documents() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [processingId, setProcessingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const fileRef = useRef(null)

  function load() {
    setLoading(true)
    api.documents().then((res) => setDocs(res.documents)).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  async function handleUpload(files) {
    const file = files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      await api.uploadDocument(file)
      load()
      if (fileRef.current) fileRef.current.value = ''
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  async function process(id) {
    setProcessingId(id)
    setError('')
    try {
      await api.processDocument(id)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessingId(null)
    }
  }

  async function remove(id) {
    setError('')
    try {
      await api.deleteDocument(id)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setPendingDelete(null)
    }
  }

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Documents</h1>
          <p className="sub">Upload PDFs and process them to make them searchable in chat</p>
        </div>
        <div className="upload-zone">
          <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => handleUpload(e.target.files)} />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading} loading={uploading}>
            {uploading ? 'Uploading...' : <><Sprout size={14} /> Upload PDF</>}
          </Button>
        </div>
      </header>

      {error && <Alert tone="error">{error}</Alert>}

      {loading ? (
        <div className="typing">Loading documents...</div>
      ) : docs.length === 0 ? (
        <div className="empty-state">
          <span className="farm-emoji"><FileText size={32} /></span>
          <h2>No documents yet</h2>
          <p>Upload a PDF to make it searchable via the chat.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="doc-table">
            <thead>
              <tr>
                <th>Filename</th>
                <th>Status</th>
                <th>Pages</th>
                <th>Chunks</th>
                <th>Size</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id}>
                  <td title={d.original_filename}>{d.filename}</td>
                  <td>
                    <span className={`badge status-${d.status}`}>{d.status}</span>
                    {d.error_message && <div className="doc-error">{d.error_message}</div>}
                  </td>
                  <td>{d.page_count}</td>
                  <td>{d.chunk_count}</td>
                  <td>{(d.file_size / 1024 / 1024).toFixed(2)} MB</td>
                  <td className="actions">
                    <Button variant="secondary" size="sm" disabled={processingId === d.id} onClick={() => process(d.id)}>
                      {processingId === d.id ? 'Processing...' : <><Settings size={14} /> Process</>}
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setPendingDelete(d.id)}><Trash2 size={14} /> Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete document?"
        message="This will permanently remove the document and its vectors. This cannot be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => remove(pendingDelete)}
      />
    </div>
  )
}
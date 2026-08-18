import { useEffect, useRef, useState } from 'react'
import { FileText, Search, RefreshCw, Download, Trash2, Plus, Check, Upload } from 'lucide-react'
import { api } from '../../api/client'
import Modal from '../../components/ui/Modal.jsx'
import Button from '../../components/ui/Button.jsx'
import Field from '../../components/ui/Field.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Badge from '../../components/ui/Badge.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'

const CATEGORIES = ['', 'government', 'agriculture', 'healthcare', 'education', 'other']
const STATUSES = ['', 'pending', 'processing', 'completed', 'failed']
const LANGUAGES = ['English', 'Tamil', 'Hindi', 'Kannada', 'Telugu', 'Malayalam', 'Bengali']

export default function AdminDocuments() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ q: '', category: '', status: '' })
  const [showUpload, setShowUpload] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [processingId, setProcessingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const fileRef = useRef(null)

  function load() {
    setLoading(true)
    api.admin.documents(filters).then((res) => setDocs(res.documents)).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [filters.q, filters.category, filters.status])

  async function process(id) {
    setProcessingId(id)
    setError('')
    try { await api.admin.processDocument(id); load() } catch (e) { setError(e.message) } finally { setProcessingId(null) }
  }

  async function remove(id) {
    setError('')
    try { await api.admin.deleteDocument(id); load() } catch (e) { setError(e.message) } finally { setPendingDelete(null) }
  }

  function download(id) {
    const token = localStorage.getItem('token')
    fetch(api.admin.downloadDocument(id), { headers: { Authorization: `Bearer ${token}` } }).then((r) => {
      if (!r.ok) throw new Error('Download failed')
      return r.blob()
    }).then((blob) => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'document.pdf'
      a.click()
      URL.revokeObjectURL(url)
    }).catch((e) => setError(e.message))
  }

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Document Management</h1>
          <p className="sub">Upload, search, process and manage knowledge documents</p>
        </div>
        <Button variant="primary" onClick={() => setShowUpload(true)}><Plus size={16} /> Upload Document</Button>
      </header>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="filter-bar">
        <div className="search-wrap">
          <Search size={16} className="search-icon" />
          <input placeholder="Search documents..." value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        </div>
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c ? c[0].toUpperCase() + c.slice(1) : 'All Categories'}</option>)}
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          {STATUSES.map((s) => <option key={s} value={s}>{s ? s[0].toUpperCase() + s.slice(1) : 'All Status'}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="typing">Loading documents...</div>
      ) : docs.length === 0 ? (
        <div className="empty-state"><span className="farm-emoji"><FileText size={32} /></span><h2>No documents found</h2></div>
      ) : (
        <div className="table-wrap">
          <table className="doc-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Category</th>
                <th>Language</th>
                <th>Chunks</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div className="doc-name">{d.title}</div>
                    <div className="doc-meta">{d.original_filename} · {d.state || 'All India'} · {new Date(d.created_at).toLocaleDateString()}</div>
                  </td>
                  <td><span className={`badge cat-${d.category}`}>{d.category || '—'}</span></td>
                  <td>{d.language}</td>
                  <td>{d.chunk_count}</td>
                  <td><Badge tone="neutral">{d.status}</Badge></td>
                  <td>
                    {d.index_progress > 0 && d.status !== 'completed' ? (
                      <div className="progress-bar"><div style={{ width: `${d.index_progress}%` }}></div></div>
                    ) : d.status === 'completed' ? (
                      <span className="done"><Check size={14} style={{ verticalAlign: 'middle' }} /> Done</span>
                    ) : (
                      <span>—</span>
                    )}
                  </td>
                  <td className="actions">
                    <Button variant="secondary" size="sm" onClick={() => download(d.id)}><Download size={14} /> View</Button>
                    <Button variant="secondary" size="sm" disabled={processingId === d.id} onClick={() => process(d.id)}>
                      {processingId === d.id ? '…' : <><RefreshCw size={14} /> Re-index</>}
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setPendingDelete(d.id)}><Trash2 size={14} /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onUploaded={() => { setShowUpload(false); load() }}
          onError={setError}
        />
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

function UploadModal({ onClose, onUploaded, onError }) {
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [meta, setMeta] = useState({ title: '', category: 'government', language: 'English', state: '', source_url: '' })
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  function handleFile(f) {
    if (f) setFile(f)
  }

  async function submit() {
    if (!file) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      Object.entries(meta).forEach(([k, v]) => { if (v) form.append(k, v) })
      await api.admin.uploadDocument(form)
      onUploaded()
    } catch (e) {
      onError(e.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Upload Knowledge Document">
      <div
        className={`dropzone ${dragOver ? 'dragover' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
        onClick={() => fileRef.current?.click()}
      >
        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => handleFile(e.target.files[0])} />
        <div className="dz-icon"><Upload size={28} /></div>
        {file ? <p className="dz-file">{file.name}</p> : <p>Drag &amp; drop PDF here or <b>Browse Files</b></p>}
      </div>
      <div className="modal-form">
        <Field label="Title" htmlFor="upload-title">
          <input id="upload-title" value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} placeholder="PM Kisan Scheme" />
        </Field>
        <div className="field-row">
          <Field label="Category" htmlFor="upload-cat">
            <select id="upload-cat" value={meta.category} onChange={(e) => setMeta({ ...meta, category: e.target.value })}>
              {CATEGORIES.slice(1).map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
            </select>
          </Field>
          <Field label="Language" htmlFor="upload-lang">
            <select id="upload-lang" value={meta.language} onChange={(e) => setMeta({ ...meta, language: e.target.value })}>
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </Field>
        </div>
        <div className="field-row">
          <Field label="State" htmlFor="upload-state">
            <input id="upload-state" value={meta.state} onChange={(e) => setMeta({ ...meta, state: e.target.value })} placeholder="Tamil Nadu" />
          </Field>
        </div>
        <Field label="Source URL" htmlFor="upload-url">
          <input id="upload-url" value={meta.source_url} onChange={(e) => setMeta({ ...meta, source_url: e.target.value })} placeholder="https://..." />
        </Field>
        <Button variant="primary" size="lg" onClick={submit} disabled={uploading || !file} loading={uploading}>
          {uploading ? 'Uploading & Indexing...' : 'Upload & Index'}
        </Button>
      </div>
    </Modal>
  )
}
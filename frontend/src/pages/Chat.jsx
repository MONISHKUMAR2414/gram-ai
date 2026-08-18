import { useEffect, useRef, useState } from 'react'
import { Sprout, X, Trash2, Menu, User, ThumbsUp, ThumbsDown } from 'lucide-react'
import { api } from '../api/client'
import Button from '../components/ui/Button.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'

function renderAnswer(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>
    if (/^`[^`]+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>
    return part
  })
}

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [conversations, setConversations] = useState([])
  const [activeConvo, setActiveConvo] = useState(null)
  const [sending, setSending] = useState(false)
  const [loadingConvo, setLoadingConvo] = useState(false)
  const [error, setError] = useState('')
  const [convoOpen, setConvoOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    api.conversations().then((res) => setConversations(res.conversations)).catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  useEffect(() => {
    if (!convoOpen) return
    function onKey(e) {
      if (e.key === 'Escape') setConvoOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [convoOpen])

  async function openConversation(id) {
    setLoadingConvo(true)
    setActiveConvo(id)
    setError('')
    setConvoOpen(false)
    try {
      const res = await api.conversation(id)
      setMessages(res.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        sources: m.sources_json ? JSON.parse(m.sources_json) : [],
        feedback: m.feedback_rating || null,
        domain: m.domain || null,
        validation: m.validation || null,
      })))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingConvo(false)
    }
  }

  async function removeConversation(id) {
    try {
      await api.deleteConversation(id)
      setConversations((cs) => cs.filter((c) => c.id !== id))
      if (id === activeConvo) {
        setActiveConvo(null)
        setMessages([])
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setPendingDelete(null)
    }
  }

  async function sendFeedback(messageId, rating) {
    try {
      await api.feedback(messageId, { rating })
      setMessages((msgs) => msgs.map((m) => (m.id === messageId ? { ...m, feedback: rating } : m)))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSend(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending) return
    setError('')
    setSending(true)
    setInput('')
    setMessages((m) => [...m, { role: 'user', content: text, sources: [] }])

    try {
      const res = await api.chat({ message: text, conversation_id: activeConvo })
      setActiveConvo(res.conversation_id)
      setMessages((m) => [...m, {
        role: 'assistant',
        content: res.answer,
        sources: res.sources,
        id: res.message_id,
        feedback: null,
        domain: res.domain || null,
        validation: res.validation || null,
      }])
      const convos = await api.conversations()
      setConversations(convos.conversations)
    } catch (err) {
      setError(err.message)
      setMessages((m) => [...m, { role: 'assistant', content: `Error: ${err.message}`, sources: [] }])
    } finally {
      setSending(false)
    }
  }

  async function newConversation() {
    setActiveConvo(null)
    setMessages([])
    setError('')
    setConvoOpen(false)
    inputRef.current?.focus()
  }

  return (
    <div className="chat-wrap">
      <aside className={`convo-list ${convoOpen ? 'convo-open' : ''}`}>
        <div className="convo-header">
          <Button variant="primary" size="sm" onClick={newConversation}><Sprout size={14} /> New chat</Button>
          <button className="convo-close" aria-label="Close conversations" onClick={() => setConvoOpen(false)}><X size={18} /></button>
        </div>
        {conversations.length === 0 && <p className="convo-empty">No conversations yet</p>}
        {conversations.map((c) => (
          <div key={c.id} className={`convo-row ${c.id === activeConvo ? 'active' : ''}`}>
            <button
              className="convo-item"
              onClick={() => openConversation(c.id)}
            >
              {c.title}
            </button>
            <button
              className="convo-delete"
              aria-label={`Delete conversation ${c.title}`}
              onClick={() => setPendingDelete(c.id)}
            ><Trash2 size={15} /></button>
          </div>
        ))}
      </aside>

      <section className="chat-main">
        <button className="convo-toggle" onClick={() => setConvoOpen(true)} aria-label="Open conversations"><Menu size={16} /> History</button>
        {error && <div className="error chat-error">{error}</div>}
        <div className="messages" aria-live="polite">
          {messages.length === 0 && !loadingConvo && (
            <div className="empty-state">
              <span className="farm-emoji" aria-hidden="true"><Sprout size={34} /></span>
              <h2>Namaste! Ask GramAI</h2>
              <p>Ask about government schemes, farming advice, or health information.</p>
              <div className="suggestions">
                {['What is PM-KISAN and who is eligible?', 'How to protect crops from pests?', 'What are the symptoms of malaria?'].map((s) => (
                  <button key={s} className="suggestion" onClick={() => { setInput(s); inputRef.current?.focus(); }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {loadingConvo && <div className="typing">Loading conversation...</div>}
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              <div className="msg-avatar" aria-hidden="true">{m.role === 'user' ? <User size={18} /> : <Sprout size={18} />}</div>
               <div className="msg-body">
                <div className="msg-bubble">{m.role === 'assistant' ? renderAnswer(m.content) : m.content}</div>
                {m.role === 'assistant' && (m.domain || m.validation) && (
                  <div className="msg-meta">
                    {m.domain && <span className={`meta-badge domain domain-${m.domain}`}>{m.domain}</span>}
                    {m.validation && (
                      <span className={`meta-badge validation validation-${m.validation}`}>
                        {m.validation === 'verified' ? '✓ grounded' : m.validation === 'mock' ? '⚠ mock' : '⨉ unsupported'}
                      </span>
                    )}
                  </div>
                )}
                {m.sources?.length > 0 && (
                  <div className="sources">
                    {m.sources.map((s, j) => (
                      <details key={j}>
                        <summary>{s.citation} source · score {s.score?.toFixed?.(3) ?? s.score}</summary>
                        <p>{s.content}</p>
                      </details>
                    ))}
                  </div>
                )}
                {m.role === 'assistant' && m.id && (
                  <div className="feedback-row">
                    <span className="feedback-prompt">Was this helpful?</span>
                    <button
                      className={`fb-btn ${m.feedback === 'helpful' ? 'fb-selected' : ''}`}
                      aria-pressed={m.feedback === 'helpful'}
                      onClick={() => sendFeedback(m.id, 'helpful')}
                    ><ThumbsUp size={15} /></button>
                    <button
                      className={`fb-btn ${m.feedback === 'not_helpful' ? 'fb-selected' : ''}`}
                      aria-pressed={m.feedback === 'not_helpful'}
                      onClick={() => sendFeedback(m.id, 'not_helpful')}
                    ><ThumbsDown size={15} /></button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="msg assistant">
              <div className="msg-avatar" aria-hidden="true"><Sprout size={18} /></div>
              <div className="msg-body">
                <div className="typing"><span></span><span></span><span></span></div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form className="composer" onSubmit={handleSend}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about schemes, crops, health..."
            disabled={sending}
            aria-label="Message"
          />
          <Button type="submit" disabled={sending || !input.trim()} loading={sending}>
            {sending ? 'Sending...' : 'Send'}
          </Button>
        </form>
      </section>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete conversation?"
        message="This conversation and its messages will be permanently removed."
        confirmLabel="Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => removeConversation(pendingDelete)}
      />
    </div>
  )
}
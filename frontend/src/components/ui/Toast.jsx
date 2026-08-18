import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)
let toastSeq = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const dismiss = useCallback((id) => {
    setToasts((ts) => ts.filter((t) => t.id !== id))
    clearTimeout(timers.current[id])
    delete timers.current[id]
  }, [])

  const push = useCallback((message, tone = 'info', options = {}) => {
    const id = ++toastSeq
    setToasts((ts) => [...ts, { id, message, tone, ...options }])
    timers.current[id] = setTimeout(() => dismiss(id), options.duration ?? 4000)
    return id
  }, [dismiss])

  const success = useCallback((m, o) => push(m, 'success', o), [push])
  const error = useCallback((m, o) => push(m, 'error', o), [push])
  const info = useCallback((m, o) => push(m, 'info', o), [push])
  const warning = useCallback((m, o) => push(m, 'warning', o), [push])

  return (
    <ToastContext.Provider value={{ push, success, error, info, warning, dismiss }}>
      {children}
      <div className="ui-toast-region" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div key={t.id} className={`ui-toast ui-toast-${t.tone}`} role={t.tone === 'error' ? 'alert' : 'status'}>
            <span className="ui-toast-icon" aria-hidden="true">
              {t.tone === 'success' ? <CheckCircle2 size={18} /> : t.tone === 'error' ? <XCircle size={18} /> : t.tone === 'warning' ? <AlertTriangle size={18} /> : <Info size={18} />}
            </span>
            <span className="ui-toast-message">{t.message}</span>
            <button type="button" className="ui-toast-close" onClick={() => dismiss(t.id)} aria-label="Dismiss notification"><X size={16} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
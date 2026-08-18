const API_BASE = import.meta.env.VITE_API_BASE || '/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.dispatchEvent(new Event('auth-change'))
    throw new Error('Unauthorized')
  }

  if (!res.ok) {
    let detail = res.statusText
    try {
      const data = await res.json()
      detail = data.detail || detail
    } catch {
      // ignore
    }
    throw new Error(detail)
  }

  if (res.status === 204) return null
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) return res.json()
  return res.text()
}

export const api = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
  users: () => request('/auth/users'),

  chat: (data) => request('/chat', { method: 'POST', body: JSON.stringify(data) }),
  conversations: () => request('/chat/conversations'),
  conversation: (id) => request(`/chat/conversations/${id}`),
  deleteConversation: (id) => request(`/chat/conversations/${id}`, { method: 'DELETE' }),

  documents: () => request('/documents'),
  document: (id) => request(`/documents/${id}`),
  uploadDocument: (file) => {
    const form = new FormData()
    form.append('file', file)
    const headers = {}
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
    return fetch(`${API_BASE}/documents`, { method: 'POST', body: form, headers }).then(async (res) => {
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || res.statusText)
      return res.json()
    })
  },
  deleteDocument: (id) => request(`/documents/${id}`, { method: 'DELETE' }),
  processDocument: (id) => request(`/documents/${id}/process`, { method: 'POST' }),

  admin: {
    dashboard: () => request('/admin/dashboard'),
    documents: (params = {}) => request(`/admin/documents${qs(params)}`),
    uploadDocument: (form) => {
      const headers = {}
      const token = getToken()
      if (token) headers.Authorization = `Bearer ${token}`
      return fetch(`${API_BASE}/admin/documents`, { method: 'POST', body: form, headers }).then(async (res) => {
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || res.statusText)
        return res.json()
      })
    },
    updateDocument: (id, data) => request(`/admin/documents/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteDocument: (id) => request(`/admin/documents/${id}`, { method: 'DELETE' }),
    processDocument: (id) => request(`/admin/documents/${id}/process`, { method: 'POST' }),
    downloadDocument: (id) => `${API_BASE}/admin/documents/${id}/download`,
    indexJobs: () => request('/admin/index-jobs'),
    retryJob: (id) => request(`/admin/index-jobs/${id}/retry`, { method: 'POST' }),
    documentChunks: (id) => request(`/admin/documents/${id}/chunks`),
    ragTest: (data) => request('/admin/rag/test', { method: 'POST', body: JSON.stringify(data) }),
    feedback: () => request('/admin/feedback'),
    evaluation: () => request('/admin/evaluation'),
    users: () => request('/admin/users'),
    changeRole: (id, data) => request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify(data) }),
    changeUserStatus: (id, data) => request(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
    conversations: () => request('/admin/conversations'),
    analytics: () => request('/admin/analytics'),
  },

  feedback: (messageId, data) => request(`/chat/feedback/${messageId}`, { method: 'POST', body: JSON.stringify(data) }),
}

function qs(params) {
  const keys = Object.keys(params).filter((k) => params[k] !== '' && params[k] != null)
  if (!keys.length) return ''
  return '?' + keys.map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&')
}

export function setAuth(token, user) {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
  window.dispatchEvent(new Event('auth-change'))
}

export function clearAuth() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.dispatchEvent(new Event('auth-change'))
}

export function getAuth() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    return { token: getToken(), user }
  } catch {
    return { token: getToken(), user: null }
  }
}
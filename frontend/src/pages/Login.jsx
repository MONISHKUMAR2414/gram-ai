import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wheat } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button.jsx'
import Field from '../components/ui/Field.jsx'
import Alert from '../components/ui/Alert.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login({ email, password })
      const isAdmin = ['admin', 'knowledge_manager'].includes(user?.role)
      navigate(isAdmin ? '/admin' : '/')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true"><Wheat size={24} /></span>
          <h1>GramAI</h1>
        </div>
        <p className="auth-sub">Sign in to ask about schemes, crops &amp; health</p>
        {error && <Alert tone="error">{error}</Alert>}
        <form onSubmit={handleSubmit} noValidate>
          <Field label="Email" htmlFor="login-email" required>
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus autoComplete="email" />
          </Field>
          <Field label="Password" htmlFor="login-password" required>
            <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </Field>
          <Button type="submit" size="lg" loading={submitting} disabled={!email || !password}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  )
}
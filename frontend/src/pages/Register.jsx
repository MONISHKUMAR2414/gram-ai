import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wheat } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button.jsx'
import Field from '../components/ui/Field.jsx'
import Alert from '../components/ui/Alert.jsx'

export default function Register() {
  const [form, setForm] = useState({ email: '', username: '', password: '', role: 'citizen' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(form)
      navigate('/')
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
        <p className="auth-sub">Create your account</p>
        {error && <Alert tone="error">{error}</Alert>}
        <form onSubmit={handleSubmit} noValidate>
          <Field label="Full name / Username" htmlFor="reg-username" required>
            <input id="reg-username" type="text" value={form.username} onChange={(e) => update('username', e.target.value)} minLength={3} required autoFocus autoComplete="username" />
          </Field>
          <Field label="Email" htmlFor="reg-email" required>
            <input id="reg-email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required autoComplete="email" />
          </Field>
          <Field label="Password" htmlFor="reg-password" hint="At least 6 characters" required>
            <input id="reg-password" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} minLength={6} required autoComplete="new-password" />
          </Field>
          <Field label="I am a" htmlFor="reg-role">
            <select id="reg-role" value={form.role} onChange={(e) => update('role', e.target.value)}>
              <option value="citizen">Citizen</option>
              <option value="farmer">Farmer</option>
            </select>
          </Field>
          <Button type="submit" size="lg" loading={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  )
}
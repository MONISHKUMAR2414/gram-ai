import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FileText, RefreshCw, Puzzle, Search, Star, FlaskConical,
  MessageSquare, Users, ChartColumn, Home, LogOut, Menu, Sprout,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/admin', end: true, label: 'Overview', Icon: LayoutDashboard },
  { to: '/admin/documents', label: 'Documents', Icon: FileText },
  { to: '/admin/jobs', label: 'Indexing Jobs', Icon: RefreshCw },
  { to: '/admin/knowledge', label: 'Knowledge Base', Icon: Puzzle },
  { to: '/admin/rag-tester', label: 'RAG Tester', Icon: Search },
  { to: '/admin/feedback', label: 'Feedback', Icon: Star },
  { to: '/admin/evaluation', label: 'RAG Evaluation', Icon: FlaskConical },
  { to: '/admin/conversations', label: 'Conversations', Icon: MessageSquare },
  { to: '/admin/users', label: 'Users', Icon: Users },
  { to: '/admin/analytics', label: 'Analytics', Icon: ChartColumn },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const isActive = (to) =>
    to === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(to)

  const NavContent = (
    <>
      <div className="brand">
        <span className="brand-logo" aria-hidden="true"><Sprout size={24} /></span>
        <span>
          <span className="brand-name">GramAI</span>
          <span className="brand-tag">ADMIN DASHBOARD</span>
        </span>
      </div>
      <nav className="nav" aria-label="Admin navigation">
        {NAV.map((item) => {
          const active = isActive(item.to)
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              <span
                className="nav-emoji"
                aria-hidden="true"
                style={{ color: active ? 'var(--color-white)' : 'var(--color-chart-1)' }}
              >
                <item.Icon size={18} />
              </span>
              <span
                className="nav-label"
                style={{
                  color: active ? 'var(--color-white)' : 'var(--color-neutral-800)',
                  fontWeight: active ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
                }}
              >
                {item.label}
              </span>
            </NavLink>
          )
        })}
        <NavLink to="/" className="nav-link nav-link-subtle" onClick={() => setMenuOpen(false)}>
          <span className="nav-emoji" aria-hidden="true" style={{ color: 'var(--color-primary-500)' }}><Home size={18} /></span>
          <span className="nav-label" style={{ color: 'var(--color-neutral-500)' }}>Back to Site</span>
        </NavLink>
      </nav>
      <div className="sidebar-footer">
        <div className="user-chip">
          <span className="user-avatar" aria-hidden="true">{user?.username?.[0]?.toUpperCase()}</span>
          <div>
            <div className="user-name">{user?.username}</div>
            <span className="badge badge-admin">ADMIN</span>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <span className="nav-emoji" aria-hidden="true" style={{ color: 'var(--color-warning)' }}><LogOut size={16} /></span>
          Log out
        </button>
      </div>
    </>
  )

  return (
    <div className="layout">
      <aside className="sidebar admin-sidebar">{NavContent}</aside>
      <button
        className="mobile-nav-toggle"
        aria-expanded={menuOpen}
        aria-controls="mobile-nav"
        aria-label="Toggle navigation menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <Menu size={20} />
      </button>
      {menuOpen && (
        <>
          <div className="nav-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside id="mobile-nav" className="sidebar mobile-sidebar">{NavContent}</aside>
        </>
      )}
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
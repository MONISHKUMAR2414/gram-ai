import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { MessageSquare, BookOpen, Wrench, Wheat, LogOut, Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const isStaff = ['admin', 'knowledge_manager'].includes(user?.role)

  const navItems = [
    { to: '/', end: true, Icon: MessageSquare, label: 'Chat' },
    ...(user?.role === 'admin' ? [{ to: '/documents', Icon: BookOpen, label: 'Documents' }] : []),
    ...(isStaff ? [{ to: '/admin', Icon: Wrench, label: 'Admin Dashboard' }] : []),
  ]

  const NavContent = (
    <>
      <div className="brand">
        <span className="brand-mark" aria-hidden="true"><Wheat size={24} /></span>
        <span>
          <span className="brand-name">GramAI</span>
          <span className="brand-tag">Krishi Seva Assistant</span>
        </span>
      </div>
      <nav className="nav" aria-label="Primary navigation">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="nav-link" onClick={() => setMenuOpen(false)}>
            <span className="nav-emoji" aria-hidden="true"><item.Icon size={18} /></span> {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-chip">
          <span className="user-avatar" aria-hidden="true">{user?.username?.[0]?.toUpperCase()}</span>
          <div>
            <div className="user-name">{user?.username}</div>
            <span className={`badge badge-${user?.role}`}>{user?.role}</span>
          </div>
        </div>
        <button className="secondary logout-btn" onClick={handleLogout}><LogOut size={16} /> Log out</button>
      </div>
    </>
  )

  return (
    <div className="layout">
      <aside className="sidebar">
        {NavContent}
      </aside>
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
          <aside id="mobile-nav" className="sidebar mobile-sidebar">
            {NavContent}
          </aside>
        </>
      )}
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
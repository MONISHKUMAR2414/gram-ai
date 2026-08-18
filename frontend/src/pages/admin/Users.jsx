import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/ui/Alert.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'

const ROLES = ['citizen', 'farmer', 'admin', 'knowledge_manager', 'support_agent']

export default function Users() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [me, setMe] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)

  function load() {
    api.admin.users().then((res) => {
      setUsers(res.users)
      const stored = JSON.parse(localStorage.getItem('user') || 'null')
      setMe(stored?.id)
    }).catch((e) => setError(e.message))
  }

  useEffect(load, [])

  async function changeRole(id, role) {
    try { await api.admin.changeRole(id, { role }); load() } catch (e) { setError(e.message) } finally { setPendingAction(null) }
  }

  async function toggleStatus(u) {
    try { await api.admin.changeUserStatus(u.id, { is_active: !u.is_active }); load() } catch (e) { setError(e.message) } finally { setPendingAction(null) }
  }

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>User Management</h1>
          <p className="sub">View, change roles, and manage user accounts</p>
        </div>
      </header>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="table-wrap">
        <table className="doc-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="user-cell">
                    <span className="user-avatar small">{u.username[0]?.toUpperCase()}</span>
                    <span className="user-name">{u.username} {u.id === me && '(you)'}</span>
                  </div>
                </td>
                <td>{u.email}</td>
                <td>
                  <select value={u.role} onChange={(e) => setPendingAction({ type: 'role', user: u, role: e.target.value })} disabled={u.id === me}>
                    {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                  </select>
                </td>
                <td><span className={`badge ${u.is_active ? 'status-completed' : 'status-failed'}`}>{u.is_active ? 'Active' : 'Disabled'}</span></td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="actions">
                  <button className="secondary danger" disabled={u.id === me} onClick={() => setPendingAction({ type: 'status', user: u })}>
                    {u.is_active ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={!!pendingAction}
        title={pendingAction?.type === 'role' ? `Change role to ${pendingAction.role.replace('_', ' ')}?` : `${pendingAction?.user?.is_active ? 'Disable' : 'Enable'} user?`}
        message={pendingAction?.type === 'role'
          ? `Change ${pendingAction.user.username}'s role to ${pendingAction.role.replace('_', ' ')}?`
          : `${pendingAction?.user?.is_active ? 'Disable' : 'Enable'} ${pendingAction?.user?.username}?`}
        confirmLabel={pendingAction?.type === 'role' ? 'Change role' : pendingAction?.user?.is_active ? 'Disable' : 'Enable'}
        danger
        onCancel={() => setPendingAction(null)}
        onConfirm={() => pendingAction?.type === 'role'
          ? changeRole(pendingAction.user.id, pendingAction.role)
          : toggleStatus(pendingAction.user)}
      />
    </div>
  )
}
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Chat from './pages/Chat.jsx'
import Documents from './pages/Documents.jsx'
import Layout from './components/Layout.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import AdminOverview from './pages/admin/Overview.jsx'
import AdminDocuments from './pages/admin/Documents.jsx'
import IndexingJobs from './pages/admin/IndexingJobs.jsx'
import KnowledgeBase from './pages/admin/KnowledgeBase.jsx'
import RagTester from './pages/admin/RagTester.jsx'
import Feedback from './pages/admin/Feedback.jsx'
import Evaluation from './pages/admin/Evaluation.jsx'
import Conversations from './pages/admin/Conversations.jsx'
import Users from './pages/admin/Users.jsx'
import Analytics from './pages/admin/Analytics.jsx'

function Protected({ children }) {
  const { token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return children
}

function AdminOnly({ children }) {
  const { user } = useAuth()
  const isAdmin = ['admin', 'knowledge_manager'].includes(user?.role)
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

function PublicOnly({ children }) {
  const { token } = useAuth()
  if (token) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="center">Loading...</div>

  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index element={<Chat />} />
        <Route path="documents" element={<Documents />} />
      </Route>
      <Route path="/admin" element={<Protected><AdminOnly><AdminLayout /></AdminOnly></Protected>}>
        <Route index element={<AdminOverview />} />
        <Route path="documents" element={<AdminDocuments />} />
        <Route path="jobs" element={<IndexingJobs />} />
        <Route path="knowledge" element={<KnowledgeBase />} />
        <Route path="rag-tester" element={<RagTester />} />
        <Route path="feedback" element={<Feedback />} />
        <Route path="evaluation" element={<Evaluation />} />
        <Route path="conversations" element={<Conversations />} />
        <Route path="users" element={<Users />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>
      <Route path="*" element={<Navigate to={location.pathname === '/' ? '/' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
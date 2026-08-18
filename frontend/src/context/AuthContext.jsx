import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getAuth, setAuth as storeAuth, clearAuth, api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuthState] = useState(getAuth())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handler = () => setAuthState(getAuth())
    window.addEventListener('auth-change', handler)
    return () => window.removeEventListener('auth-change', handler)
  }, [])

  useEffect(() => {
    if (auth.token) {
      api.me().catch(() => clearAuth()).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [auth.token])

  const login = useCallback(async (data) => {
    const res = await api.login(data)
    storeAuth(res.access_token, res.user)
    setAuthState(getAuth())
    return res.user
  }, [])

  const register = useCallback(async (data) => {
    const res = await api.register(data)
    storeAuth(res.access_token, res.user)
    setAuthState(getAuth())
    return res.user
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setAuthState(getAuth())
  }, [])

  return (
    <AuthContext.Provider value={{ ...auth, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
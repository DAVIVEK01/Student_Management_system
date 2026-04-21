import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi, getErrorMessage } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('sms_user')
      return stored ? JSON.parse(stored) : null
    } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem('sms_token')
    if (token) {
      authApi.verify()
        .then(() => setLoading(false))
        .catch(() => {
          localStorage.removeItem('sms_token')
          localStorage.removeItem('sms_user')
          setUser(null)
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (username, password) => {
    const res = await authApi.login(username, password)
    const { token, ...userData } = res.data.data
    localStorage.setItem('sms_token', token)
    localStorage.setItem('sms_user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }, [])

  const logout = useCallback(async () => {
    try { await authApi.logout() } catch {}
    localStorage.removeItem('sms_token')
    localStorage.removeItem('sms_user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

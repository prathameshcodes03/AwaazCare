import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as authService from '../services/authService'

// AwaazCare auth + data context.
//
// `data` = the ACTIVE senior's shared workspace (per-account isolated):
//   - senior session  -> own workspace
//   - family session  -> linked senior's workspace
// Everything reads `data.x`; `updateData` writes only to that senior's
// workspace. No cross-user leakage. Session + data persisted locally.

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [data, setData] = useState(null)
  const [onboarded, setOnboarded] = useState(false)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async (activeSession) => {
    const db = await authService.loadAuthDB()
    const sess = activeSession !== undefined ? activeSession : db.activeSession
    setSession(sess || null)
    const sid = authService.activeSeniorId(sess, db)
    setData(sid ? db.seniors[sid] || null : null)
    setOnboarded(!!db.onboarded)
    return { db, sid }
  }, [])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const db = await authService.loadAuthDB()
        if (!mounted) return
        const sess = db.activeSession || null
        setSession(sess)
        const sid = authService.activeSeniorId(sess, db)
        setData(sid ? db.seniors[sid] || null : null)
        setOnboarded(!!db.onboarded)
      } catch (_e) {
        if (mounted) {
          setSession(null)
          setData(null)
        }
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  // registration (does NOT auto-login; caller routes to login)
  const register = useCallback(async (payload) => {
    const account = await authService.register(payload)
    return account
  }, [])

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const sess = await authService.login({ email, password })
      await refresh(sess)
      return sess
    } finally {
      setLoading(false)
    }
  }, [refresh])

  const logout = useCallback(async () => {
    await authService.logout() // clears active session only; saved data preserved
    setSession(null)
    setData(null)
  }, [])

  // update active senior workspace; `updater` receives current workspace
  const updateData = useCallback((updater) => {
    ;(async () => {
      const db = await authService.loadAuthDB()
      const sess = db.activeSession
      const sid = authService.activeSeniorId(sess, db)
      if (!sid) return
      const current = db.seniors[sid] || null
      const next = updater(current)
      db.seniors[sid] = next
      await authService.saveAuthDB(db)
      setData(next)
    })()
    // optimistic immediate UI update for callers reading current `data`
    return null
  }, [])

  const setPreference = useCallback((key, value) => {
    updateData((current) => ({
      ...(current || {}),
      preferences: { ...(current?.preferences || {}), [key]: value },
    }))
  }, [updateData])

  const markOnboarded = useCallback(async () => {
    await authService.markOnboarded()
    setOnboarded(true)
  }, [])

  const value = {
    session,
    data,
    loading,
    onboarded,
    login,
    register,
    logout,
    updateData,
    setPreference,
    markOnboarded,
    isAuthenticated: !!session,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

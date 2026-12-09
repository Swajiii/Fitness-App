import { useEffect, useState, type ReactNode } from 'react'
import { api, ApiError, clearToken, getToken, saveToken } from './api.ts'
import { AuthContext, type AuthState, type SignUpFields, type User } from './authState.ts'

type Session = { token: string; data: User }

// Keeps who is signed in. A saved token is checked with the server when the app opens.
function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthState['status']>(getToken() ? 'loading' : 'out')

  useEffect(() => {
    if (!getToken()) return
    const controller = new AbortController()
    api<{ data: User }>('/users/me', { signal: controller.signal })
      .then(({ data }) => {
        setUser(data)
        setStatus('in')
      })
      .catch((error) => {
        if (error instanceof DOMException) return // cancelled, the effect is running again
        if (error instanceof ApiError && error.status === 401) clearToken()
        setStatus('out')
      })
    return () => controller.abort()
  }, [])

  function start(session: Session) {
    saveToken(session.token)
    setUser(session.data)
    setStatus('in')
  }

  async function submit(path: string, body: unknown) {
    try {
      start(await api<Session>(path, { method: 'POST', body }))
      return null
    } catch (error) {
      return error instanceof Error ? error.message : 'Something went wrong'
    }
  }

  const value: AuthState = {
    status,
    user,
    signIn: (email, password) => submit('/users/login', { email, password }),
    signUp: ({ number, ...fields }: SignUpFields) =>
      submit('/users/register', { ...fields, ...(number.trim() ? { number: number.trim() } : {}) }),
    signOut: async () => {
      // Ending the session on the server is best effort. This device signs out either way.
      await api('/users/logout', { method: 'POST' }).catch(() => undefined)
      clearToken()
      setUser(null)
      setStatus('out')
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider

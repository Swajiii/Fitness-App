import { createContext, useContext } from 'react'

// Matches the users model. The password hash is never used on the client.
export type User = {
  id: string
  name: string
  username: string
  email: string
  number: string | null
  birthday: string
}

export type SignUpFields = {
  name: string
  username: string
  email: string
  password: string
  birthday: string
  number: string
}

export type AuthState = {
  status: 'loading' | 'out' | 'in'
  user: User | null
  // These return an error message to show, or null when it worked
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (fields: SignUpFields) => Promise<string | null>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth must be used inside AuthProvider')
  return state
}

import { Navigate, Outlet } from 'react-router-dom'
import AppStateProvider from '../data/AppStateProvider.tsx'
import { useAuth } from '../data/authState.ts'
import WorkoutProvider from '../data/WorkoutProvider.tsx'

// Everything except sign in needs an account. The data providers live here and are
// keyed by user, so signing out and in as someone else never shows the last person's data.
function RequireAuth() {
  const { status, user } = useAuth()

  if (status === 'loading') {
    return (
      <div className="phone">
        <main className="screen auth" aria-busy="true">
          <p className="muted" role="status">Loading your account…</p>
        </main>
      </div>
    )
  }
  if (status === 'out' || !user) return <Navigate to="/signin" replace />

  return (
    <AppStateProvider key={user.id}>
      <WorkoutProvider>
        <Outlet />
      </WorkoutProvider>
    </AppStateProvider>
  )
}

export default RequireAuth

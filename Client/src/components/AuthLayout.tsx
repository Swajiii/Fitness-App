import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../data/authState.ts'

// Frame for the sign in and create account screens, which have no nav bar
function AuthLayout() {
  const { status } = useAuth()
  if (status === 'in') return <Navigate to="/" replace />

  return (
    <div className="phone">
      <main className="screen auth">
        <Outlet />
      </main>
    </div>
  )
}

export default AuthLayout

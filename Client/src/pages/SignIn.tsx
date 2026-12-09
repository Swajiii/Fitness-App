import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../data/authState.ts'

function SignIn() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) return setError('Enter your email and password')
    setBusy(true)
    setError('')
    const failure = await signIn(email.trim(), password)
    // On success the screen is replaced, so only a failure needs the form back
    if (failure) {
      setError(failure)
      setBusy(false)
    }
  }

  return (
    <>
      <div className="hero">
        <h1>Sign in</h1>
        <p className="muted">Pick up your streak where you left it.</p>
      </div>
      <form className="win sys" onSubmit={submit} noValidate>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="btn primary wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="small muted center">
        New here? <Link to="/signup" className="link">Create an account</Link>
      </p>
    </>
  )
}

export default SignIn

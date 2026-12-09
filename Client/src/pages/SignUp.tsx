import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { todayKey } from '../data/dates.ts'
import { useAuth, type SignUpFields } from '../data/authState.ts'

const EMPTY: SignUpFields = { name: '', username: '', email: '', password: '', birthday: '', number: '' }

function SignUp() {
  const { signUp } = useAuth()
  const [fields, setFields] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key: keyof SignUpFields) => (e: { target: { value: string } }) => setFields({ ...fields, [key]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const missing = !fields.name.trim() || !fields.username.trim() || !fields.email.trim() || !fields.password || !fields.birthday
    if (missing) return setError('Fill in every field except phone number')
    if (!fields.email.includes('@')) return setError('Enter a valid email address')
    setBusy(true)
    setError('')
    const failure = await signUp({ ...fields, name: fields.name.trim(), username: fields.username.trim(), email: fields.email.trim() })
    if (failure) {
      setError(failure)
      setBusy(false)
    }
  }

  return (
    <>
      <div className="hero">
        <h1>Create account</h1>
        <p className="muted">Start at rank E and level up from here.</p>
      </div>
      <form className="win sys" onSubmit={submit} noValidate>
        <label htmlFor="name">Name</label>
        <input id="name" autoComplete="name" value={fields.name} onChange={set('name')} />
        <label htmlFor="username">Username</label>
        <input id="username" autoComplete="username" maxLength={30} value={fields.username} onChange={set('username')} />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={fields.email} onChange={set('email')} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="new-password" value={fields.password} onChange={set('password')} />
        <label htmlFor="birthday">Birthday</label>
        <input id="birthday" type="date" autoComplete="bday" max={todayKey()} value={fields.birthday} onChange={set('birthday')} />
        <label htmlFor="number">Phone number (optional)</label>
        <input id="number" type="tel" autoComplete="tel" maxLength={20} value={fields.number} onChange={set('number')} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="btn primary wide" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="small muted center">
        Already have an account? <Link to="/signin" className="link">Sign in</Link>
      </p>
    </>
  )
}

export default SignUp

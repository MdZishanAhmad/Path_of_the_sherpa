'use client'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Compass } from 'lucide-react'

export default function LoginForm({ siteName, logo }) {
  const router = useRouter()
  const sp = useSearchParams()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    const d = Object.fromEntries(new FormData(e.currentTarget))
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
    const j = await res.json().catch(() => ({}))
    if (!res.ok) { setError(j.error || 'Could not log in.'); setBusy(false); return }
    const next = sp.get('next')
    router.replace(next && next.startsWith('/admin') ? next : '/admin')
    router.refresh()
  }
  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        {logo?.image ? <img src={logo.image} alt={siteName} className="login-logo-img" /> : <div className="login-logo"><Compass size={26} /></div>}
        <h1>{siteName}</h1>
        <p className="muted">Sign in to manage your website</p>
        <label className="flabel">Email<input name="email" type="email" required autoComplete="username" autoFocus /></label>
        <label className="flabel">Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn primary block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}

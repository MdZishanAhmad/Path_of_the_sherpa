'use client'
import { useState } from 'react'
import { Save } from 'lucide-react'
import { useToast } from './client'

export default function AccountForm({ user }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form))
    if (d.newPassword && d.newPassword !== d.confirm) { toast('The new passwords do not match.', 'error'); return }
    setBusy(true)
    const res = await fetch('/api/auth/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
    const j = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) { toast(j.error || 'Could not save.', 'error'); return }
    toast('Account updated'); form.querySelectorAll('input[type=password]').forEach((i) => { i.value = '' })
  }
  return (
    <>
      <div className="page-head"><div><h1>My account</h1><p className="muted">Change your name, email or password.</p></div></div>
      <form className="card form-card-admin narrow-form" onSubmit={submit}>
        <div className="fields">
          <div className="field half"><label className="flabel">Name</label><input name="name" defaultValue={user.name} /></div>
          <div className="field half"><label className="flabel">Email (used to log in)</label><input name="email" type="email" defaultValue={user.email} required /></div>
          <div className="field half"><label className="flabel">New password</label><input name="newPassword" type="password" autoComplete="new-password" minLength={10} placeholder="Leave blank to keep the current one" /><small className="fhelp">At least 10 characters.</small></div>
          <div className="field half"><label className="flabel">Confirm new password</label><input name="confirm" type="password" autoComplete="new-password" /></div>
          <div className="field"><label className="flabel">Current password (required to save)</label><input name="currentPassword" type="password" required autoComplete="current-password" /></div>
        </div>
        <div className="form-actions"><button className="btn primary" disabled={busy}><Save size={15} /> {busy ? 'Saving…' : 'Save account'}</button></div>
      </form>
    </>
  )
}

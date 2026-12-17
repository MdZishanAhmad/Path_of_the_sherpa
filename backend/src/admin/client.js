'use client'
import { createContext, useCallback, useContext, useState } from 'react'

// fetch wrapper for the admin API. Throws Error(message) on failure.
export async function api(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch(`/api/admin/${path}`, {
    method,
    cache: 'no-store',
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) { window.location.href = '/admin/login'; throw new Error('Session expired') }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

export async function uploadFiles(fileList, folder = '') {
  const fd = new FormData()
  if (folder) fd.append('folder', folder)
  for (const f of fileList) fd.append('file', f)
  const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Upload failed.')
  return data.files
}

// ---- toasts ----
const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((message, kind = 'ok') => {
    const id = Math.random()
    setItems((l) => [...l, { id, message, kind }])
    setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 2800)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">{items.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.message}</div>)}</div>
    </ToastCtx.Provider>
  )
}

// Address of the React website (set NEXT_PUBLIC_FRONTEND_URL in .env) — used by the “View” links.
export const frontUrl = (path = '/') => `${(process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '')}${path}`

export const getIn = (obj, path) => path.reduce((o, k) => (o == null ? undefined : o[k]), obj)
export function setIn(obj, path, value) {
  if (!path.length) return value
  const [k, ...rest] = path
  const base = Array.isArray(obj) ? [...obj] : { ...(obj || {}) }
  base[k] = setIn(base[k], rest, value)
  return base
}

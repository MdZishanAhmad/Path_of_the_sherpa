import { NextResponse } from 'next/server'

export const backendUrl = () => (process.env.BACKEND_URL || process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

// Uploaded images are stored as "/media/…"; the React site lives on another address, so make them absolute.
export function abs(value) {
  const base = backendUrl()
  const walk = (v) => {
    if (typeof v === 'string') {
      if (v.startsWith('/media/')) return base + v
      return v.includes('/media/') ? v.replace(/(src|href)="\/media\//g, `$1="${base}/media/`) : v
    }
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object' && !(v instanceof Date)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    return v
  }
  return walk(value)
}

export const ok = (data, status = 200) => NextResponse.json(abs(data), { status })
export const notFound = (what = 'Not found') => NextResponse.json({ error: what }, { status: 404 })

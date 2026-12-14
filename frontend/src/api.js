// Talks to the Next.js backend (/api/public/*). GET results are cached for a short time and shared between components.
export const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

export function assetUrl(path) {
  if (!path) return path
  if (path.startsWith('/media/')) return `${API}${path}`
  try {
    const url = new URL(path)
    if (url.pathname.startsWith('/media/') && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
      return `${API}${url.pathname}${url.search}${url.hash}`
    }
  } catch {
    return path
  }
  return path
}

const cache = new Map()
const TTL = 30 * 1000

export async function get(path, { fresh = false } = {}) {
  const hit = cache.get(path)
  if (!fresh && hit && Date.now() - hit.t < TTL) return hit.p
  const p = fetch(`${API}/api/public${path}`).then(async (r) => {
    const data = await r.json().catch(() => ({}))
    if (!r.ok) { const e = new Error(data.error || `Request failed (${r.status})`); e.status = r.status; throw e }
    return data
  })
  cache.set(path, { t: Date.now(), p })
  p.catch(() => cache.delete(path))
  return p
}

export async function post(path, body) {
  let r
  try {
    r = await fetch(`${API}/api/public${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  } catch {
    throw new Error('Could not reach the server. Please check that the backend is running and try again.')
  }
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
  return data
}

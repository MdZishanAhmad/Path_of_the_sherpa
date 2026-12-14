import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const COOKIE = 'sherpa_admin'

async function isLoggedIn(req) {
  const token = req.cookies.get(COOKIE)?.value
  if (!token || !process.env.AUTH_SECRET) return false
  try { await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET)); return true } catch { return false }
}

// The React website (another address) calls /api/public/*. Allowed origins: FRONTEND_URL (comma separated); "*" if not set.
function corsHeaders(req) {
  const allowed = (process.env.FRONTEND_URL || '*').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean)
  const origin = (req.headers.get('origin') || '').replace(/\/$/, '')
  const isLocalDev = process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  const allow = allowed.includes('*') ? '*' : (allowed.includes(origin) || isLocalDev) ? origin : allowed[0]
  return { 'Access-Control-Allow-Origin': allow, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
}

export async function middleware(req) {
  const { pathname } = req.nextUrl

  if (pathname.startsWith('/api/public')) {
    if (req.method === 'OPTIONS') return new NextResponse(null, { status: 204, headers: corsHeaders(req) })
    const res = NextResponse.next()
    for (const [k, v] of Object.entries(corsHeaders(req))) res.headers.set(k, v)
    if (req.method === 'GET') res.headers.set('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60')
    return res
  }

  const isApi = pathname.startsWith('/api/admin')
  if (isApi && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.headers.get('origin')
    if (origin && new URL(origin).host !== req.headers.get('host')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const needsAuth = isApi || (pathname.startsWith('/admin') && pathname !== '/admin/login')
  if (needsAuth && !(await isLoggedIn(req))) {
    if (isApi) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const url = req.nextUrl.clone()
    url.pathname = '/admin/login'
    url.search = `?next=${encodeURIComponent(pathname)}`
    return NextResponse.redirect(url)
  }
  const res = NextResponse.next()
  if (pathname.startsWith('/admin') || isApi) res.headers.set('Cache-Control', 'no-store')
  return res
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*', '/api/public/:path*'] }

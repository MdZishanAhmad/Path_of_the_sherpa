import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const COOKIE = 'sherpa_admin'

async function isLoggedIn(req) {
  const token = req.cookies.get(COOKIE)?.value
  if (!token || !process.env.AUTH_SECRET) return false
  try { await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET)); return true } catch { return false }
}

export async function middleware(req) {
  const { pathname } = req.nextUrl
  const isApi = pathname.startsWith('/api/admin')

  // Block cross-site writes to the admin API.
  if (isApi && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.headers.get('origin')
    if (origin && new URL(origin).host !== req.headers.get('host')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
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

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] }

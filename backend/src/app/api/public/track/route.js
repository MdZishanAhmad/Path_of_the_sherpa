import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const device = (ua) => (/tablet|ipad/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop')

// Called by the React site on every page view. Cookie-free: a visitor is a daily hash of IP + browser.
export async function POST(req) {
  const ua = req.headers.get('user-agent') || ''
  if (/bot|crawl|spider|slurp|preview|headless/i.test(ua)) return NextResponse.json({ ok: true })
  const ip = clientIp(req)
  if (!rateLimit(`track:${ip}`, { limit: 120, windowMs: 60 * 1000 })) return NextResponse.json({ ok: true })
  const body = await req.json().catch(() => null)
  const path = String(body?.path || '').split('?')[0].slice(0, 200)
  if (!path.startsWith('/') || path.startsWith('/admin')) return NextResponse.json({ ok: true })
  let referrer = ''
  try { const r = new URL(String(body?.referrer || '')); referrer = r.hostname.replace(/^www\./, '') } catch { /* direct visit */ }
  const day = new Date().toISOString().slice(0, 10)
  const visitor = crypto.createHash('sha256').update(`${ip}|${ua}|${day}|${process.env.AUTH_SECRET || ''}`).digest('hex').slice(0, 16)
  await prisma.pageView.create({ data: { path, referrer: referrer.slice(0, 120), device: device(ua), visitor } })
  return NextResponse.json({ ok: true })
}

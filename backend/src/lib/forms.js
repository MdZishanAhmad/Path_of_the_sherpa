import { NextResponse } from 'next/server'
import { clientIp, rateLimit } from './rate-limit'

export const bad = (error, status = 400) => NextResponse.json({ error }, { status })
export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '')) && String(e).length <= 160
export const clip = (v, n = 200) => String(v ?? '').trim().slice(0, n)

// Shared checks for public forms: JSON body, honeypot field and a per-IP rate limit.
export async function readForm(req, bucket, { limit = 6, windowMs = 60 * 60 * 1000 } = {}) {
  if (!rateLimit(`${bucket}:${clientIp(req)}`, { limit, windowMs })) return { error: bad('Too many requests — please try again later.', 429) }
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return { error: bad('Invalid request.') }
  if (body.website) return { spam: true } // honeypot: pretend success, store nothing
  return { body }
}

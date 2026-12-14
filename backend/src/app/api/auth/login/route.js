import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { COOKIE, cookieOptions, signSession } from '@/lib/auth'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export async function POST(req) {
  if (!rateLimit(`login:${clientIp(req)}`, { limit: 8, windowMs: 15 * 60 * 1000 })) {
    return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, { status: 429 })
  }
  const { email, password } = await req.json().catch(() => ({}))
  const user = email ? await prisma.adminUser.findUnique({ where: { email: String(email).toLowerCase().trim() } }) : null
  // Compare even when the user is missing so response time doesn't reveal which emails exist.
  const ok = await bcrypt.compare(String(password || ''), user?.passwordHash || '$2a$11$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali')
  if (!user || !ok) return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 })
  const res = NextResponse.json({ ok: true })
  res.cookies.set(COOKIE, await signSession(user), cookieOptions())
  return res
}

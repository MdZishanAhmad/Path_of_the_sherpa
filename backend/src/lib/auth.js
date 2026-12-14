import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

export const COOKIE = 'sherpa_admin'
const MAX_AGE = 60 * 60 * 24 * 7 // 7 days

const secret = () => {
  const s = process.env.AUTH_SECRET
  if (!s || s.length < 16) throw new Error('AUTH_SECRET is missing or too short. Set it in your .env file.')
  return new TextEncoder().encode(s)
}

export async function signSession(user) {
  return new SignJWT({ uid: user.id, email: user.email, name: user.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret())
}

export async function verifyToken(token) {
  try { return (await jwtVerify(token, secret())).payload } catch { return null }
}

export const cookieOptions = () => ({
  httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE,
})

// For server components / route handlers.
export async function getSession() {
  const token = cookies().get(COOKIE)?.value
  return token ? verifyToken(token) : null
}

// Route handlers call this first. Middleware already blocks anonymous requests; this is a second lock.
export async function requireAdmin() {
  const s = await getSession()
  if (!s) {
    const err = new Error('Unauthorized')
    err.status = 401
    throw err
  }
  return s
}

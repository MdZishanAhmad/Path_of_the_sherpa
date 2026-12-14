import { NextResponse } from 'next/server'
import { requireAdmin } from './auth'

export const json = (data, status = 200) => NextResponse.json(data, { status })

// Wraps an admin route handler: checks the session and turns thrown errors into JSON responses.
export function admin(handler) {
  return async (req, ctx) => {
    try {
      await requireAdmin()
      return await handler(req, ctx)
    } catch (e) {
      if (e?.code === 'P2002') return json({ error: 'That value is already used (for example a duplicate address/slug or email).' }, 409)
      if (e?.code === 'P2025') return json({ error: 'Not found.' }, 404)
      if (e?.status) return json({ error: e.message }, e.status)
      console.error('[admin api]', e)
      return json({ error: 'Something went wrong on the server.' }, 500)
    }
  }
}

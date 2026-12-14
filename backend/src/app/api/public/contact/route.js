import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { bad, clip, emailOk, readForm } from '@/lib/forms'
import { notify } from '@/lib/mail'

export const dynamic = 'force-dynamic'

export async function POST(req) {
  const { body, error, spam } = await readForm(req, 'contact')
  if (error) return error
  if (spam) return NextResponse.json({ ok: true })
  if (!clip(body.name) || !emailOk(body.email) || !clip(body.message, 4000)) return bad('Please fill in your name, a valid email and a message.')
  try {
    const data = { type: 'contact', name: clip(body.name, 120), email: clip(body.email, 160), subject: clip(body.subject, 160), message: clip(body.message, 4000) }
    await prisma.enquiry.create({ data })
    await notify(`Website enquiry: ${data.subject || data.name}`, { Name: data.name, Email: data.email, Subject: data.subject, Message: data.message })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('[contact] failed to save enquiry:', e)
    return bad('Could not send your message right now. Please try again.', 500)
  }
}

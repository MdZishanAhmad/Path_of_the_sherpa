import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { bad, emailOk, readForm } from '@/lib/forms'

export async function POST(req) {
  const { body, error, spam } = await readForm(req, 'newsletter', { limit: 5 })
  if (error) return error
  if (spam) return NextResponse.json({ ok: true })
  const email = String(body.email || '').trim().toLowerCase()
  if (!emailOk(email)) return bad('Please enter a valid email address.')
  await prisma.subscriber.upsert({ where: { email }, update: { active: true }, create: { email } })
  return NextResponse.json({ ok: true })
}

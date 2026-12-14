import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

// Change the password / name / email of the logged-in admin.
export async function POST(req) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { currentPassword, newPassword, name, email } = await req.json().catch(() => ({}))
  const user = await prisma.adminUser.findUnique({ where: { id: session.uid } })
  if (!user || !(await bcrypt.compare(String(currentPassword || ''), user.passwordHash))) {
    return NextResponse.json({ error: 'Your current password is incorrect.' }, { status: 400 })
  }
  const data = {}
  if (name) data.name = String(name).slice(0, 80)
  if (email) data.email = String(email).toLowerCase().trim()
  if (newPassword) {
    if (String(newPassword).length < 10) return NextResponse.json({ error: 'New password must be at least 10 characters.' }, { status: 400 })
    data.passwordHash = await bcrypt.hash(String(newPassword), 11)
  }
  try { await prisma.adminUser.update({ where: { id: user.id }, data }) } catch { return NextResponse.json({ error: 'That email is already in use.' }, { status: 400 }) }
  return NextResponse.json({ ok: true })
}

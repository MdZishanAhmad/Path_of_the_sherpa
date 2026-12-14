import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { bad, clip, emailOk, readForm } from '@/lib/forms'
import { notify } from '@/lib/mail'

export const dynamic = 'force-dynamic'

export async function POST(req) {
  const { body, error, spam } = await readForm(req, 'booking')
  if (error) return error
  if (spam) return NextResponse.json({ ok: true })
  if (!clip(body.name) || !emailOk(body.email)) return bad('Please fill in your name and a valid email.')
  try {
    const trek = body.trek ? await prisma.trek.findUnique({ where: { slug: clip(body.trek, 120) }, select: { slug: true, name: true } }) : null
    const data = {
      type: 'booking', name: clip(body.name, 120), email: clip(body.email, 160), phone: clip(body.phone, 60), country: clip(body.country, 80),
      trekSlug: trek?.slug || '', startDate: clip(body.date, 20), groupSize: clip(body.group, 10), experience: clip(body.exp, 80),
      subject: `Trek enquiry: ${trek ? trek.name : 'Custom trek'}`, message: clip(body.message, 4000),
    }
    await prisma.enquiry.create({ data })
    await notify(data.subject, {
      Name: data.name, Email: data.email, 'Phone / WhatsApp': data.phone, Country: data.country, Trek: trek ? trek.name : 'Custom / not sure yet',
      'Preferred start date': data.startDate, 'Group size': data.groupSize, Experience: data.experience, Message: data.message,
    })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('[booking] failed to save enquiry:', e)
    return bad('Could not save your enquiry right now. Please try again.', 500)
  }
}

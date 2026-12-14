import { prisma } from '@/lib/prisma'
import { admin } from '@/lib/api'

export const dynamic = 'force-dynamic'
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

export const GET = admin(async () => {
  const rows = await prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' } })
  const head = ['date', 'type', 'status', 'name', 'email', 'phone', 'country', 'trek', 'start_date', 'group_size', 'experience', 'subject', 'message']
  const csv = [head.join(','), ...rows.map((r) => [r.createdAt.toISOString(), r.type, r.status, r.name, r.email, r.phone, r.country, r.trekSlug, r.startDate, r.groupSize, r.experience, r.subject, r.message].map(q).join(','))].join('\n')
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="enquiries.csv"' } })
})

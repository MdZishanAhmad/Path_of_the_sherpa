import { prisma } from '@/lib/prisma'
import { admin } from '@/lib/api'

export const dynamic = 'force-dynamic'
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

export const GET = admin(async () => {
  const rows = await prisma.subscriber.findMany({ orderBy: { createdAt: 'desc' } })
  const csv = ['email,active,subscribed_at', ...rows.map((r) => [q(r.email), r.active, r.createdAt.toISOString()].join(','))].join('\n')
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="subscribers.csv"' } })
})

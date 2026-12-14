import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { getConfig } from '@/lib/resources'

export const dynamic = 'force-dynamic'

// Body: { ids: [3, 1, 2] } — saves the new order.
export const POST = admin(async (req, { params }) => {
  const cfg = getConfig(params.resource)
  if (!cfg.hasOrder) return json({ error: 'This list cannot be re-ordered.' }, 400)
  const { ids } = await req.json().catch(() => ({}))
  if (!Array.isArray(ids)) return json({ error: 'ids required' }, 400)
  await prisma.$transaction(ids.map((id, i) => prisma[cfg.model].update({ where: { id: Number(id) }, data: { order: i } })))
  return json({ ok: true })
})

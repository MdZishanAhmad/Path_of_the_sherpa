import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { coerce, getConfig, serialize, uniqueSlug } from '@/lib/resources'

export const dynamic = 'force-dynamic'
const idOf = (params) => {
  const id = Number(params.id)
  if (!Number.isInteger(id)) { const e = new Error('Bad id'); e.status = 400; throw e }
  return id
}

export const GET = admin(async (_req, { params }) => {
  const cfg = getConfig(params.resource)
  const row = await prisma[cfg.model].findUnique({ where: { id: idOf(params) } })
  if (!row) return json({ error: 'Not found.' }, 404)
  return json(serialize(cfg, row))
})

export const PUT = admin(async (req, { params }) => {
  const cfg = getConfig(params.resource)
  const id = idOf(params)
  const body = await req.json().catch(() => ({}))
  const data = coerce(cfg, body)
  const current = await prisma[cfg.model].findUnique({ where: { id } })
  if (!current) return json({ error: 'Not found.' }, 404)
  if (cfg.protectSystem && current.system) { delete data.slug; delete data.template; delete data.published }
  if (cfg.slugFrom && data.slug !== undefined) data.slug = await uniqueSlug(cfg, data.slug || current[cfg.slugFrom], id)
  const row = await prisma[cfg.model].update({ where: { id }, data })
  return json(serialize(cfg, row))
})

export const DELETE = admin(async (_req, { params }) => {
  const cfg = getConfig(params.resource)
  const id = idOf(params)
  const current = await prisma[cfg.model].findUnique({ where: { id } })
  if (!current) return json({ error: 'Not found.' }, 404)
  await prisma[cfg.model].delete({ where: { id } })
  await cfg.afterDelete?.(current)
  return json({ ok: true })
})

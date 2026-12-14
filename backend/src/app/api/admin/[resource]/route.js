import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { buildWhere, coerce, getConfig, serialize, uniqueSlug } from '@/lib/resources'

export const dynamic = 'force-dynamic'

export const GET = admin(async (req, { params }) => {
  const cfg = getConfig(params.resource)
  const sp = new URL(req.url).searchParams
  const where = buildWhere(cfg, sp)
  const all = sp.get('all') === '1'
  const pageSize = all ? 500 : Math.min(100, Math.max(1, Number(sp.get('pageSize')) || 20))
  const page = Math.max(1, Number(sp.get('page')) || 1)
  const delegate = prisma[cfg.model]
  const [total, items] = await Promise.all([
    delegate.count({ where }),
    delegate.findMany({ where, orderBy: cfg.orderBy, skip: all ? 0 : (page - 1) * pageSize, take: pageSize }),
  ])
  return json({ items: items.map((r) => serialize(cfg, r)), total, page, pageSize })
})

export const POST = admin(async (req, { params }) => {
  const cfg = getConfig(params.resource)
  if (cfg.noCreate) return json({ error: 'Not allowed.' }, 405)
  const body = await req.json().catch(() => ({}))
  const data = coerce(cfg, body, { create: true })
  if (cfg.slugFrom) data.slug = await uniqueSlug(cfg, data.slug || data[cfg.slugFrom])
  if (cfg.hasOrder && body.order === undefined) {
    const last = await prisma[cfg.model].findFirst({ orderBy: { order: 'desc' }, select: { order: true } })
    data.order = (last?.order ?? -1) + 1
  }
  if (cfg.model === 'page') { data.template = data.template || 'default' }
  const row = await prisma[cfg.model].create({ data })
  return json(serialize(cfg, row), 201)
})

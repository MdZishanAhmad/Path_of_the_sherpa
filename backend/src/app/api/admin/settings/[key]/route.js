import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { deepMerge, parseJson } from '@/lib/utils'
import { siteDefaults, listsDefaults, statsDefaults, packingDefaults } from '@/lib/defaults.mjs'

export const dynamic = 'force-dynamic'
const DEFAULTS = { site: siteDefaults, lists: listsDefaults, stats: statsDefaults, packing: packingDefaults }

const check = (key) => { if (!DEFAULTS[key]) { const e = new Error('Unknown setting'); e.status = 404; throw e } }

export const GET = admin(async (_req, { params }) => {
  check(params.key)
  const row = await prisma.setting.findUnique({ where: { key: params.key } })
  return json(deepMerge(DEFAULTS[params.key], parseJson(row?.value, {})))
})

export const PUT = admin(async (req, { params }) => {
  check(params.key)
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return json({ error: 'Invalid data.' }, 400)
  const value = JSON.stringify(body)
  await prisma.setting.upsert({ where: { key: params.key }, update: { value }, create: { key: params.key, value } })
  return json({ ok: true })
})

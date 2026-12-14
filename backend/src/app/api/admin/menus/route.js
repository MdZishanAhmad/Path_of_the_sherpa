import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { slugify } from '@/lib/utils'
import { loadMenus } from '@/lib/menus'

export const dynamic = 'force-dynamic'

export const GET = admin(async () => json(await loadMenus()))

// Create a new footer column.
export const POST = admin(async (req) => {
  const { title } = await req.json().catch(() => ({}))
  if (!title) return json({ error: 'Give the column a title.' }, 400)
  const last = await prisma.menu.findFirst({ orderBy: { order: 'desc' } })
  let key = `footer-${slugify(title) || 'links'}`
  if (await prisma.menu.findUnique({ where: { key } })) key = `${key}-${Date.now().toString(36)}`
  const m = await prisma.menu.create({ data: { key, title: String(title).slice(0, 60), location: 'footer', order: (last?.order ?? 0) + 1 } })
  return json({ id: m.id }, 201)
})

import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'

export const dynamic = 'force-dynamic'
const str = (v, max = 300) => String(v ?? '').trim().slice(0, max)
const item = (it) => ({ label: str(it.label, 80), url: str(it.url) || '/', description: str(it.description, 160), visible: it.visible !== false, newTab: !!it.newTab })

// Saves a whole menu (its settings and all its items, two levels deep) in one go.
export const PUT = admin(async (req, { params }) => {
  const id = Number(params.id)
  const body = await req.json().catch(() => null)
  if (!body) return json({ error: 'Invalid data.' }, 400)
  const menu = await prisma.menu.findUnique({ where: { id } })
  if (!menu) return json({ error: 'Not found.' }, 404)
  const items = Array.isArray(body.items) ? body.items.filter((i) => str(i.label)) : []

  await prisma.$transaction(async (tx) => {
    await tx.menu.update({
      where: { id },
      data: { title: str(body.title, 60) || menu.title, visible: body.visible !== false, autoSource: menu.location === 'footer' && ['treks', 'regions', 'activities'].includes(body.autoSource) ? body.autoSource : '' },
    })
    await tx.menuItem.deleteMany({ where: { menuId: id } })
    let order = 0
    for (const it of items) {
      const parent = await tx.menuItem.create({
        data: { menuId: id, order: order++, ...item(it), autoChildren: menu.location === 'header' && ['treks', 'regions', 'activities'].includes(it.autoChildren) ? it.autoChildren : '' },
      })
      let j = 0
      for (const c of (it.children || []).filter((c) => str(c.label))) {
        await tx.menuItem.create({ data: { menuId: id, parentId: parent.id, order: j++, ...item(c) } })
      }
    }
  })
  return json({ ok: true })
})

export const DELETE = admin(async (_req, { params }) => {
  const id = Number(params.id)
  const menu = await prisma.menu.findUnique({ where: { id } })
  if (!menu) return json({ error: 'Not found.' }, 404)
  if (menu.location === 'header') return json({ error: 'The main menu cannot be deleted.' }, 400)
  await prisma.menu.delete({ where: { id } })
  return json({ ok: true })
})

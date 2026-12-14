import { prisma } from './prisma'

// Menus with their items as a two-level tree (used by the admin menu manager).
export async function loadMenus() {
  const menus = await prisma.menu.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }], include: { items: { orderBy: [{ order: 'asc' }, { id: 'asc' }] } } })
  return menus.map((m) => ({
    id: m.id, key: m.key, title: m.title, location: m.location, autoSource: m.autoSource, visible: m.visible, order: m.order,
    items: m.items.filter((i) => !i.parentId).map((i) => ({
      label: i.label, url: i.url, description: i.description, visible: i.visible, newTab: i.newTab, autoChildren: i.autoChildren,
      children: m.items.filter((c) => c.parentId === i.id).map((c) => ({ label: c.label, url: c.url, description: c.description, visible: c.visible, newTab: c.newTab })),
    })),
  }))
}

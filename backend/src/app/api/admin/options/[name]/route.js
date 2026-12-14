import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { deepMerge, parseJson } from '@/lib/utils'
import { listsDefaults } from '@/lib/defaults.mjs'

export const dynamic = 'force-dynamic'

// Option lists for dropdowns in the admin forms.
export const GET = admin(async (_req, { params }) => {
  const n = params.name
  if (n === 'treks') {
    const rows = await prisma.trek.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }], select: { slug: true, name: true } })
    return json(rows.map((r) => ({ value: r.slug, label: r.name })))
  }
  if (n === 'regions') {
    const rows = await prisma.region.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }], select: { name: true } })
    return json(rows.map((r) => ({ value: r.name, label: r.name })))
  }
  if (n === 'activities') {
    const rows = await prisma.activity.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }], select: { name: true } })
    return json(rows.map((r) => ({ value: r.name, label: r.name })))
  }
  if (n === 'faqGroups') {
    const rows = await prisma.faqGroup.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] })
    return json(rows.map((r) => ({ value: r.id, label: r.name })))
  }
  if (n === 'links') {
    const [pages, treks, posts, regions, activities] = await Promise.all([
      prisma.page.findMany({ where: { published: true }, select: { slug: true, title: true } }),
      prisma.trek.findMany({ where: { published: true }, select: { slug: true, name: true } }),
      prisma.post.findMany({ where: { published: true }, select: { slug: true, title: true } }),
      prisma.region.findMany({ where: { published: true }, select: { slug: true, name: true } }),
      prisma.activity.findMany({ where: { published: true }, select: { slug: true, name: true } }),
    ])
    return json([
      { value: '/', label: 'Home' },
      ...pages.filter((p) => p.slug !== 'home').map((p) => ({ value: `/${p.slug}`, label: `Page: ${p.title}` })),
      ...regions.map((r) => ({ value: `/regions/${r.slug}`, label: `Region: ${r.name}` })),
      ...activities.map((a) => ({ value: `/activities/${a.slug}`, label: `Activity: ${a.name}` })),
      ...treks.map((t) => ({ value: `/treks/${t.slug}`, label: `Trek: ${t.name}` })),
      ...posts.map((p) => ({ value: `/blog/${p.slug}`, label: `Article: ${p.title}` })),
    ])
  }
  if (n in listsDefaults) {
    const row = await prisma.setting.findUnique({ where: { key: 'lists' } })
    const lists = deepMerge(listsDefaults, parseJson(row?.value, {}))
    return json((lists[n] || []).map((v) => ({ value: v, label: v })))
  }
  return json([])
})

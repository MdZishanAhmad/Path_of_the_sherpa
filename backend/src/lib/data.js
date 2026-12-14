// Database access for the public JSON API. Everything the React website shows comes from here.
import { prisma } from './prisma'
import { siteDefaults, listsDefaults, statsDefaults, packingDefaults, pagesSeed } from './defaults.mjs'
import { deepMerge, parseJson, formatDate, monthYear, phoneHref, whatsappUrl } from './utils'

const cache = (fn) => fn // (kept so the helpers read like request-scoped caches; no caching needed here)

// ---- settings -------------------------------------------------------------------------------
const settingDefaults = { site: siteDefaults, lists: listsDefaults, stats: statsDefaults, packing: packingDefaults }

export const getSetting = cache(async (key) => {
  const row = await prisma.setting.findUnique({ where: { key } })
  return deepMerge(settingDefaults[key] || {}, parseJson(row?.value, {}))
})
export const getSite = cache(async () => {
  const s = await getSetting('site')
  return { ...s, phoneHref: phoneHref(s.contact.phone), whatsappUrl: whatsappUrl(s.contact.whatsapp) }
})
export const getLists = () => getSetting('lists')
export const getStats = async () => (await getSetting('stats')).items || []
export const getPacking = async () => (await getSetting('packing')).items || []

// ---- pages ----------------------------------------------------------------------------------
export async function getPage(slug) {
  const row = await prisma.page.findUnique({ where: { slug } })
  const seed = pagesSeed.find((p) => p.slug === slug)
  if (!row && !seed) return null
  if (row && row.published === false && !row.system) return null
  const base = row || { ...seed, content: seed.content || '', heroTitle: seed.heroTitle || '', heroSub: seed.heroSub || '', heroImage: seed.heroImage || '', seoTitle: seed.seoTitle || '', seoDescription: seed.seoDescription || '' }
  const data = deepMerge(seed?.data || {}, row ? parseJson(row.data, {}) : {})
  return {
    slug: base.slug, title: base.title, template: base.template, system: !!base.system,
    heroTitle: base.heroTitle || seed?.heroTitle || base.title, heroSub: base.heroSub ?? seed?.heroSub ?? '', heroImage: base.heroImage || '',
    content: base.content || '', seoTitle: base.seoTitle || '', seoDescription: base.seoDescription || '', data,
  }
}

// ---- regions & activities -------------------------------------------------------------------
const shapeGroup = (r) => ({ ...r })
export async function getRegions({ home = false } = {}) {
  const rows = await prisma.region.findMany({ where: { published: true, ...(home ? { showOnHome: true } : {}) }, orderBy: [{ order: 'asc' }, { id: 'asc' }] })
  const treks = await prisma.trek.groupBy({ by: ['region'], where: { published: true }, _count: { _all: true }, _min: { price: true } })
  const c = Object.fromEntries(treks.map((t) => [t.region, { count: t._count._all, from: t._min.price }]))
  return rows.map((r) => ({ ...shapeGroup(r), trekCount: c[r.name]?.count || 0, fromPrice: c[r.name]?.from || 0 }))
}
export async function getActivities() {
  const rows = await prisma.activity.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] })
  const treks = await prisma.trek.groupBy({ by: ['activity'], where: { published: true }, _count: { _all: true } })
  const c = Object.fromEntries(treks.map((t) => [t.activity, t._count._all]))
  return rows.map((a) => ({ ...a, trekCount: c[a.name] || 0 }))
}

// ---- treks & reviews ------------------------------------------------------------------------
export function normalizeTrek(t, rating) {
  return {
    ...t, createdAt: undefined, updatedAt: undefined,
    highlights: parseJson(t.highlights, []), itinerary: parseJson(t.itinerary, []), includes: parseJson(t.includes, []), excludes: parseJson(t.excludes, []), faqs: parseJson(t.faqs, []),
    whyChoose: parseJson(t.whyChoose, []), bestMonths: parseJson(t.bestMonths, []), groupPrices: parseJson(t.groupPrices, []), permits: parseJson(t.permits, []), gallery: parseJson(t.gallery, []),
    avg: rating?.avg || 0, count: rating?.count || 0,
  }
}
export const slimTrek = (t) => ({ slug: t.slug, name: t.name, region: t.region, activity: t.activity, img: t.img, tagline: t.tagline, alt: t.alt, maxAltM: t.maxAltM, days: t.days, daysNum: t.daysNum, diff: t.diff, price: t.price, featured: t.featured, season: t.season, avg: t.avg, count: t.count })

export async function getRatings() {
  const groups = await prisma.review.groupBy({ by: ['trekSlug'], where: { status: 'approved' }, _avg: { rating: true }, _count: { _all: true } })
  const map = {}
  let sum = 0, total = 0
  for (const g of groups) { map[g.trekSlug] = { avg: g._avg.rating || 0, count: g._count._all }; sum += (g._avg.rating || 0) * g._count._all; total += g._count._all }
  return { map, all: { avg: total ? sum / total : 0, count: total } }
}
export async function getTreks() {
  const [rows, ratings] = await Promise.all([prisma.trek.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] }), getRatings()])
  return rows.map((t) => normalizeTrek(t, ratings.map[t.slug]))
}
export async function getTrek(slug) {
  const t = await prisma.trek.findUnique({ where: { slug } })
  if (!t || !t.published) return null
  return normalizeTrek(t, (await getRatings()).map[slug])
}

const shapeReview = (r) => ({ id: r.id, name: r.name, country: r.country, trek: r.trekSlug, rating: r.rating, title: r.title, text: r.text, source: r.source || 'website', date: monthYear(r.createdAt) })
export async function getReviews({ trek, featured, limit, source } = {}) {
  const rows = await prisma.review.findMany({
    where: { status: 'approved', ...(trek ? { trekSlug: trek } : {}), ...(featured ? { featured: true } : {}), ...(source ? { source } : {}) },
    orderBy: { createdAt: 'desc' }, ...(limit ? { take: limit } : {}),
  })
  return rows.map(shapeReview)
}
export async function getReviewSummary() {
  const [site, rows] = await Promise.all([getSite(), prisma.review.findMany({ where: { status: 'approved' }, select: { rating: true, source: true } })])
  const dist = [5, 4, 3, 2, 1].map((s) => [s, rows.filter((r) => r.rating === s).length])
  const bySource = {}
  for (const src of ['google', 'tripadvisor', 'website']) {
    const l = rows.filter((r) => r.source === src)
    bySource[src] = { shown: l.length, avg: l.length ? l.reduce((a, r) => a + r.rating, 0) / l.length : 0 }
  }
  const total = rows.length
  return { count: total, avg: total ? rows.reduce((a, r) => a + r.rating, 0) / total : 0, dist, bySource, sources: site.reviewSources }
}

// ---- blog, team, faq, gallery ---------------------------------------------------------------
const shapePost = (p) => ({ slug: p.slug, title: p.title, category: p.category, author: p.author, img: p.img, excerpt: p.excerpt, content: p.content, readTime: p.readTime, date: formatDate(p.publishedAt), iso: p.publishedAt.toISOString(), seoTitle: p.seoTitle, seoDescription: p.seoDescription })
export async function getPosts({ limit } = {}) {
  const rows = await prisma.post.findMany({ where: { published: true, publishedAt: { lte: new Date() } }, orderBy: { publishedAt: 'desc' }, ...(limit ? { take: limit } : {}) })
  return rows.map(shapePost)
}
export async function getPost(slug) {
  const p = await prisma.post.findUnique({ where: { slug } })
  return p && p.published && p.publishedAt <= new Date() ? shapePost(p) : null
}
export async function getTeam() {
  const rows = await prisma.teamMember.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] })
  return rows.map((m) => ({ ...m, languages: parseJson(m.languages, []), certs: parseJson(m.certs, []) }))
}
export async function getFaqGroups() {
  const groups = await prisma.faqGroup.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }], include: { faqs: { where: { published: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] } } })
  return groups.filter((g) => g.faqs.length).map((g) => ({ id: g.id, name: g.name, items: g.faqs.map((f) => ({ id: f.id, q: f.question, a: f.answer })) }))
}
export async function getHomeFaqs() {
  const rows = await prisma.faq.findMany({ where: { showOnHome: true, published: true }, orderBy: [{ groupId: 'asc' }, { order: 'asc' }] })
  return rows.map((f) => ({ id: f.id, q: f.question, a: f.answer }))
}
export async function getGallery({ limit } = {}) {
  return prisma.galleryItem.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }], ...(limit ? { take: limit } : {}) })
}

// ---- navigation -----------------------------------------------------------------------------
const trekLink = (t) => ({ label: t.name, url: `/treks/${t.slug}`, description: `${t.days} · ${t.alt}`, img: t.img, price: t.price, diff: t.diff })

export async function getMenus() {
  const [menus, treks, regions, activities] = await Promise.all([
    prisma.menu.findMany({ where: { visible: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }], include: { items: { where: { visible: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] } } }),
    getTreks(), getRegions(), getActivities(),
  ])
  const shape = (it) => ({ id: it.id, label: it.label, url: it.url, description: it.description, newTab: it.newTab })
  const mega = (it) => {
    if (it.autoChildren === 'treks') return { type: 'treks', all: { label: 'View all treks', url: it.url }, groups: regions.map((r) => ({ label: r.name, url: `/regions/${r.slug}`, img: r.img, summary: r.tagline, meta: [r.daysRange, r.maxAlt].filter(Boolean).join(' · '), items: treks.filter((t) => t.region === r.name).map(trekLink) })) }
    if (it.autoChildren === 'activities') return { type: 'activities', all: { label: 'All activities', url: it.url }, groups: activities.map((a) => ({ label: a.name, url: `/activities/${a.slug}`, img: a.img, icon: a.icon, summary: a.tagline, items: treks.filter((t) => t.activity === a.name).map(trekLink) })) }
    if (it.autoChildren === 'regions') return { type: 'regions', all: { label: 'All regions', url: it.url }, groups: regions.map((r) => ({ label: r.name, url: `/regions/${r.slug}`, img: r.img, summary: r.tagline, items: [] })) }
    return null
  }
  const build = (m) => m.items.filter((i) => !i.parentId).map((it) => ({ ...shape(it), mega: mega(it), children: m.items.filter((c) => c.parentId === it.id).map(shape) }))
  const header = menus.find((m) => m.location === 'header')
  const footerAuto = (src) => (src === 'treks' ? treks.map((t) => ({ label: t.name, url: `/treks/${t.slug}` })) : src === 'regions' ? regions.map((r) => ({ label: r.name, url: `/regions/${r.slug}` })) : src === 'activities' ? activities.map((a) => ({ label: a.name, url: `/activities/${a.slug}` })) : [])
  const footer = menus.filter((m) => m.location === 'footer').map((m) => ({
    key: m.key, title: m.title, auto: footerAuto(m.autoSource), allLink: m.autoSource === 'treks' ? { label: 'All treks', url: '/treks' } : m.autoSource === 'regions' ? { label: 'All regions', url: '/regions' } : m.autoSource === 'activities' ? { label: 'All activities', url: '/activities' } : null,
    links: m.items.filter((i) => !i.parentId).map(shape),
  }))
  return { header: header ? build(header) : [], footer }
}

// ---- bundles --------------------------------------------------------------------------------
export async function getBootstrap() {
  const [site, menus, lists, stats, packing] = await Promise.all([getSite(), getMenus(), getLists(), getStats(), getPacking()])
  return { site, menus, lists, stats, packing }
}
export async function getHome() {
  const [page, treks, regions, posts, gallery, faqs, reviews, summary] = await Promise.all([
    getPage('home'), getTreks(), getRegions({ home: true }), getPosts({ limit: 3 }), getGallery({ limit: 5 }), getHomeFaqs(), getReviews({ featured: true, limit: 9 }), getReviewSummary(),
  ])
  return { page, treks: treks.map(slimTrek), regions, posts, gallery, faqs, reviews, summary }
}

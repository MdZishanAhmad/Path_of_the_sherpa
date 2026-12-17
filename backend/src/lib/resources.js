// Generic CRUD configuration for the admin API.
// Field types: s=string i=int b=boolean j=json h=rich-text html d=date
import { unlink } from 'fs/promises'
import path from 'path'
import { prisma } from './prisma'
import { cleanHtml } from './sanitize'
import { slugify, parseJson } from './utils'

export const uploadDir = () => path.resolve(process.env.UPLOAD_DIR || './uploads')

export const RESOURCES = {
  treks: {
    model: 'trek', search: ['name', 'region', 'tagline', 'slug'], filters: { published: 'b', region: 's', diff: 's' },
    orderBy: [{ order: 'asc' }, { id: 'asc' }], slugFrom: 'name', required: ['name'], hasOrder: true,
    fields: { slug: 's', name: 's', region: 's', img: 's', tagline: 's', alt: 's', maxAltM: 'i', days: 's', daysNum: 'i', diff: 's', price: 'i', season: 's', groupSize: 's', startEnd: 's', accommodation: 's', transport: 's', featured: 'b', published: 'b', order: 'i', overview: 'h', highlights: 'j', itinerary: 'j', includes: 'j', excludes: 'j', faqs: 'j', seoTitle: 's', seoDescription: 's',
      activity: 's', intro: 's', whyChoose: 'j', routeMap: 's', routeMapNote: 's', diffFitness: 's', diffWalking: 's', diffTerrain: 's', diffAltitude: 's', difficultyText: 'h', bestTime: 'h', bestMonths: 'j',
      groupPrices: 'j', privatePrice: 'i', costNote: 's', accommodationText: 'h', foodText: 'h', transportText: 'h', permits: 'j', permitsText: 'h', packingText: 'h', altitudeText: 'h', safetyText: 'h', gallery: 'j' },
    jsonDefaults: { highlights: [], itinerary: [], includes: [], excludes: [], faqs: [], whyChoose: [], bestMonths: [], groupPrices: [], permits: [], gallery: [] },
  },
  regions: {
    model: 'region', search: ['name', 'tagline', 'slug'], filters: { published: 'b' },
    orderBy: [{ order: 'asc' }, { id: 'asc' }], slugFrom: 'name', required: ['name'], hasOrder: true,
    fields: { slug: 's', name: 's', tagline: 's', summary: 's', img: 's', heroImage: 's', maxAlt: 's', daysRange: 's', content: 'h', showOnHome: 'b', published: 'b', order: 'i', seoTitle: 's', seoDescription: 's' },
  },
  activities: {
    model: 'activity', search: ['name', 'tagline', 'slug'], filters: { published: 'b' },
    orderBy: [{ order: 'asc' }, { id: 'asc' }], slugFrom: 'name', required: ['name'], hasOrder: true,
    fields: { slug: 's', name: 's', icon: 's', tagline: 's', summary: 's', img: 's', heroImage: 's', content: 'h', published: 'b', order: 'i', seoTitle: 's', seoDescription: 's' },
  },
  posts: {
    model: 'post', search: ['title', 'excerpt', 'category', 'author'], filters: { published: 'b', category: 's' },
    orderBy: [{ publishedAt: 'desc' }], slugFrom: 'title', required: ['title'],
    fields: { slug: 's', title: 's', category: 's', author: 's', img: 's', excerpt: 's', content: 'h', readTime: 'i', published: 'b', publishedAt: 'd', seoTitle: 's', seoDescription: 's' },
  },
  team: {
    model: 'teamMember', search: ['name', 'role', 'specialty'], filters: { published: 'b' },
    orderBy: [{ order: 'asc' }, { id: 'asc' }], slugFrom: 'name', required: ['name'], hasOrder: true,
    fields: { slug: 's', name: 's', role: 's', exp: 's', specialty: 's', languages: 'j', certs: 'j', bio: 's', photo: 's', order: 'i', published: 'b' },
    jsonDefaults: { languages: [], certs: [] },
  },
  reviews: {
    model: 'review', search: ['name', 'title', 'text', 'country'], filters: { status: 's', trekSlug: 's', source: 's' },
    orderBy: [{ createdAt: 'desc' }], required: ['name', 'text'],
    fields: { name: 's', country: 's', trekSlug: 's', rating: 'i', title: 's', text: 's', status: 's', source: 's', featured: 'b', createdAt: 'd' },
  },
  faqs: {
    model: 'faq', search: ['question', 'answer'], filters: { groupId: 'i', published: 'b' },
    orderBy: [{ groupId: 'asc' }, { order: 'asc' }, { id: 'asc' }], required: ['question', 'groupId'], hasOrder: true,
    fields: { groupId: 'i', question: 's', answer: 'h', order: 'i', showOnHome: 'b', published: 'b' },
  },
  'faq-groups': {
    model: 'faqGroup', search: ['name'], orderBy: [{ order: 'asc' }, { id: 'asc' }], required: ['name'], hasOrder: true,
    fields: { name: 's', order: 'i' },
  },
  gallery: {
    model: 'galleryItem', search: ['caption', 'tag'], filters: { tag: 's', published: 'b' },
    orderBy: [{ order: 'asc' }, { id: 'asc' }], required: ['img'], hasOrder: true,
    fields: { img: 's', caption: 's', tag: 's', order: 'i', published: 'b' },
  },
  pages: {
    model: 'page', search: ['title', 'slug'], filters: { template: 's', published: 'b' },
    orderBy: [{ system: 'desc' }, { id: 'asc' }], slugFrom: 'title', required: ['title'],
    fields: { slug: 's', title: 's', template: 's', heroTitle: 's', heroSub: 's', heroImage: 's', content: 'h', data: 'j', seoTitle: 's', seoDescription: 's', published: 'b' },
    jsonDefaults: { data: {} },
    protectSystem: true,
  },
  enquiries: {
    model: 'enquiry', search: ['name', 'email', 'message', 'subject'], filters: { status: 's', type: 's' },
    orderBy: [{ createdAt: 'desc' }], noCreate: true,
    fields: { status: 's', notes: 's' },
  },
  subscribers: {
    model: 'subscriber', search: ['email'], filters: { active: 'b' },
    orderBy: [{ createdAt: 'desc' }], required: ['email'],
    fields: { email: 's', active: 'b' },
  },
  media: {
    model: 'media', search: ['originalName', 'alt', 'filename', 'folder'], filters: { folder: 's' }, orderBy: [{ createdAt: 'desc' }], noCreate: true,
    fields: { alt: 's', folder: 's' },
    async afterDelete(row) { try { await unlink(path.join(uploadDir(), row.filename)) } catch { /* already gone */ } },
  },
}

// Allowed values written by the admin for fixed-choice fields.
const ENUMS = {
  review: { status: ['pending', 'approved', 'rejected'], source: ['website', 'google', 'tripadvisor'] },
  enquiry: { status: ['new', 'read', 'replied', 'archived'] },
}

export function getConfig(name) {
  const cfg = RESOURCES[name]
  if (!cfg) { const e = new Error('Unknown resource'); e.status = 404; throw e }
  return cfg
}

export function coerce(cfg, body, { create = false } = {}) {
  const data = {}
  for (const [k, t] of Object.entries(cfg.fields)) {
    if (!(k in body)) continue
    let v = body[k]
    if (t === 's') v = v == null ? '' : String(v).trim()
    else if (t === 'i') v = Number.isFinite(Number(v)) ? Math.round(Number(v)) : 0
    else if (t === 'b') v = v === true || v === 'true' || v === 1 || v === '1'
    else if (t === 'h') v = cleanHtml(v)
    else if (t === 'd') { const d = new Date(v); if (isNaN(d)) continue; v = d }
    else if (t === 'j') {
      if (typeof v === 'string') { try { v = JSON.parse(v) } catch { v = cfg.jsonDefaults?.[k] ?? [] } }
      v = JSON.stringify(v ?? cfg.jsonDefaults?.[k] ?? [])
    }
    const allowed = ENUMS[cfg.model]?.[k]
    if (allowed && !allowed.includes(v)) continue
    data[k] = v
  }
  if (create) for (const r of cfg.required || []) {
    if (data[r] === undefined || data[r] === '' || data[r] === 0) { const e = new Error(`“${r}” is required.`); e.status = 400; throw e }
  }
  return data
}

export function serialize(cfg, row) {
  if (!row) return row
  const out = { ...row }
  for (const [k, t] of Object.entries(cfg.fields)) {
    if (t === 'j') out[k] = parseJson(row[k], cfg.jsonDefaults?.[k] ?? [])
  }
  for (const [k, v] of Object.entries(out)) if (v instanceof Date) out[k] = v.toISOString()
  return out
}

// Addresses that already belong to built-in routes — a custom page can't use them.
const RESERVED = ['admin', 'api', 'media', 'treks', 'blog', 'about', 'team', 'reviews', 'gallery', 'faq', 'contact', 'book', 'home', 'sitemap', 'robots', 'regions', 'activities']

export async function uniqueSlug(cfg, base, ignoreId) {
  const delegate = prisma[cfg.model]
  let root = slugify(base) || 'item'
  if (cfg.model === 'page' && RESERVED.includes(root)) {
    const current = ignoreId ? await delegate.findUnique({ where: { id: ignoreId } }) : null
    if (!(current && current.slug === root)) root = `${root}-page`
  }
  let slug = root
  for (let n = 2; n < 200; n++) {
    const hit = await delegate.findUnique({ where: { slug } })
    if (!hit || hit.id === ignoreId) return slug
    slug = `${root}-${n}`
  }
  return `${root}-${Date.now()}`
}

export function buildWhere(cfg, params) {
  const where = {}
  for (const [k, t] of Object.entries(cfg.filters || {})) {
    const v = params.get(k)
    if (v === null || v === '') continue
    where[k] = t === 'b' ? v === 'true' : t === 'i' ? Number(v) : v
  }
  const q = params.get('q')?.trim()
  if (q && cfg.search?.length) where.OR = cfg.search.map((f) => ({ [f]: { contains: q } }))
  return where
}

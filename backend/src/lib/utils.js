export const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`

export const diffClass = (d) => ({ Moderate: 'moderate', Challenging: 'challenging', Strenuous: 'strenuous', Easy: 'easy' }[d] || 'moderate')

export const slugify = (s) =>
  String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export function parseJson(value, fallback) {
  if (value && typeof value !== 'string') return value
  try { return value ? JSON.parse(value) : fallback } catch { return fallback }
}

export const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v)

// Objects are merged key by key; arrays and primitives from `over` replace `base`.
export function deepMerge(base, over) {
  if (!isPlainObject(base)) return over === undefined || over === null ? base : over
  const out = { ...base }
  if (!isPlainObject(over)) return out
  for (const k of Object.keys(over)) {
    const v = over[k]
    if (v === undefined || v === null) continue
    out[k] = isPlainObject(base[k]) && isPlainObject(v) ? deepMerge(base[k], v) : v
  }
  return out
}

export const formatDate = (d, opts = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  const date = d instanceof Date ? d : new Date(d)
  return isNaN(date) ? '' : date.toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' })
}
export const monthYear = (d) => formatDate(d, { month: 'short', year: 'numeric' })

export const digits = (s) => String(s || '').replace(/[^\d]/g, '')
export const phoneHref = (phone) => `tel:+${digits(phone)}`
export const whatsappUrl = (n) => `https://wa.me/${digits(n)}`

export const isExternal = (url) => /^(https?:)?\/\//i.test(url || '')
export const isSpecialLink = (url) => /^(mailto:|tel:|#)/i.test(url || '')

export const siteUrl = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

// Splits "line one\nline two" into [line one, <br/>, line two] — used for editable headings.
export const lines = (text) => String(text || '').split('\n')

// Adds id="" attributes to <h2> headings and returns them for a table of contents.
export function addHeadingIds(html) {
  const heads = []
  const used = new Set()
  const out = String(html || '').replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (m, attrs, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim()
    let id = slugify(text) || 'section'
    let n = 2
    while (used.has(id)) id = `${slugify(text)}-${n++}`
    used.add(id)
    heads.push({ id, text })
    return `<h2${attrs.replace(/\sid="[^"]*"/, '')} id="${id}">${inner}</h2>`
  })
  return { html: out, heads }
}

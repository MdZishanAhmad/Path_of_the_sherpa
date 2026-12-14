export const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`
export const diffClass = (d) => ({ Moderate: 'moderate', Challenging: 'challenging', Strenuous: 'strenuous', Easy: 'easy' }[d] || 'moderate')
export const isExternal = (u) => /^(https?:)?\/\//i.test(u || '')
export const isSpecial = (u) => /^(mailto:|tel:|#)/i.test(u || '')
export const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// Adds ids to <h2> headings of rich text and returns them for a table of contents.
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
export const stripHtml = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
export const hasText = (h) => stripHtml(h).length > 0

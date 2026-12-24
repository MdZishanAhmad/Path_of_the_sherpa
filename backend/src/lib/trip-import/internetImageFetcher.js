import crypto from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { prisma } from '@/lib/prisma'
import { uploadDir } from '@/lib/resources'
import { getBotConfig } from './botConfig'

const MAX_REMOTE_IMAGE_BYTES = 8 * 1024 * 1024
const EXCLUDED_TERMS = [
  'map', 'locator', 'diagram', 'chart', 'altitude', 'elevation', 'profile', 'graph',
  'flag', 'coat_of_arms', 'logo', 'icon', 'stamp', 'route_map',
  'istock', 'shutterstock', 'alamy', 'getty', 'dreamstime', '123rf', 'watermark',
]

const LOCAL_FALLBACK_CATALOG = [
  { url: '/images/everest-base-camp.jpg', keywords: ['everest', 'ebc', 'khumbu', 'kala patthar', 'gokyo', 'lukla', 'namche', 'island peak', 'ama dablam'] },
  { url: '/images/annapurna-circuit.jpg', keywords: ['annapurna', 'abc', 'thorong', 'poon hill', 'mardi', 'machapuchare', 'pokhara', 'jomsom'] },
  { url: '/images/langtang-valley.jpg', keywords: ['langtang', 'kyanjin', 'tamang', 'gosainkunda', 'helambu', 'rasuwa'] },
  { url: '/images/manaslu-circuit.jpg', keywords: ['manaslu', 'larkya', 'tsum', 'sama gaon'] },
  { url: '/images/mustang-region.jpg', keywords: ['mustang', 'lo manthang', 'kagbeni', 'upper mustang'] },
  { url: '/images/dolpo-region.jpg', keywords: ['dolpo', 'phoksundo', 'shey'] },
  { url: '/images/himalaya-hero.jpg', keywords: ['nepal', 'himalaya', 'trek', 'peak', 'mountain'] },
]

function sanitizeQuery(raw) {
  const words = String(raw || '')
    .replace(/\b\d+\s*days?\b/gi, ' ')
    .replace(/\b(trek|trekking|tour|tours|expedition|region|area|short|classic|luxury|budget|private|group|from|with|via|and|the|nepal)\b/gi, ' ')
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const deduped = []
  for (const w of words) {
    if (!deduped.some((x) => x.toLowerCase() === w.toLowerCase())) deduped.push(w)
  }
  return deduped.join(' ').slice(0, 80)
}

function slugPart(raw) {
  return String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36)
}

async function searchUnsplash(query, key) {
  if (!key) return []
  try {
    const url = new URL('https://api.unsplash.com/search/photos')
    url.searchParams.set('query', query)
    url.searchParams.set('orientation', 'landscape')
    url.searchParams.set('per_page', '4')
    const res = await fetch(url.toString(), { headers: { Authorization: `Client-ID ${key}` }, signal: AbortSignal.timeout(7000) })
    if (!res.ok) return []
    const data = await res.json()
    return (data.results || []).map((r) => r.urls?.regular || r.urls?.full || '').filter(Boolean)
  } catch { return [] }
}

async function searchPexels(query, key) {
  if (!key) return []
  try {
    const url = new URL('https://api.pexels.com/v1/search')
    url.searchParams.set('query', query)
    url.searchParams.set('orientation', 'landscape')
    url.searchParams.set('per_page', '4')
    const res = await fetch(url.toString(), { headers: { Authorization: key }, signal: AbortSignal.timeout(7000) })
    if (!res.ok) return []
    const data = await res.json()
    return (data.photos || []).map((p) => p.src?.large2x || p.src?.large || '').filter(Boolean)
  } catch { return [] }
}

async function searchDuckDuckGoImages(query) {
  try {
    const q = `${query} Nepal mountain landscape`
    const pageRes = await fetch(`https://duckduckgo.com/?q=${encodeURIComponent(q)}&iax=images&ia=images`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' },
      signal: AbortSignal.timeout(4500),
    })
    if (!pageRes.ok) return []
    const html = await pageRes.text()
    const vqdMatch = html.match(/vqd=["']([^"']+)["']/) || html.match(/vqd=([0-9-]+)/)
    if (!vqdMatch) return []

    const apiUrl = `https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(q)}&vqd=${encodeURIComponent(vqdMatch[1])}&f=,,,type:photo,layout:Wide&p=1`
    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Referer: 'https://duckduckgo.com/',
      },
      signal: AbortSignal.timeout(4500),
    })
    if (!res.ok) return []
    const data = await res.json()
    return (data.results || [])
      .filter((r) => {
        const hay = `${r.title || ''} ${r.image || ''}`.toLowerCase()
        if (EXCLUDED_TERMS.some((term) => hay.includes(term))) return false
        return (r.width || 0) >= 700 && (r.width || 0) >= (r.height || 0)
      })
      .slice(0, 6)
      .map((r) => r.image)
      .filter(Boolean)
  } catch {
    return []
  }
}

async function searchWikimediaCommons(query) {
  try {
    const url = new URL('https://commons.wikimedia.org/w/api.php')
    url.searchParams.set('action', 'query')
    url.searchParams.set('generator', 'search')
    url.searchParams.set('gsrnamespace', '6')
    url.searchParams.set('gsrsearch', `${query} Nepal`)
    url.searchParams.set('gsrlimit', '8')
    url.searchParams.set('prop', 'imageinfo')
    url.searchParams.set('iiprop', 'url|mime|size')
    url.searchParams.set('iiurlwidth', '1600')
    url.searchParams.set('format', 'json')

    const res = await fetch(url.toString(), {
      headers: { 'User-Agent': 'PathOfTheSherpa-BotImporter/3.0' },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return []

    const data = await res.json()
    const pages = Object.values(data.query?.pages || {})
    const scored = []
    const allowTibet = /\b(tibet|lhasa|kailash)\b/i.test(query)
    const queryTokens = query.toLowerCase().split(/\s+/).filter((w) => w.length >= 3)

    for (const page of pages) {
      const titleLower = (page.title || '').toLowerCase()
      if (EXCLUDED_TERMS.some((term) => titleLower.includes(term))) continue
      if (!allowTibet && /\b(tibet|lhasa|potala|kailash)\b/.test(titleLower)) continue
      const info = page.imageinfo?.[0]
      if (!info) continue
      const mime = (info.mime || '').toLowerCase()
      if (mime !== 'image/jpeg' && mime !== 'image/png' && mime !== 'image/webp') continue
      const w = info.width || 0
      const h = info.height || 0
      if (w < 800 || h < 500 || w < h) continue
      const picked = info.thumburl || info.url
      if (!picked) continue
      const tokenHits = queryTokens.filter((t) => titleLower.includes(t)).length
      scored.push({ url: picked, score: tokenHits })
    }

    scored.sort((a, b) => b.score - a.score)
    return scored.map((s) => s.url)
  } catch { return [] }
}

const MIME_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }

async function downloadAndSaveToMediaLibrary(imageUrl, labelSlug, altText = '') {
  const hash = crypto.createHash('sha256').update(imageUrl).digest('hex').slice(0, 10)
  const safeStem = slugPart(labelSlug) || 'himalaya'

  const existing = await prisma.media.findFirst({ where: { filename: { startsWith: `bot-${safeStem}-${hash}` } } })
  if (existing) return `/media/${existing.filename}`

  try {
    const res = await fetch(imageUrl, {
      headers: { 'User-Agent': 'PathOfTheSherpa-BotImporter/3.0' },
      redirect: 'follow',
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return null

    const ctype = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    const ext = MIME_EXT[ctype]
    if (!ext) return null

    const arrayBuf = await res.arrayBuffer()
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_REMOTE_IMAGE_BYTES) return null

    const buf = Buffer.from(arrayBuf)
    const filename = `bot-${safeStem}-${hash}${ext}`
    await mkdir(uploadDir(), { recursive: true })
    await writeFile(path.join(uploadDir(), filename), buf)

    await prisma.media.create({
      data: {
        filename,
        originalName: `${safeStem}${ext}`,
        mime: ctype,
        size: buf.length,
        alt: String(altText || labelSlug).slice(0, 140),
        folder: 'Bot Imports',
      },
    })

    return `/media/${filename}`
  } catch {
    return null
  }
}

export function pickLocalFallbackImage(haystack) {
  const lower = String(haystack || '').toLowerCase()
  let best = LOCAL_FALLBACK_CATALOG[LOCAL_FALLBACK_CATALOG.length - 1]
  let bestScore = 0
  for (const item of LOCAL_FALLBACK_CATALOG) {
    let score = 0
    for (const kw of item.keywords) {
      if (lower.includes(kw)) score += kw.length > 5 ? 3 : 2
    }
    if (score > bestScore) { bestScore = score; best = item }
  }
  return best.url
}

async function findMatchingLibraryImages(query, limit = 3) {
  const tokens = sanitizeQuery(query).toLowerCase().split(/\s+/).filter((t) => t.length >= 3)
  if (!tokens.length) return []
  try {
    const rows = await prisma.media.findMany({ orderBy: { createdAt: 'desc' }, take: 200 })
    const scored = []
    for (const row of rows) {
      const hay = `${row.folder} ${row.originalName} ${row.alt} ${row.filename}`.toLowerCase()
      if (EXCLUDED_TERMS.some((term) => hay.includes(term))) continue
      let score = 0
      for (const t of tokens) {
        if (hay.includes(t)) score += t.length > 5 ? 3 : 2
      }
      if (score >= 4) scored.push({ url: `/media/${row.filename}`, score })
    }
    scored.sort((a, b) => b.score - a.score)
    return scored.slice(0, limit).map((s) => s.url)
  } catch {
    return []
  }
}

export async function fetchAndCacheTrekImages({ query, fallbackQuery = '', labelSlug, limit = 2 }) {
  const cleanQuery = sanitizeQuery(query)
  if (!cleanQuery) return []

  const run = async () => {
    const cfg = await getBotConfig()
    const [ddgUrls, unsplashUrls, pexelsUrls, wikiUrls] = await Promise.all([
      searchDuckDuckGoImages(cleanQuery),
      searchUnsplash(cleanQuery, cfg.unsplashAccessKey),
      searchPexels(cleanQuery, cfg.pexelsApiKey),
      searchWikimediaCommons(cleanQuery),
    ])

    let combined = Array.from(new Set([...ddgUrls, ...unsplashUrls, ...pexelsUrls, ...wikiUrls]))
    if (!combined.length && fallbackQuery && sanitizeQuery(fallbackQuery) !== cleanQuery) {
      const cleanFallback = sanitizeQuery(fallbackQuery)
      if (cleanFallback) {
        const [d2, u2, p2, w2] = await Promise.all([
          searchDuckDuckGoImages(cleanFallback),
          searchUnsplash(cleanFallback, cfg.unsplashAccessKey),
          searchPexels(cleanFallback, cfg.pexelsApiKey),
          searchWikimediaCommons(cleanFallback),
        ])
        combined = Array.from(new Set([...d2, ...u2, ...p2, ...w2]))
      }
    }

    const candidates = combined.slice(0, Math.max(limit * 2, 4))
    const settled = await Promise.allSettled(
      candidates.map((remoteUrl) => downloadAndSaveToMediaLibrary(remoteUrl, labelSlug, query))
    )
    const cached = []
    for (const res of settled) {
      if (res.status === 'fulfilled' && res.value && !cached.includes(res.value)) {
        cached.push(res.value)
        if (cached.length >= limit) break
      }
    }

    if (cached.length < limit) {
      const libraryMatches = await findMatchingLibraryImages(cleanQuery, limit - cached.length)
      for (const url of libraryMatches) {
        if (!cached.includes(url)) cached.push(url)
      }
    }
    return cached
  }

  // Hard 7s cap so image fetching never stalls the import
  return Promise.race([
    run(),
    new Promise((resolve) => setTimeout(() => resolve([]), 7000)),
  ])
}

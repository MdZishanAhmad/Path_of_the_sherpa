import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { coerce, RESOURCES, uniqueSlug } from '@/lib/resources'
import { runPostBotExtraction, runTrekBotExtraction } from '@/lib/trip-import/botEngine'
import { extractUploadedFileSource, extractWebUrlSource } from '@/lib/trip-import/extractSource'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const parseBool = (raw, fallback = true) => {
  if (typeof raw === 'boolean') return raw
  if (raw === 'false' || raw === '0') return false
  if (raw === 'true' || raw === '1') return true
  return fallback
}

export const POST = admin(async (req) => {
  const ctype = req.headers.get('content-type') || ''
  let source
  let tone = 'editorial'
  let customTone = ''
  let contentType = 'trek'
  let duplicatePolicy = 'update_draft'
  let autoLinkMedia = true

  let rawUrl = ''
  let uploadedFile = null

  if (ctype.includes('multipart/form-data')) {
    const form = await req.formData()
    const fileVal = form.get('file')
    const urlVal = form.get('url')
    tone = String(form.get('tone') || 'editorial')
    customTone = String(form.get('customTone') || '')
    contentType = form.get('contentType') === 'post' ? 'post' : 'trek'
    const dup = String(form.get('duplicatePolicy') || 'update_draft')
    if (['skip', 'create_new', 'update_draft'].includes(dup)) duplicatePolicy = dup
    autoLinkMedia = parseBool(form.get('autoLinkMedia'), true)
    if (fileVal && typeof fileVal === 'object' && fileVal.size > 0 && fileVal.arrayBuffer) uploadedFile = fileVal
    else if (typeof urlVal === 'string') rawUrl = urlVal
  } else {
    const body = await req.json().catch(() => ({}))
    if (body.tone) tone = String(body.tone)
    if (body.customTone) customTone = String(body.customTone)
    if (body.contentType === 'post') contentType = 'post'
    if (['skip', 'create_new', 'update_draft'].includes(body.duplicatePolicy)) duplicatePolicy = body.duplicatePolicy
    autoLinkMedia = parseBool(body.autoLinkMedia, true)
    rawUrl = String(body.url || '')
  }

  try {
    if (uploadedFile) {
      const buffer = Buffer.from(await uploadedFile.arrayBuffer())
      source = extractUploadedFileSource(buffer, uploadedFile.name)
    } else if (rawUrl.trim()) {
      source = await extractWebUrlSource(rawUrl)
    } else {
      return json({ ok: false, error: 'Provide a PDF/DOCX file or a valid URL.' }, 400)
    }

    // ---- BLOG POST BRANCH ----
    if (contentType === 'post') {
      const result = await runPostBotExtraction({ source, tone, customTone, autoLinkMedia })
      const cfg = RESOURCES.posts
      const p = result.post
      const baseSlug = p.slug || `article-${Date.now()}`
      const existing = await prisma.post.findUnique({ where: { slug: baseSlug }, select: { id: true, title: true, slug: true, published: true } })

      if (existing) {
        if (duplicatePolicy === 'skip') {
          return json({
            ok: true, contentType, action: 'skipped',
            reason: `Skipped — article "${existing.slug}" already exists.`,
            created: { id: existing.id, name: existing.title, slug: existing.slug },
            editHref: `/admin/posts/${existing.id}`,
            ...metaSummary(result),
          })
        }
        if (duplicatePolicy === 'update_draft') {
          if (existing.published) {
            return json({
              ok: true, contentType, action: 'skipped',
              reason: `Skipped — "${existing.slug}" is already published (protected from overwrite).`,
              created: { id: existing.id, name: existing.title, slug: existing.slug },
              editHref: `/admin/posts/${existing.id}`,
              ...metaSummary(result),
            })
          }
          const data = coerce(cfg, { ...p, published: false })
          delete data.slug
          const updated = await prisma.post.update({ where: { id: existing.id }, data, select: { id: true, title: true, slug: true } })
          return json({
            ok: true, contentType, action: 'updated',
            created: { id: updated.id, name: updated.title, slug: updated.slug },
            editHref: `/admin/posts/${updated.id}`,
            ...metaSummary(result),
          })
        }
      }

      const slug = await uniqueSlug(cfg, baseSlug)
      const data = coerce(cfg, { ...p, slug, published: false, publishedAt: new Date().toISOString() }, { create: true })
      const created = await prisma.post.create({ data, select: { id: true, title: true, slug: true } })
      return json({
        ok: true, contentType, action: 'created',
        created: { id: created.id, name: created.title, slug: created.slug },
        editHref: `/admin/posts/${created.id}`,
        ...metaSummary(result),
      })
    }

    // ---- TREK BRANCH (DEFAULT) ----
    const [regionRows, activityRows] = await Promise.all([
      prisma.region.findMany({ select: { name: true } }),
      prisma.activity.findMany({ select: { name: true } }),
    ])
    const regions = regionRows.map((r) => r.name)
    const activities = activityRows.map((a) => a.name)

    const result = await runTrekBotExtraction({ source, tone, customTone, autoLinkMedia, regions, activities })
    const cfg = RESOURCES.treks
    const t = result.trek

    // Match region & activity names cleanly against existing database records
    const matchedRegion = regions.find((r) => r.toLowerCase() === t.region.toLowerCase() || t.region.toLowerCase().includes(r.toLowerCase())) || t.region
    const matchedActivity = activities.find((a) => a.toLowerCase() === t.activity.toLowerCase()) || t.activity || 'Trekking'

    const payload = { ...t, region: matchedRegion, activity: matchedActivity, published: false, featured: false }
    const baseSlug = t.slug || `trek-${Date.now()}`
    const existing = await prisma.trek.findUnique({ where: { slug: baseSlug }, select: { id: true, name: true, slug: true, published: true } })

    if (existing) {
      if (duplicatePolicy === 'skip') {
        return json({
          ok: true, contentType, action: 'skipped',
          reason: `Skipped — trek "${existing.slug}" already exists.`,
          created: existing,
          editHref: `/admin/treks/${existing.id}`,
          ...metaSummary(result),
        })
      }
      if (duplicatePolicy === 'update_draft') {
        if (existing.published) {
          return json({
            ok: true, contentType, action: 'skipped',
            reason: `Skipped — "${existing.slug}" is already published (protected from overwrite).`,
            created: existing,
            editHref: `/admin/treks/${existing.id}`,
            ...metaSummary(result),
          })
        }
        const data = coerce(cfg, payload)
        delete data.slug
        const updated = await prisma.trek.update({ where: { id: existing.id }, data, select: { id: true, name: true, slug: true } })
        return json({
          ok: true, contentType, action: 'updated',
          created: updated,
          editHref: `/admin/treks/${updated.id}`,
          ...metaSummary(result),
        })
      }
    }

    const slug = await uniqueSlug(cfg, baseSlug)
    const data = coerce(cfg, { ...payload, slug }, { create: true })
    const last = await prisma.trek.findFirst({ orderBy: { order: 'desc' }, select: { order: true } })
    data.order = (last?.order ?? -1) + 1

    const created = await prisma.trek.create({ data, select: { id: true, name: true, slug: true } })
    return json({
      ok: true, contentType, action: 'created',
      created,
      editHref: `/admin/treks/${created.id}`,
      ...metaSummary(result),
    })
  } catch (err) {
    return json({ ok: false, error: err?.message || 'Failed to extract content.' }, 400)
  }
})

function metaSummary(result) {
  const item = result.trek || result.post
  return {
    img: item?.img || '',
    readinessScore: result.readinessScore,
    readinessChecks: result.readinessChecks,
    missingRequired: result.missingRequired,
    reviewFlags: result.reviewFlags,
    warnings: result.warnings,
    linkedImagesCount: result.linkedImagesCount,
    timings: result.timings || null,
  }
}

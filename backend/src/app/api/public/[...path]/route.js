import { prisma } from '@/lib/prisma'
import { ok, notFound } from '@/lib/public'
import {
  getActivities, getBootstrap, getFaqGroups, getGallery, getHome, getPacking, getPage, getPost, getPosts, getRatings, getRegions, getReviews, getReviewSummary, getTeam, getTrek, getTreks, slimTrek,
} from '@/lib/data'

export const dynamic = 'force-dynamic'

// Read-only JSON API used by the React website.
export async function GET(req, { params }) {
  const [a, b] = params.path
  const sp = new URL(req.url).searchParams

  if (a === 'bootstrap') return ok(await getBootstrap())
  if (a === 'home') return ok(await getHome())

  if (a === 'page' && b) { const p = await getPage(b); return p ? ok(p) : notFound() }

  if (a === 'treks' && !b) return ok((await getTreks()).map(slimTrek))
  if (a === 'treks' && b) {
    const [trek, all, packing, page, reviews, gallery] = await Promise.all([getTrek(b), getTreks(), getPacking(), getPage('treks'), getReviews({ trek: b }), getGallery()])
    if (!trek) return notFound('Trek not found')
    const similar = all.filter((x) => x.slug !== b).sort((x, y) => (y.region === trek.region) - (x.region === trek.region) || (y.diff === trek.diff) - (x.diff === trek.diff)).slice(0, 3).map(slimTrek)
    return ok({ trek, reviews, similar, packing, detail: page.data.detail, treksList: all.map((t) => ({ slug: t.slug, name: t.name })), regionGallery: gallery.filter((g) => g.tag === trek.region).slice(0, 8) })
  }

  if (a === 'regions' && !b) return ok(await getRegions())
  if (a === 'regions' && b) {
    const regions = await getRegions()
    const region = regions.find((r) => r.slug === b)
    if (!region) return notFound('Region not found')
    const treks = (await getTreks()).filter((t) => t.region === region.name).map(slimTrek)
    const gallery = (await getGallery()).filter((g) => g.tag === region.name)
    return ok({ region, treks, others: regions.filter((r) => r.slug !== b), gallery })
  }

  if (a === 'activities' && !b) return ok(await getActivities())
  if (a === 'activities' && b) {
    const activities = await getActivities()
    const activity = activities.find((x) => x.slug === b)
    if (!activity) return notFound('Activity not found')
    const treks = (await getTreks()).filter((t) => t.activity === activity.name).map(slimTrek)
    return ok({ activity, treks, others: activities.filter((x) => x.slug !== b) })
  }

  if (a === 'posts' && !b) return ok(await getPosts())
  if (a === 'posts' && b) { const [post, posts] = await Promise.all([getPost(b), getPosts()]); return post ? ok({ post, posts }) : notFound('Article not found') }

  if (a === 'team') return ok(await getTeam())
  if (a === 'faqs') return ok(await getFaqGroups())
  if (a === 'gallery') return ok(await getGallery())
  return notFound()
}

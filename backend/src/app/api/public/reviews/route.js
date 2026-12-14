import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ok } from '@/lib/public'
import { bad, clip, readForm } from '@/lib/forms'
import { notify } from '@/lib/mail'
import { getReviews, getReviewSummary, getTreks } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET(req) {
  const sp = new URL(req.url).searchParams
  const [reviews, summary, treks] = await Promise.all([getReviews({ trek: sp.get('trek') || undefined, source: sp.get('source') || undefined }), getReviewSummary(), getTreks()])
  return ok({ reviews, summary, treks: treks.map((t) => ({ slug: t.slug, name: t.name })) })
}

// Visitor reviews are saved as "pending" and only appear after approval in the admin.
export async function POST(req) {
  const { body, error, spam } = await readForm(req, 'review', { limit: 4 })
  if (error) return error
  if (spam) return NextResponse.json({ ok: true })
  const rating = Math.round(Number(body.rating))
  if (!clip(body.name, 60) || !clip(body.title, 80) || !clip(body.text, 900) || !(rating >= 1 && rating <= 5)) return bad('Please complete your name, rating, title and review.')
  const trek = body.trek ? await prisma.trek.findUnique({ where: { slug: clip(body.trek, 120) }, select: { slug: true } }) : null
  await prisma.review.create({ data: { name: clip(body.name, 60), country: clip(body.country, 40) || 'Traveller', trekSlug: trek?.slug || '', rating, title: clip(body.title, 80), text: clip(body.text, 900), status: 'pending', source: 'website' } })
  await notify('New review awaiting approval', { Name: clip(body.name, 60), Rating: String(rating), Title: clip(body.title, 80), Review: clip(body.text, 900) })
  return NextResponse.json({ ok: true })
}

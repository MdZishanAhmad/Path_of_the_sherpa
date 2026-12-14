import Link from 'next/link'
import { ArrowRight, BookOpen, FileText, Inbox, Mail, MapPinned, MessageSquareQuote, Mountain, Star, Users } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import Analytics, { Breakdown } from '@/admin/Analytics'

export const dynamic = 'force-dynamic'

const key = (d) => d.toISOString().slice(0, 10)

export default async function Dashboard() {
  const since = new Date(Date.now() - 180 * 864e5)
  const [treks, posts, pages, regions, pendingReviews, newEnq, totalEnq, subs, newSubs30, views, enquiries, reviews, treksList, recent, pendingList] = await Promise.all([
    prisma.trek.count(), prisma.post.count(), prisma.page.count(), prisma.region.count(), prisma.review.count({ where: { status: 'pending' } }), prisma.enquiry.count({ where: { status: 'new' } }), prisma.enquiry.count(),
    prisma.subscriber.count({ where: { active: true } }), prisma.subscriber.count({ where: { createdAt: { gte: new Date(Date.now() - 30 * 864e5) } } }),
    prisma.pageView.findMany({ where: { createdAt: { gte: since } }, select: { path: true, referrer: true, device: true, visitor: true, createdAt: true }, orderBy: { createdAt: 'asc' }, take: 200000 }),
    prisma.enquiry.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true, type: true, status: true, trekSlug: true } }),
    prisma.review.findMany({ where: { status: 'approved' }, select: { rating: true, source: true } }),
    prisma.trek.findMany({ select: { slug: true, name: true } }),
    prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.review.findMany({ where: { status: 'pending' }, orderBy: { createdAt: 'desc' }, take: 4 }),
  ])

  // analytics data prepared for the chart component (180 days)
  const days = Array.from({ length: 180 }, (_, i) => key(new Date(Date.now() - (179 - i) * 864e5)))
  const daily = {}, seen = {}
  for (const v of views) {
    const d = key(v.createdAt)
    daily[d] ||= { views: 0, visitors: 0 }; seen[d] ||= new Set()
    daily[d].views++
    if (!seen[d].has(v.visitor)) { seen[d].add(v.visitor); daily[d].visitors++ }
  }
  const enq = {}
  for (const e of enquiries) { const d = key(e.createdAt); enq[d] = (enq[d] || 0) + 1 }
  const analytics = { days, daily, enq, hasData: views.length > 0, views: views.filter((v) => v.createdAt >= new Date(Date.now() - 90 * 864e5)).map((v) => ({ t: key(v.createdAt), p: v.path, r: v.referrer, d: v.device })) }

  // enquiries & reviews breakdowns
  const count = (list, f) => { const m = {}; for (const x of list) { const k = f(x); if (k) m[k] = (m[k] || 0) + 1 } return Object.entries(m).sort((a, b) => b[1] - a[1]) }
  const names = Object.fromEntries(treksList.map((t) => [t.slug, t.name]))
  const byStatus = count(enquiries, (e) => e.status)
  const byType = count(enquiries, (e) => (e.type === 'booking' ? 'Trek bookings' : 'Contact messages'))
  const byTrek = count(enquiries, (e) => names[e.trekSlug]).slice(0, 6)
  const bySource = count(reviews, (r) => ({ google: 'Google', tripadvisor: 'TripAdvisor', website: 'Website' }[r.source] || r.source))
  const avg = reviews.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : '–'
  const dist = [5, 4, 3, 2, 1].map((s) => [`${s} stars`, reviews.filter((r) => r.rating === s).length])

  const cards = [
    ['/admin/enquiries', Inbox, newEnq, 'New enquiries', newEnq > 0], ['/admin/reviews', MessageSquareQuote, pendingReviews, 'Reviews to approve', pendingReviews > 0],
    ['/admin/enquiries', Mail, totalEnq, 'Total enquiries', false], ['/admin/subscribers', Users, subs, `Subscribers (+${newSubs30} this month)`, false],
    ['/admin/treks', Mountain, treks, 'Treks', false], ['/admin/regions', MapPinned, regions, 'Regions', false], ['/admin/posts', BookOpen, posts, 'Blog posts', false], ['/admin/pages', FileText, pages, 'Pages', false],
    ['/admin/reviews', Star, avg, `Average rating (${reviews.length} reviews)`, false],
  ]
  const when = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

  return (
    <>
      <div className="page-head"><div><h1>Dashboard</h1><p className="muted">Messages, visitors, reviews and content — all in one place.</p></div></div>
      <div className="stat-cards">
        {cards.map(([href, Icon, n, label, hot]) => <Link key={label} href={href} className={`card stat-card ${hot ? 'hot' : ''}`}><Icon size={20} /><b>{n}</b><span>{label}</span></Link>)}
      </div>

      <Analytics data={analytics} />

      <div className="dash-grid">
        <section className="card pad-card">
          <div className="card-head"><h3>Latest messages</h3><Link href="/admin/enquiries" className="link">Inbox <ArrowRight size={14} /></Link></div>
          {recent.length ? recent.map((e) => (
            <Link key={e.id} href={`/admin/enquiries/${e.id}`} className="mini-row"><div><b>{e.name}</b><small>{e.subject || e.type}</small></div><span className={`badge b-${e.status}`}>{e.status}</span><small>{when(e.createdAt)}</small></Link>
          )) : <p className="muted">No messages yet. Contact and booking form messages will show up here.</p>}
        </section>
        <section className="card pad-card">
          <div className="card-head"><h3>Reviews waiting for approval</h3><Link href="/admin/reviews" className="link">Open <ArrowRight size={14} /></Link></div>
          {pendingList.length ? pendingList.map((r) => <Link key={r.id} href={`/admin/reviews/${r.id}`} className="mini-row"><div><b>{r.name}</b><small>{r.title}</small></div><span className="badge b-pending">{r.rating}★</span><small>{when(r.createdAt)}</small></Link>) : <p className="muted">Nothing waiting — you’re all caught up.</p>}
          <div className="quick">
            <h4>Quick actions</h4>
            <Link className="btn small" href="/admin/posts/new">Write an article</Link><Link className="btn small" href="/admin/treks/new">Add a trek</Link>
            <Link className="btn small" href="/admin/regions/new">Add a region</Link><Link className="btn small" href="/admin/menus">Edit menus</Link>
          </div>
        </section>
      </div>

      <div className="dash-grid three">
        <Breakdown title="Messages by status (180 days)" rows={byStatus} empty="No messages yet." />
        <Breakdown title="Messages by type" rows={byType} empty="No messages yet." />
        <Breakdown title="Most enquired treks" rows={byTrek} empty="No trek enquiries yet." />
        <Breakdown title="Reviews by source" rows={bySource} empty="No approved reviews yet." />
        <Breakdown title="Rating distribution" rows={dist} />
      </div>
    </>
  )
}

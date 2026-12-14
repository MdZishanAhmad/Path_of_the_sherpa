import { useState } from 'react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import Stars from '../components/Stars.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import RatingSources from '../components/RatingSources.jsx'
import { GoogleMark, TripAdvisorMark } from '../components/SourceLogos.jsx'
import CtaBand from '../components/CtaBand.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'

const both = (a, b) => ({ loading: a.loading || b.loading, error: a.error || b.error, data: a.data && b.data ? [a.data, b.data] : null })

export default function Reviews() {
  const s = both(useApi('/page/reviews'), useApi('/reviews'))
  const [trek, setTrek] = useState('')
  const [src, setSrc] = useState('')
  return <Async state={s}>{([page, { reviews, summary, treks }]) => {
    const d = page.data
    const names = Object.fromEntries(treks.map((t) => [t.slug, t.name]))
    const list = reviews.filter((r) => (!trek || r.trek === trek) && (!src || r.source === src)).map((r) => ({ ...r, trekName: names[r.trek] }))
    const has = (k) => reviews.some((r) => r.source === k)
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], ['/about', 'About'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container">
          <RatingSources summary={summary} />
          <div className="summary">
            <Reveal className="summary-score"><b>{summary.avg.toFixed(1)}</b><Stars value={summary.avg} size={20} /><span>{summary.count} reviews</span></Reveal>
            <Reveal delay={80} className="bars">{summary.dist.map(([n, c]) => <div key={n}><span>{n} ★</span><i><em style={{ width: `${summary.count ? (c / summary.count) * 100 : 0}%` }} /></i><span>{c}</span></div>)}</Reveal>
          </div>
          <div className="chips center-chips" role="group" aria-label="Filter by source">
            <button type="button" className={!src ? 'on' : ''} onClick={() => setSrc('')}>All reviews</button>
            {has('google') && <button type="button" className={src === 'google' ? 'on' : ''} onClick={() => setSrc('google')}><GoogleMark size={15} /> Google</button>}
            {has('tripadvisor') && <button type="button" className={src === 'tripadvisor' ? 'on' : ''} onClick={() => setSrc('tripadvisor')}><TripAdvisorMark size={16} /> Tripadvisor</button>}
            {has('website') && <button type="button" className={src === 'website' ? 'on' : ''} onClick={() => setSrc('website')}>Direct</button>}
          </div>
          <div className="chips center-chips" role="group" aria-label="Filter by trek">
            <button type="button" className={!trek ? 'on' : ''} onClick={() => setTrek('')}>All treks</button>
            {treks.map((t) => <button key={t.slug} type="button" className={trek === t.slug ? 'on' : ''} onClick={() => setTrek(t.slug)}>{t.name}</button>)}
          </div>
          <div className="review-grid">{list.map((r, i) => <Reveal key={r.id} delay={(i % 3) * 70}><ReviewCard r={r} /></Reveal>)}</div>
          {!list.length && <p className="muted center">No reviews match these filters yet.</p>}
        </div></section>
        <section className="section tint"><div className="container narrow"><ReviewForm treks={treks} title={d.form.title} text={d.form.text} success={d.form.success} /></div></section>
        <CtaBand title={d.cta.title} sub={d.cta.sub} />
      </>
    )
  }}</Async>
}

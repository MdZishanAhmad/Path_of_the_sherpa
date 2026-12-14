import { useState } from 'react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import Stars from '../components/Stars.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import { GoogleMark, TripAdvisorMark } from '../components/SourceLogos.jsx'
import CtaBand from '../components/CtaBand.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'
import { useSite } from '../SiteContext.jsx'

const both = (a, b) => ({ loading: a.loading || b.loading, error: a.error || b.error, data: a.data && b.data ? [a.data, b.data] : null })

function TripAdvisorDots({ value = 5 }) {
  const full = Math.round(Number(value) || 0)
  return (
    <span className="ta-dots" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= full ? 'on' : ''} />)}
    </span>
  )
}

export default function Reviews() {
  const { site } = useSite()
  const s = both(useApi('/page/reviews'), useApi('/reviews'))
  const [trek, setTrek] = useState('')
  const [src, setSrc] = useState('all')
  const srcCfg = site.reviewSources || {}

  return <Async state={s}>{([page, { reviews, summary, treks }]) => {
    const d = page.data
    const names = Object.fromEntries(treks.map((t) => [t.slug, t.name]))
    const enriched = reviews.map((r) => ({ ...r, trekName: names[r.trek] }))

    const googleCount = enriched.filter((r) => r.source === 'google').length
    const taCount = enriched.filter((r) => r.source === 'tripadvisor').length
    const directCount = enriched.filter((r) => !r.source || r.source === 'website').length

    const googleSummaryCount = Number(srcCfg.google?.count) > 0 ? Number(srcCfg.google.count) : (summary?.bySource?.google?.shown || googleCount)
    const taSummaryCount = Number(srcCfg.tripadvisor?.count) > 0 ? Number(srcCfg.tripadvisor.count) : (summary?.bySource?.tripadvisor?.shown || taCount)
    const googleRating = Number(srcCfg.google?.rating) || summary?.bySource?.google?.avg || 4.8
    const taRating = Number(srcCfg.tripadvisor?.rating) || summary?.bySource?.tripadvisor?.avg || 4.9

    const list = enriched.filter((r) => (!trek || r.trek === trek) && (src === 'all' || (r.source || 'website') === src))
    const totalCount = summary?.count || enriched.length

    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], ['/about', 'About'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />

        <section className="reviews-band">
          <div className="container">
            <div className="rev-top">
              <Reveal className="rev-intro">
                <p className="eyebrow">TRAVELLER REVIEWS</p>
                <h2 className="h2">{totalCount} verified guest stories</h2>
                <p className="sec-sub">Real stories from guests who trekked Nepal with our Kathmandu team — on Google, TripAdvisor and direct bookings.</p>
              </Reveal>

              <div className="rev-platforms">
                {srcCfg.google && Number(srcCfg.google.rating) > 0 && (
                  <div className="rev-plat-card">
                    <GoogleMark size={26} />
                    <div className="rev-plat-info">
                      <div className="rev-plat-title">
                        <span className="g-word">
                          <span style={{ color: '#4285F4' }}>G</span>
                          <span style={{ color: '#EA4335' }}>o</span>
                          <span style={{ color: '#FBBC05' }}>o</span>
                          <span style={{ color: '#4285F4' }}>g</span>
                          <span style={{ color: '#34A853' }}>l</span>
                          <span style={{ color: '#EA4335' }}>e</span>
                        </span>
                        <b>{googleRating.toFixed(1)}</b>
                      </div>
                      <Stars value={googleRating} size={14} />
                      <small>{googleSummaryCount} Google reviews</small>
                    </div>
                  </div>
                )}

                {srcCfg.tripadvisor && Number(srcCfg.tripadvisor.rating) > 0 && (
                  <div className="rev-plat-card">
                    <TripAdvisorMark size={28} />
                    <div className="rev-plat-info">
                      <div className="rev-plat-title">
                        <span className="ta-name">Tripadvisor</span>
                        <b>{taRating.toFixed(1)}</b>
                      </div>
                      <TripAdvisorDots value={taRating} />
                      <small>{taSummaryCount} Tripadvisor reviews</small>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="rev-controls">
              <div className="rev-pills" role="group" aria-label="Filter reviews by platform">
                <button type="button" className={`rev-pill ${src === 'all' ? 'on' : ''}`} onClick={() => setSrc('all')}>
                  All Reviews <span>{enriched.length}</span>
                </button>
                {(googleCount > 0 || Number(srcCfg.google?.rating) > 0) && (
                  <button type="button" className={`rev-pill ${src === 'google' ? 'on' : ''}`} onClick={() => setSrc('google')}>
                    <GoogleMark size={15} /> Google <span>{googleCount}</span>
                  </button>
                )}
                {(taCount > 0 || Number(srcCfg.tripadvisor?.rating) > 0) && (
                  <button type="button" className={`rev-pill ${src === 'tripadvisor' ? 'on' : ''}`} onClick={() => setSrc('tripadvisor')}>
                    <TripAdvisorMark size={16} /> Tripadvisor <span>{taCount}</span>
                  </button>
                )}
                {directCount > 0 && (googleCount > 0 || taCount > 0) && (
                  <button type="button" className={`rev-pill ${src === 'website' ? 'on' : ''}`} onClick={() => setSrc('website')}>
                    Direct <span>{directCount}</span>
                  </button>
                )}
              </div>

              {treks.length > 0 && (
                <select className="rev-trek-select" value={trek} onChange={(e) => setTrek(e.target.value)} aria-label="Filter by trek">
                  <option value="">All treks</option>
                  {treks.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                </select>
              )}
            </div>

            {list.length > 0 ? (
              <div className="rev-grid">
                {list.map((r, i) => (
                  <Reveal key={r.id} delay={(i % 3) * 70}>
                    <ReviewCard r={r} showTrek />
                  </Reveal>
                ))}
              </div>
            ) : (
              <p className="muted center">No reviews match these filters yet.</p>
            )}
          </div>
        </section>

        <section className="section tint"><div className="container narrow"><ReviewForm treks={treks} title={d.form.title} text={d.form.text} success={d.form.success} /></div></section>
        <CtaBand title={d.cta.title} sub={d.cta.sub} />
      </>
    )
  }}</Async>
}

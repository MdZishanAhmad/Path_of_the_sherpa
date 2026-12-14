import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import ReviewCard from './ReviewCard.jsx'
import Stars from './Stars.jsx'
import Reveal from './Reveal.jsx'
import { GoogleMark, TripAdvisorMark } from './SourceLogos.jsx'
import { useSite } from '../SiteContext.jsx'

function TripAdvisorDots({ value = 5 }) {
  const full = Math.round(Number(value) || 0)
  return (
    <span className="ta-dots" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= full ? 'on' : ''} />)}
    </span>
  )
}

export default function ReviewsShowcase({ meta, reviews, summary }) {
  const { site } = useSite()
  const [filter, setFilter] = useState('all')
  const srcCfg = site.reviewSources || {}

  const googleCount = reviews.filter((r) => r.source === 'google').length
  const taCount = reviews.filter((r) => r.source === 'tripadvisor').length
  const directCount = reviews.filter((r) => !r.source || r.source === 'website').length

  const googleSummaryCount = Number(srcCfg.google?.count) > 0 ? Number(srcCfg.google.count) : (summary?.bySource?.google?.shown || googleCount)
  const taSummaryCount = Number(srcCfg.tripadvisor?.count) > 0 ? Number(srcCfg.tripadvisor.count) : (summary?.bySource?.tripadvisor?.shown || taCount)
  const googleRating = Number(srcCfg.google?.rating) || summary?.bySource?.google?.avg || 4.8
  const taRating = Number(srcCfg.tripadvisor?.rating) || summary?.bySource?.tripadvisor?.avg || 4.9

  const visible = reviews.filter((r) => filter === 'all' || (r.source || 'website') === filter)
  const totalCount = summary?.count || reviews.length

  return (
    <section className="reviews-band">
      <div className="container">
        <div className="rev-top">
          <Reveal className="rev-intro">
            <p className="eyebrow">{meta.eyebrow}</p>
            <h2 className="h2">{meta.title}</h2>
            <p className="sec-sub">{meta.text}</p>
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
            <button type="button" className={`rev-pill ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}>
              All Reviews <span>{reviews.length}</span>
            </button>
            {(googleCount > 0 || Number(srcCfg.google?.rating) > 0) && (
              <button type="button" className={`rev-pill ${filter === 'google' ? 'on' : ''}`} onClick={() => setFilter('google')}>
                <GoogleMark size={15} /> Google <span>{googleCount}</span>
              </button>
            )}
            {(taCount > 0 || Number(srcCfg.tripadvisor?.rating) > 0) && (
              <button type="button" className={`rev-pill ${filter === 'tripadvisor' ? 'on' : ''}`} onClick={() => setFilter('tripadvisor')}>
                <TripAdvisorMark size={16} /> Tripadvisor <span>{taCount}</span>
              </button>
            )}
            {directCount > 0 && (googleCount > 0 || taCount > 0) && (
              <button type="button" className={`rev-pill ${filter === 'website' ? 'on' : ''}`} onClick={() => setFilter('website')}>
                Direct <span>{directCount}</span>
              </button>
            )}
          </div>

          <Link to="/reviews" className="link-arrow">
            Read all {totalCount} reviews <ArrowRight size={15} />
          </Link>
        </div>

        {visible.length > 0 ? (
          <div className="rev-grid">
            {visible.slice(0, 6).map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 70}>
                <ReviewCard r={r} showTrek />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="muted">No reviews from this platform yet — <Link to="/reviews" className="inline-link">see all {totalCount} guest reviews</Link>.</p>
        )}
      </div>
    </section>
  )
}

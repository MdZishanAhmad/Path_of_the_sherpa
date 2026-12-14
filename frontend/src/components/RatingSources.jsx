import { ExternalLink } from 'lucide-react'
import Stars from './Stars.jsx'
import { SourceLogo } from './SourceLogos.jsx'
import { useSite } from '../SiteContext.jsx'

// Rating cards for Google and TripAdvisor (numbers are set in Admin → Site settings) plus our own average.
export default function RatingSources({ summary }) {
  const { site } = useSite()
  const src = site.reviewSources || {}
  const items = ['google', 'tripadvisor'].filter((k) => src[k] && Number(src[k].rating) > 0)
  return (
    <div className="rating-sources">
      {items.map((k) => {
        const s = src[k]
        const Wrap = s.url ? 'a' : 'div'
        return (
          <Wrap key={k} className={`rs-card rs-${k}`} {...(s.url ? { href: s.url, target: '_blank', rel: 'noreferrer' } : {})}>
            <SourceLogo source={k} logo={s.logo} height={26} />
            <div className="rs-score"><b>{Number(s.rating).toFixed(1)}</b><div><Stars value={Number(s.rating)} size={17} /><small>{Number(s.count) > 0 ? `${Number(s.count).toLocaleString('en-US')} reviews` : 'Excellent'}</small></div></div>
            {s.url && <span className="rs-link">Read on {k === 'google' ? 'Google' : 'Tripadvisor'} <ExternalLink size={13} /></span>}
          </Wrap>
        )
      })}
      {summary?.count > 0 && (
        <div className="rs-card rs-own">
          <span className="rs-own-label">Path of the Sherpa</span>
          <div className="rs-score"><b>{summary.avg.toFixed(1)}</b><div><Stars value={summary.avg} size={17} /><small>{summary.count} guest reviews</small></div></div>
        </div>
      )}
    </div>
  )
}

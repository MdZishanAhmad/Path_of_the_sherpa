import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck } from 'lucide-react'
import Stars from './Stars.jsx'
import { GoogleMark, TripAdvisorMark } from './SourceLogos.jsx'

const hue = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 360
const initials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return name.slice(0, 2).toUpperCase() || '?'
}

function TripAdvisorDots({ value = 5, size = 12 }) {
  const full = Math.round(Number(value) || 0)
  return (
    <span className="ta-dots" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= full ? 'on' : ''} style={{ width: size, height: size }} />
      ))}
    </span>
  )
}

export default function ReviewCard({ r, showTrek = true }) {
  const [more, setMore] = useState(false)
  const long = (r.text || '').length > 210
  const src = r.source || 'website'
  const rating = Number(r.rating || 5)

  return (
    <figure className={`rcx src-${src}`}>
      <div className="rc-head">
        <div className="rc-score">
          {src === 'tripadvisor' ? <TripAdvisorDots value={rating} size={11} /> : <Stars value={rating} size={15} />}
          <b>{rating.toFixed(1)}</b>
        </div>
        <span className={`rc-badge src-${src}`}>
          {src === 'google' && <><GoogleMark size={14} /> Google</>}
          {src === 'tripadvisor' && <><TripAdvisorMark size={15} /> Tripadvisor</>}
          {src === 'website' && <><BadgeCheck size={14} /> Verified</>}
        </span>
      </div>

      <h4>{r.title}</h4>
      <blockquote className={long && !more ? 'clamp' : ''}>“{r.text}”</blockquote>
      {long && <button type="button" className="rc-more" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Read more'}</button>}

      <div className="rc-author">
        <span className="rc-avatar" style={{ background: `hsl(${hue(r.name)} 45% 22%)` }}>{initials(r.name)}</span>
        <div className="rc-who">
          <b>{r.name} <BadgeCheck size={14} className="rc-v" /></b>
          <small>{[r.country, r.date].filter(Boolean).join(' · ')}</small>
        </div>
      </div>

      {showTrek && r.trekName && (
        <Link to={`/treks/${r.trek}`} className="rcx-trek-bar">
          <span>{r.trekName}</span>
          <ArrowUpRight size={15} />
        </Link>
      )}
    </figure>
  )
}

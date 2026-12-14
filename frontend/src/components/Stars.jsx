import { Star } from 'lucide-react'

export default function Stars({ value = 0, size = 14 }) {
  const full = Math.round(value)
  return <span className="stars" role="img" aria-label={`${Number(value).toFixed(1)} out of 5 stars`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= full ? 'on' : ''} />)}</span>
}

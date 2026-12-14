import { Star } from 'lucide-react'
import Reveal from './Reveal.jsx'

// Photo collage: large photo, gold number circle, rating card and a small overlapping second photo.
export default function AboutCollage({ d }) {
  return (
    <Reveal className="collage">
      <div className="collage-main">{d.image && <img src={d.image} alt="Trekkers in the Nepal Himalayas" loading="lazy" />}</div>
      {d.badgeNumber && <div className="collage-badge"><b>{d.badgeNumber}</b><span>{d.badgeLabel}</span></div>}
      {d.image2 && <div className="collage-small"><img src={d.image2} alt="Trekkers on a mountain ridge" loading="lazy" /></div>}
      {d.ratingScore && <div className="collage-rating"><span><Star size={20} fill="currentColor" /></span><div><b>{d.ratingScore}</b><small>{d.ratingLabel}</small></div></div>}
    </Reveal>
  )
}

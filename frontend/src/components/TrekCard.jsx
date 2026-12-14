import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock3, Mountain } from 'lucide-react'
import Photo from './Photo.jsx'
import Stars from './Stars.jsx'
import { diffClass, money } from '../utils.js'

export default function TrekCard({ t, badge }) {
  return (
    <article className="trek-card">
      <Link to={`/treks/${t.slug}`} className="trek-card-img" aria-label={`View ${t.name}`}>
        <Photo img={t.img} alt={`${t.name} trekking route in Nepal`} />
        <span className="chip region">{t.region}</span>
        {badge && <span className="chip badge">{badge}</span>}
        <span className={`chip diff ${diffClass(t.diff)}`}>{t.diff}</span>
      </Link>
      <div className="trek-card-body">
        <h3><Link to={`/treks/${t.slug}`}>{t.name}</Link></h3>
        <p className="trek-card-tag">{t.tagline}</p>
        <div className="trek-facts">
          <span><Clock3 size={14} /> {t.days}</span>
          <span><Mountain size={14} /> {t.alt}</span>
          {t.count > 0 && <span className="rate"><Stars value={t.avg} size={12} /> {t.avg.toFixed(1)} ({t.count})</span>}
        </div>
        <div className="trek-card-foot">
          <span className="price"><small>From</small> {money(t.price)}</span>
          <Link to={`/treks/${t.slug}`} className="link-arrow">Details <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </article>
  )
}

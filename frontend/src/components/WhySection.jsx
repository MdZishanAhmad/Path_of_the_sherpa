import { ArrowRight } from 'lucide-react'
import Reveal from './Reveal.jsx'
import Lines from './Lines.jsx'
import Icon from './Icon.jsx'
import SmartLink from './SmartLink.jsx'
import Carousel from './Carousel.jsx'

// "Why choose us": heading + auto-scrolling reason cards on one side, sticky photo on the other.
export default function WhySection({ d }) {
  return (
    <section className="wy">
      <div className="container wy-in">
        <div className="wy-content">
          <Reveal>
            <p className="eyebrow">{d.eyebrow}</p>
            <h2><Lines text={d.title} /></h2>
            <p className="wy-lead">{d.text}</p>
          </Reveal>
          <Carousel label={d.eyebrow || 'Why choose us'} per={3} autoplay={4500}>
            {d.reasons.map((r) => (
              <div key={r.title} className="wy-card">
                <span className="wy-icon"><Icon name={r.icon} size={22} strokeWidth={1.7} fallback="HeartHandshake" /></span>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            ))}
          </Carousel>
          {d.linkLabel && <SmartLink to={d.linkUrl} className="link-arrow">{d.linkLabel} <ArrowRight size={14} /></SmartLink>}
        </div>
        <Reveal delay={100} className="wy-photo">
          {d.image && <img src={d.image} alt="" loading="lazy" />}
          <div className="wy-photo-label"><b>{d.label}</b><span>{d.labelSub}</span></div>
        </Reveal>
      </div>
    </section>
  )
}

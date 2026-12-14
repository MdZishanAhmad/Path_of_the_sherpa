import { ArrowRight, Phone } from 'lucide-react'
import Reveal from './Reveal.jsx'
import SmartLink from './SmartLink.jsx'
import { useSite } from '../SiteContext.jsx'

// Title/sub come from the page; button labels, links and text from Settings → Call-to-action band.
export default function CtaBand({ title, sub }) {
  const { site } = useSite()
  const c = site.cta
  return (
    <section className="cta-band" style={{ backgroundImage: `url("${c.image || site.images.hero}")` }}>
      <div className="cta-shade" />
      <div className="container cta-in">
        <Reveal>
          {c.eyebrow && <p className="eyebrow">{c.eyebrow}</p>}
          <h2>{title}{sub && <><br />{sub}</>}</h2>
          {c.text && <p className="cta-text">{c.text}</p>}
        </Reveal>
        <Reveal delay={120} className="cta-actions">
          {c.primaryLabel && <SmartLink to={c.primaryUrl} className="btn btn-gold btn-lg">{c.primaryLabel} <ArrowRight size={16} /></SmartLink>}
          {c.secondaryLabel && <SmartLink to={c.secondaryUrl} className="btn btn-outline-light btn-lg">{c.secondaryLabel}</SmartLink>}
          <a href={site.phoneHref} className="cta-call"><Phone size={15} /> {site.contact.phone}</a>
        </Reveal>
      </div>
    </section>
  )
}

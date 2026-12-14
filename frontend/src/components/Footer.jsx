import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUp, Clock, Compass, Facebook, Instagram, Linkedin, Mail, MapPin, MessageCircle, Mountain, Phone, Twitter, Youtube } from 'lucide-react'
import Logo from './Logo.jsx'
import PrayerFlags from './PrayerFlags.jsx'
import NewsletterForm from './NewsletterForm.jsx'
import SmartLink from './SmartLink.jsx'
import Icon from './Icon.jsx'
import { useSite } from '../SiteContext.jsx'

const social = { Facebook, Instagram, YouTube: Youtube, X: Twitter, LinkedIn: Linkedin }

export default function Footer() {
  const { site, menus } = useSite()
  const f = site.footer, c = site.contact
  return (
    <footer className="footer">
      <div className="footer-bg" style={{ backgroundImage: `url("${site.images.about}")` }} />
      <PrayerFlags className="footer-flags" />
      <div className="container footer-in">
        <section className="footer-news">
          <div><p className="eyebrow"><Compass size={14} /> {f.newsletterEyebrow}</p><h2>{f.newsletterTitle}</h2><p>{f.newsletterText}</p></div>
          <NewsletterForm variant="footer" button={f.newsletterButton} success={f.newsletterSuccess} />
        </section>
        {f.badges?.length > 0 && <ul className="footer-badges">{f.badges.map((b) => <li key={b.title}><span><Icon name={b.icon} size={20} /></span><div><b>{b.title}</b><small>{b.sub}</small></div></li>)}</ul>}
        <div className="footer-main">
          <div className="footer-brand">
            <Logo logo={site.logo} name={site.name} variant="light" />
            <p>{f.about}</p>
            <div className="socials">{site.socials.filter((s) => s.url && social[s.name]).map((s) => { const I = social[s.name]; return <a key={s.name} href={s.url} target="_blank" rel="noreferrer" aria-label={s.name}><I size={17} /></a> })}</div>
          </div>
          {menus.footer.map((col) => (
            <div className="footer-col" key={col.key}>
              <h4>{col.title}</h4>
              {col.auto.map((l) => <Link key={l.url} to={l.url}>{l.label}</Link>)}
              {col.links.map((l) => <SmartLink key={l.id} to={l.url} newTab={l.newTab}>{l.label}</SmartLink>)}
              {col.allLink && <Link to={col.allLink.url} className="more">{col.allLink.label} <ArrowRight size={13} /></Link>}
            </div>
          ))}
          <div className="footer-col footer-contact">
            <h4>{f.contactTitle}</h4>
            <a href={`mailto:${c.email}`}><Mail size={15} /> {c.email}</a>
            <a href={site.phoneHref}><Phone size={15} /> {c.phone}</a>
            <a href={site.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp us</a>
            <span><MapPin size={15} /> {c.address}</span>
            <span><Clock size={15} /> {c.hours}</span>
          </div>
        </div>
      </div>
      {f.bigMark && <div className="footer-mark" aria-hidden="true">{f.bigMark}</div>}
      <svg className="footer-ridge" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 160V90l120-50 100 44 130-72 140 84 120-48 150 70 130-86 120 60 130-52 150 76 150-54v118z" fill="rgba(255,255,255,.05)" />
        <path d="M0 160V120l160-44 120 40 140-60 130 62 150-48 120 56 140-70 130 58 120-34 130 54v66z" fill="rgba(255,255,255,.07)" />
      </svg>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} {site.name}. {f.copyright}</p>
        {f.coords && <p className="footer-coords"><Mountain size={13} /> {f.coords}</p>}
        <div>{(f.legalLinks || []).map((l) => <SmartLink key={l.url} to={l.url}>{l.label}</SmartLink>)}<button type="button" className="to-base" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to base camp <ArrowUp size={13} /></button></div>
      </div>
    </footer>
  )
}

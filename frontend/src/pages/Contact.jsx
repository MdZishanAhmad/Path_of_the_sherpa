import { Link, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { Check, Clock, Mail, MapPin, MessageCircle, Mountain, Phone } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import Photo from '../components/Photo.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi, useSubmit } from '../hooks.js'
import { useSite } from '../SiteContext.jsx'
import { money } from '../utils.js'

const both = (a, b) => ({ loading: a.loading || b.loading, error: a.error || b.error, data: a.data && b.data ? [a.data, b.data] : null })

export function Contact() {
  const { site } = useSite()
  const state = useApi('/page/contact')
  const { send, sending, done, error } = useSubmit('/contact')
  const c = site.contact
  const info = [[MapPin, 'Our office', c.address, null], [Phone, 'Call us', c.phone, site.phoneHref], [Mail, 'Email us', c.email, `mailto:${c.email}`], [MessageCircle, 'WhatsApp', 'Chat with our team', site.whatsappUrl], [Clock, 'Office hours', c.hours, null]].filter((r) => r[2])
  const submit = async (e) => { e.preventDefault(); const form = e.currentTarget; if (await send(Object.fromEntries(new FormData(form)))) form.reset() }
  return <Async state={state}>{(page) => {
    const f = page.data.form
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container contact">
          <Reveal className="contact-info">{info.map(([I, t, v, href]) => { const inner = <><span className="ci-icon"><I size={20} /></span><span><b>{t}</b>{v}</span></>; return href ? <a key={t} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{inner}</a> : <div key={t}>{inner}</div> })}</Reveal>
          <Reveal delay={100}>
            <form className="form-card" onSubmit={submit}>
              <h3>{f.title}</h3>
              <div className="fgrid"><label>Your name<input name="name" required autoComplete="name" /></label><label>Your email<input name="email" type="email" required autoComplete="email" /></label></div>
              <label>Subject<input name="subject" placeholder="e.g. Everest Base Camp in April" /></label>
              <label>Message<textarea name="message" required rows="5" /></label>
              <input name="_hp_field" className="hp" tabIndex={-1} autoComplete="new-password" aria-hidden="true" />
              <button className="btn btn-blue" disabled={sending}>{sending ? 'Sending…' : f.button}</button>
              {done && <p className="form-note" role="status">{f.success}</p>}{error && <p className="form-note error" role="alert">{error}</p>}
            </form>
          </Reveal>
        </div></section>
        {c.mapEmbedUrl && <section className="map-sec"><iframe title="Map of our office" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={c.mapEmbedUrl} /></section>}
      </>
    )
  }}</Async>
}

export function Book() {
  const { site, lists } = useSite()
  const [sp] = useSearchParams()
  const s = both(useApi('/page/book'), useApi('/treks'))
  const [slug, setSlug] = useState(sp.get('trek') || '')
  const { send, sending, done, error } = useSubmit('/booking')
  const submit = async (e) => { e.preventDefault(); const form = e.currentTarget; if (await send({ ...Object.fromEntries(new FormData(form)), trek: slug })) { form.reset(); setSlug('') } }
  return <Async state={s}>{([page, treks]) => {
    const d = page.data
    const t = treks.find((x) => x.slug === slug)
    const levels = lists.experienceLevels
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container"><div className="book-layout">
          <Reveal>
            <form className="form-card" onSubmit={submit}>
              <h3>{d.form.title}</h3>
              <label>Which trek?<select value={slug} onChange={(e) => setSlug(e.target.value)}><option value="">Custom trek / not sure yet</option>{treks.map((x) => <option key={x.slug} value={x.slug}>{x.name} — {x.days}</option>)}</select></label>
              <div className="fgrid">
                <label>Full name<input name="name" required autoComplete="name" /></label><label>Email<input name="email" type="email" required autoComplete="email" /></label>
                <label>Phone / WhatsApp<input name="phone" type="tel" autoComplete="tel" /></label><label>Country<input name="country" autoComplete="country-name" /></label>
                <label>Preferred start date<input name="date" type="date" /></label><label>Group size<input name="group" type="number" min="1" max="30" defaultValue="2" /></label>
              </div>
              <label>Trekking experience<select name="exp" defaultValue={levels[1] || levels[0]}>{levels.map((l) => <option key={l}>{l}</option>)}</select></label>
              <label>Anything else we should know?<textarea name="message" rows="4" placeholder="Interests, fitness, flexibility on dates, questions…" /></label>
              <input name="_hp_field" className="hp" tabIndex={-1} autoComplete="new-password" aria-hidden="true" />
              <button className="btn btn-gold btn-lg" disabled={sending}>{sending ? 'Sending…' : d.form.button}</button>
              {done && <p className="form-note" role="status">{d.form.success}</p>}{error && <p className="form-note error" role="alert">{error}</p>}
            </form>
          </Reveal>
          <aside className="book-side">
            {t ? <div className="side-card sel"><Photo img={t.img} alt={t.name} className="sel-img" /><h4>{t.name}</h4><ul><li><Clock size={14} /> {t.days}</li><li><Mountain size={14} /> {t.alt}</li></ul><p className="price-line">From <b>{money(t.price)}</b> per person</p><Link to={`/treks/${t.slug}`} className="link-arrow">View trek details →</Link></div>
              : <div className="side-card"><h4>{d.custom.title}</h4><p>{d.custom.text}</p></div>}
            <div className="side-card"><h4>{d.next.title}</h4><ol className="mini-steps">{d.next.steps.map((x) => <li key={x}>{x}</li>)}</ol></div>
            <div className="side-card"><h4>{d.talk.title}</h4>
              <div className="book-contact"><a href={site.phoneHref}><Phone size={15} /> {site.contact.phone}</a><a href={site.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a><a href={`mailto:${site.contact.email}`}><Mail size={15} /> {site.contact.email}</a></div>
              <ul className="book-list">{d.talk.perks.map((p) => <li key={p}><Check size={14} /> {p}</li>)}</ul></div>
          </aside>
        </div></div></section>
      </>
    )
  }}</Async>
}

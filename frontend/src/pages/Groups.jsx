import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Clock3, Mountain } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Photo from '../components/Photo.jsx'
import Reveal from '../components/Reveal.jsx'
import SectionHead from '../components/SectionHead.jsx'
import TrekCard from '../components/TrekCard.jsx'
import CtaBand from '../components/CtaBand.jsx'
import Rich from '../components/Rich.jsx'
import Lightbox from '../components/Lightbox.jsx'
import Icon from '../components/Icon.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'
import { hasText } from '../utils.js'

const both = (a, b) => ({ loading: a.loading || b.loading, error: a.error || b.error, data: a.data && b.data ? [a.data, b.data] : null })
const allLoaded = (...states) => ({
  loading: states.some((s) => s.loading),
  error: states.find((s) => s.error)?.error || null,
  data: states.every((s) => s.data) ? states.map((s) => s.data) : null,
})

export function Regions() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [selectedSlug, setSelectedSlug] = useState(slug || '')
  const state = allLoaded(useApi('/page/regions'), useApi('/regions'), useApi('/treks'), useApi('/gallery'))

  return <Async state={state}>{([page, regions, allTreks, allGallery]) => {
    const active = regions.find((r) => r.slug === (slug || selectedSlug)) || regions[0]
    const selectRegion = (r) => {
      setSelectedSlug(r.slug)
      navigate(`/regions/${r.slug}`, { replace: true })
    }
    const treks = active ? allTreks.filter((t) => t.region === active.name) : []
    const gallery = active ? allGallery.filter((g) => g.tag === active.name) : []

    return (
      <>
        <Seo title={active ? `${active.name} trekking` : (page.seoTitle || page.title)} description={active?.summary || active?.tagline || page.seoDescription} image={active?.img || page.heroImage} />
        <PageHero
          tall
          crumbs={[['/', 'Home'], [null, page.title], ...(active ? [[null, active.name]] : [])]}
          title={active ? `${active.name} Region, Nepal` : page.heroTitle}
          sub={active?.tagline || page.heroSub}
          image={active?.heroImage || active?.img || page.heroImage}
        >
          {active && (
            <div className="facts">
              <span><Mountain size={20} /><b>{treks.length}</b>{treks.length === 1 ? 'Trek' : 'Treks'}</span>
              {active.maxAlt && <span><Mountain size={20} /><b>{active.maxAlt}</b>Up to</span>}
              {active.daysRange && <span><Clock3 size={20} /><b>{active.daysRange}</b>Typical trip</span>}
            </div>
          )}
        </PageHero>

        <section className="section region-tabs-section">
          <div className="container">
            <SectionHead {...page.data.intro} />
            <div className="region-tabs" role="tablist" aria-label="Select trekking region">
              {regions.map((r, i) => {
                const isOn = active?.slug === r.slug
                return (
                  <button
                    key={r.slug}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`region-tab ${isOn ? 'on' : ''}`}
                    onClick={() => selectRegion(r)}
                  >
                    <span className="region-tab-no">0{i + 1}</span>
                    <span className="region-tab-meta">
                      <b>{r.name}</b>
                      <small>{r.trekCount} {r.trekCount === 1 ? 'Trek' : 'Treks'}{r.daysRange ? ` · ${r.daysRange}` : ''}</small>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {active && (
          <div key={active.slug} className="region-panel" role="tabpanel" aria-label={`${active.name} details`}>
            {hasText(active.content) && (
              <section className="section region-guide-section">
                <div className="container narrow">
                  <header className="region-guide-heading">
                    <p className="eyebrow">REGIONAL TRAIL GUIDE</p>
                    <h2>Complete {active.name} Region Overview</h2>
                    <p>{active.summary || active.tagline}</p>
                  </header>
                  <article className="region-guide">
                    <Rich html={active.content} className="rich-lede region-body" />
                  </article>
                </div>
              </section>
            )}

            <section className="section tint">
              <div className="container">
                <SectionHead eyebrow={`${active.name.toUpperCase()} TREKS`} title={`Treks in the ${active.name} region`} to="/treks" link="All treks" />
                {treks.length ? (
                  <div className="trek-grid">
                    {treks.map((t) => <Reveal key={t.slug}><TrekCard t={t} badge={t.featured ? 'Most loved' : undefined} /></Reveal>)}
                  </div>
                ) : (
                  <p className="muted">No treks are listed in this region yet — <Link to="/contact" className="inline-link">ask us about custom routes</Link>.</p>
                )}
              </div>
            </section>

            {gallery.length > 0 && (
              <section className="section">
                <div className="container">
                  <SectionHead eyebrow="PHOTOS" title={`${active.name} in pictures`} />
                  <Lightbox items={gallery} />
                </div>
              </section>
            )}

            <CtaBand title={`Plan your ${active.name} trek`} sub="Tell us your dates — we’ll suggest a route." />
          </div>
        )}
      </>
    )
  }}</Async>
}

export function Activities() {
  const s = both(useApi('/page/activities'), useApi('/activities'))
  return <Async state={s}>{([page, acts]) => (
    <>
      <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
      <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
      <section className="section"><div className="container"><SectionHead {...page.data.intro} />
        <div className="act-grid">
          {acts.map((a, i) => (
            <Reveal key={a.slug} delay={(i % 3) * 80}>
              <Link to={`/activities/${a.slug}`} className="act-card">
                <div className="act-img"><Photo img={a.img} alt={a.name} /></div>
                <div className="act-body"><span className="why-icon"><Icon name={a.icon} size={22} /></span><h3>{a.name}</h3><p>{a.summary || a.tagline}</p><span className="link-arrow">{a.trekCount > 0 ? `${a.trekCount} ${a.trekCount === 1 ? 'trek' : 'treks'}` : 'Learn more'} <ArrowRight size={15} /></span></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div></section>
      <CtaBand title={page.data.cta.title} sub={page.data.cta.sub} />
    </>
  )}</Async>
}

export function ActivityDetail() {
  const { slug } = useParams()
  const state = useApi(`/activities/${slug}`)
  return <Async state={state}>{({ activity: a, treks, others }) => (
    <>
      <Seo title={a.seoTitle || a.name} description={a.seoDescription || a.summary || a.tagline} image={a.img} />
      <PageHero tall image={a.heroImage || a.img} crumbs={[['/', 'Home'], ['/activities', 'Activities'], [null, a.name]]} title={a.name} sub={a.tagline} />
      {hasText(a.content) && <section className="section"><div className="container narrow"><Rich html={a.content} className="rich-lede region-body" /></div></section>}
      <section className="section tint">
        <div className="container">
          {treks.length > 0 ? (<><SectionHead eyebrow="CHOOSE YOUR ROUTE" title={`${a.name} trips`} to="/treks" link="All treks" /><div className="trek-grid">{treks.map((t) => <Reveal key={t.slug}><TrekCard t={t} /></Reveal>)}</div></>) : (
            <div className="center"><h2 className="h2">Let’s plan your {a.name.toLowerCase()} trip</h2><p className="muted">This activity is organised on request. Tell us your dates and interests and we’ll design it for you.</p><Link to="/book" className="btn btn-gold btn-lg" style={{ marginTop: 18 }}>Send an enquiry <ArrowRight size={16} /></Link></div>
          )}
        </div>
      </section>
      {others.length > 0 && <section className="section"><div className="container"><SectionHead eyebrow="MORE TO DO" title="Other activities" to="/activities" link="All activities" /><div className="act-grid">{others.slice(0, 3).map((o) => <Link key={o.slug} to={`/activities/${o.slug}`} className="act-card"><div className="act-img"><Photo img={o.img} alt={o.name} /></div><div className="act-body"><span className="why-icon"><Icon name={o.icon} size={22} /></span><h3>{o.name}</h3><p>{o.summary || o.tagline}</p></div></Link>)}</div></div></section>}
      <CtaBand title={`Ready for ${a.name.toLowerCase()}?`} sub="Let’s plan it together." />
    </>
  )}</Async>
}

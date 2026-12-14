import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, MapPin, MessageCircle, Search, Check } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import Photo from '../components/Photo.jsx'
import Reveal from '../components/Reveal.jsx'
import SectionHead from '../components/SectionHead.jsx'
import Accordion from '../components/Accordion.jsx'
import CtaBand from '../components/CtaBand.jsx'
import Carousel from '../components/Carousel.jsx'
import TrekCard from '../components/TrekCard.jsx'
import ReviewsShowcase from '../components/ReviewsShowcase.jsx'
import AboutCollage from '../components/AboutCollage.jsx'
import WhySection from '../components/WhySection.jsx'
import HeroSlider from '../components/HeroSlider.jsx'
import Rich from '../components/Rich.jsx'
import Lines from '../components/Lines.jsx'
import SmartLink from '../components/SmartLink.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'
import { useSite } from '../SiteContext.jsx'

function Finder({ labels, regions, difficulties }) {
  const nav = useNavigate()
  const [f, setF] = useState({ region: '', diff: '' })
  const go = (e) => { e.preventDefault(); const q = new URLSearchParams(); if (f.region) q.set('region', f.region); if (f.diff) q.set('diff', f.diff); nav(`/treks${q.toString() ? `?${q}` : ''}`) }
  return (
    <form className="finder" onSubmit={go} aria-label="Find a trek">
      <label><span>Region</span><select value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })}><option value="">{labels.finderRegion}</option>{regions.map((r) => <option key={r.slug}>{r.name}</option>)}</select></label>
      <label><span>Difficulty</span><select value={f.diff} onChange={(e) => setF({ ...f, diff: e.target.value })}><option value="">{labels.finderDifficulty}</option>{difficulties.map((d) => <option key={d}>{d}</option>)}</select></label>
      <button className="btn btn-gold"><Search size={16} /> {labels.finderButton}</button>
    </form>
  )
}

export default function Home() {
  const state = useApi('/home')
  const { lists } = useSite()
  return (
    <Async state={state}>{({ page, treks, regions, posts, gallery, faqs, reviews, summary }) => {
      const d = page.data, h = d.hero
      const names = Object.fromEntries(treks.map((t) => [t.slug, t.name]))
      const revs = reviews.map((r) => ({ ...r, trekName: names[r.trek] }))
      return (
        <>
          <Seo home title={page.seoTitle} description={page.seoDescription} />
          <section className="hero">
            <HeroSlider image={h.image} slides={h.slides} />
            <div className="hero-shade" />
            <div className="container hero-in">
              <p className="hero-kicker"><MapPin size={14} /> {h.kicker}</p>
              <h1>{h.line1}<br />{h.line2} <em>{h.emphasis}</em></h1>
              <p className="hero-lead">{h.lead}</p>
              <div className="hero-actions">
                {h.primaryLabel && <SmartLink to={h.primaryUrl} className="btn btn-gold btn-lg">{h.primaryLabel} <ArrowRight size={16} /></SmartLink>}
                {h.secondaryLabel && <SmartLink to={h.secondaryUrl} className="btn btn-glass btn-lg">{h.secondaryLabel} <ArrowUpRight size={16} /></SmartLink>}
              </div>
              {h.showFinder && <Finder labels={h} regions={regions} difficulties={lists.difficulties} />}
            </div>
            {h.showScroll !== false && <a className="hero-scroll" href="#popular" aria-label="Scroll to content"><span>SCROLL</span><ArrowDown size={15} /></a>}
          </section>

          <section className="section" id="popular">
            <div className="container">
              <SectionHead eyebrow={d.signature.eyebrow} title={d.signature.title} text={d.signature.text} to="/treks" link={d.signature.linkLabel} />
              <Carousel label="Signature treks">{treks.map((t) => <TrekCard key={t.slug} t={t} badge={t.featured ? 'Most loved' : undefined} />)}</Carousel>
            </div>
          </section>

          <section className="section tint">
            <div className="container split">
              <AboutCollage d={d.about} />
              <Reveal delay={100} className="split-text">
                <p className="eyebrow">{d.about.eyebrow}</p>
                <h2><Lines text={d.about.title} /></h2>
                <Rich html={d.about.body} />
                <ul className="ticks">{d.about.ticks.map((t) => <li key={t}><Check size={16} /> {t}</li>)}</ul>
                {d.about.buttonLabel && <SmartLink to={d.about.buttonUrl} className="btn btn-dark">{d.about.buttonLabel} <ArrowRight size={14} /></SmartLink>}
              </Reveal>
            </div>
          </section>

          {regions.length > 0 && (
            <section className="section">
              <div className="container">
                <SectionHead eyebrow={d.regions.eyebrow} title={d.regions.title} text={d.regions.text} to="/regions" link={d.regions.linkLabel} />
                <div className="region-grid">
                  {regions.slice(0, 4).map((r, i) => (
                    <Reveal key={r.slug} delay={(i % 4) * 80}>
                      <Link className="region-card" to={`/regions/${r.slug}`}>
                        <Photo img={r.img} alt={`${r.name} trekking landscape in Nepal`} />
                        <div className="region-shade" />
                        <span className="region-no">0{i + 1}</span>
                        <span className="region-arrow"><ArrowUpRight size={18} /></span>
                        <div className="region-copy"><small>{r.trekCount} {r.trekCount === 1 ? 'TREK' : 'TREKS'} · NEPAL</small><h3>{r.name}</h3><p>{r.summary || r.tagline}</p></div>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          )}

          <WhySection d={d.why} />
          <CtaBand title={d.cta.title} sub={d.cta.sub} />

          {gallery.length > 0 && (
            <section className="section mosaic-sec">
              <div className="container">
                <SectionHead eyebrow={d.gallery.eyebrow} title={d.gallery.title} text={d.gallery.text} to="/gallery" link={d.gallery.linkLabel} />
                <div className="mosaic">{gallery.map((g, i) => <Reveal key={g.id} delay={i * 80} className={`mosaic-item m${i}`}><Link to="/gallery" aria-label={`Gallery: ${g.caption}`}><Photo img={g.img} alt={g.caption} /><span>{g.caption}</span></Link></Reveal>)}</div>
              </div>
            </section>
          )}

          <ReviewsShowcase meta={d.reviews} reviews={revs} summary={summary} />

          {posts.length > 0 && (
            <section className="section">
              <div className="container">
                <SectionHead eyebrow={d.blog.eyebrow} title={d.blog.title} text={d.blog.text} to="/blog" link={d.blog.linkLabel} />
                <div className="post-grid">
                  {posts.map((p, i) => (
                    <Reveal key={p.slug} delay={i * 90}>
                      <article className="post-card">
                        <Link to={`/blog/${p.slug}`} className="post-img" aria-label={`Read ${p.title}`}><Photo img={p.img} alt={`Photo for ${p.title}`} /><span className="chip region">{p.category}</span></Link>
                        <div className="post-body">
                          <p className="post-meta"><BookOpen size={13} /> {p.date} · {p.readTime} min read</p>
                          <h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p>
                          <Link to={`/blog/${p.slug}`} className="link-arrow">Read article <ArrowUpRight size={15} /></Link>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          )}

          {faqs.length > 0 && (
            <section className="section tint">
              <div className="container faq-layout">
                <Reveal>
                  <p className="eyebrow">{d.faq.eyebrow}</p><h2 className="h2">{d.faq.title}</h2><p className="sec-sub">{d.faq.text}</p>
                  <div className="help-card"><span><MessageCircle size={18} /></span><div><b>{d.faq.helpTitle}</b><small>{d.faq.helpText}</small></div><Link to="/contact" aria-label="Contact our team"><ArrowUpRight size={17} /></Link></div>
                  <Link to="/faq" className="link-arrow mt">{d.faq.linkLabel} <ArrowRight size={15} /></Link>
                </Reveal>
                <Reveal delay={100}><Accordion items={faqs.map((f, i) => ({ key: f.id, meta: `0${i + 1}`, head: f.q, html: f.a }))} /></Reveal>
              </div>
            </section>
          )}
        </>
      )
    }}</Async>
  )
}
